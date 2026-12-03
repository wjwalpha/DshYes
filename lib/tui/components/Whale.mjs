import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Text } from "ink";
import { OPENING_SEQUENCES, pickOpeningSequence } from "../whaleFrames.mjs";
import {
  layeredWhaleRows,
  frameRows,
  STANDARD_FRAME_INDEX,
  RESTING_POSE,
} from "../whaleRender.mjs";
import { initialWhaleIdleState, nextWhaleIdleStep } from "../whaleIdle.mjs";

/**
 * Pixel-whale header art — a faithful port of dsh-tui's LogoV2 whale path:
 * a startup opening sequence (blink+spout+tail-wag / heart / sleep), then a
 * settled idle planner (tail wag, fin flutter, blink, sleep-Z, ~120ms ticks),
 * then the first agent turn freezes the whale static for the rest of the
 * session — exactly the official semantics. Idle planner pauses when the
 * `animated` flag is false (overlay open / sessions page).
 */
function WhaleImpl({ width, animated = true, working = false, idle = true }) {
  // ── Intro sequence (one rolled per mount, dsh-tui-identical cadence) ──
  const [sequence] = useState(() => OPENING_SEQUENCES[pickOpeningSequence().id]);
  const [step, setStep] = useState(0);
  const settled = step >= sequence.length;
  useEffect(() => {
    if (settled) return;
    const t = setTimeout(() => setStep((s) => s + 1), sequence[step].ms);
    return () => clearTimeout(t);
  }, [step, settled, sequence]);

  // ── Freeze latch: the first agent turn drops the whale to the static
  // standard frame for the rest of the session (official LogoV2 behavior).
  const [frozen, setFrozen] = useState(false);
  useEffect(() => {
    if (working) setFrozen(true);
  }, [working]);

  // ── Settled idle planner (event-driven, same cadences as the official) ─
  const [idlePose, setIdlePose] = useState(null);
  const idleStateRef = useRef(initialWhaleIdleState(Date.now()));
  useEffect(() => {
    if (!animated || !settled || !idle || frozen) {
      setIdlePose(null);
      return;
    }
    idleStateRef.current = initialWhaleIdleState(Date.now());
    let timer;
    const tick = () => {
      const stepRes = nextWhaleIdleStep(
        idleStateRef.current,
        { working: false, heart: false },
        Date.now(),
      );
      idleStateRef.current = stepRes.state;
      setIdlePose(stepRes.pose);
      timer = setTimeout(tick, stepRes.delayMs);
      timer.unref?.();
    };
    tick();
    return () => {
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [settled, frozen, animated, idle]);

  // Memoized so a Whale re-render (own ticks or a parent re-render) only
  // regenerates rows when the pose/step actually changes.
  const rows = useMemo(() => {
    if (!animated) return frameRows(STANDARD_FRAME_INDEX);
    if (!settled) return frameRows(sequence[step]?.frame ?? STANDARD_FRAME_INDEX);
    if (frozen) return frameRows(STANDARD_FRAME_INDEX);
    return layeredWhaleRows(idlePose ?? RESTING_POSE);
  }, [animated, settled, frozen, sequence, step, idlePose]);

  const effectiveWidth = width ?? 40;

  return React.createElement(
    Box,
    { flexDirection: "column", flexShrink: 0, width: effectiveWidth },
    rows.map((row, i) => React.createElement(Text, { key: i, wrap: "truncate-end" }, row)),
  );
}

export const Whale = React.memo(WhaleImpl);
