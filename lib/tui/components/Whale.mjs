import React, { useEffect, useMemo, useState } from "react";
import { Box, Text } from "ink";
import { OPENING_SEQUENCES, pickOpeningSequence } from "../whaleFrames.mjs";
import {
  frameRows,
  STANDARD_FRAME_INDEX,
} from "../whaleRender.mjs";

/**
 * Pixel-whale header art — a faithful port of dsh-tui's LogoV2 whale path:
 * one intro sequence (one rolled per mount — classic/heart/sleep at the
 * official frame cadence), then a settled static frame. The official LogoV2
 * keeps a timestamp-driven idle planner (tail wag / fin flutter / blink /
 * sleep-Z) running on the idle page; that cadence is what makes the whale look
 * like it is constantly jumping in real terminals, so we deliberately render
 * the static settled frame instead. The first agent turn freezes the whale
 * static for the rest of the session — exactly the official freeze-latch
 * semantics. Idle planner pauses when `animated` is false (overlay open /
 * sessions page).
 */
function WhaleImpl({ width, animated = true, working = false }) {
  // ── Intro sequence (one rolled per mount, dsh-tui-identical cadence) ──
  const [sequence] = useState(() => OPENING_SEQUENCES[pickOpeningSequence().id]);
  const [step, setStep] = useState(0);
  const settled = step >= sequence.length;
  useEffect(() => {
    if (settled) return;
    // Half-time intro cadence (2× slower than the official per-frame hold) so
    // the celebratory mount burst doesn't flas straight through at native pace.
    const t = setTimeout(
      () => setStep((s) => s + 1),
      step === 0 ? 2000 : sequence[step].ms / 2,
    );
    return () => clearTimeout(t);
  }, [step, settled, sequence]);

  // ── Freeze latch: the first agent turn drops the whale to the static
  // standard frame for the rest of the session (official LogoV2 behavior).
  const [frozen, setFrozen] = useState(false);
  useEffect(() => {
    if (working) setFrozen(true);
  }, [working]);

  // Memoized so a Whale re-render (own ticks or a parent re-render) only
  // regenerates rows when the pose/step actually changes.
  const rows = useMemo(() => {
    if (!animated) return frameRows(STANDARD_FRAME_INDEX);
    if (!settled) return frameRows(sequence[step]?.frame ?? STANDARD_FRAME_INDEX);
    return frameRows(STANDARD_FRAME_INDEX);
  }, [animated, settled, sequence, step]);

  const effectiveWidth = width ?? 40;

  return React.createElement(
    Box,
    { flexDirection: "column", flexShrink: 0, width: effectiveWidth },
    rows.map((row, i) => React.createElement(Text, { key: i, wrap: "truncate-end" }, row)),
  );
}

export const Whale = React.memo(WhaleImpl);
