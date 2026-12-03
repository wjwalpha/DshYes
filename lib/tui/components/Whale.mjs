import React, { useEffect, useRef, useState } from "react";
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
export function Whale({ width, animated = true, working = false, idle = true }) {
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

  const effectiveWidth = width ?? 40;
  const rowSource = !animated ? undefined : (settled && !frozen ? (idlePose ?? RESTING_POSE) : undefined);
  const rows = !animated
    ? frameRows(STANDARD_FRAME_INDEX)
    : rowSource !== undefined
      ? layeredWhaleRows(rowSource)
      : frameRows(!settled ? (sequence[step]?.frame ?? STANDARD_FRAME_INDEX) : STANDARD_FRAME_INDEX);

  return React.createElement(
    Box,
    { flexDirection: "column", flexShrink: 0, width: effectiveWidth },
    rows.map((row, i) => React.createElement(Text, { key: i, wrap: "truncate-end" }, row)),
  );
}
