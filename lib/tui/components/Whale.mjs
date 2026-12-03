import React, { useEffect, useMemo, useState } from "react";
import { Box, Text } from "ink";
import { OPENING_SEQUENCES, pickOpeningSequence } from "../whaleFrames.mjs";
import { frameRows, STANDARD_FRAME_INDEX } from "../whaleRender.mjs";

/**
 * Pixel-whale header art — a faithful port of dsh-tui's LogoV2 whale path,
 * tuned for real terminals:
 * - one intro sequence at mount (one rolled per mount — classic/heart/sleep,
 *   half-time cadence),
 * - then a settled STATIC standard frame.
 *
 * NOTE: the official LogoV2 keeps an event-driven idle planner (tail wag /
 * fin flutter / blink / sleep-Z) running on the idle page. In this port we do
 * NOT run that planner: every setState re-renders through ink, which
 * re-emits the entire frame when the output changes (it only skips writes
 * when the output is byte-identical). At official ~120ms ticks that means a
 * full-screen erase+rewrite several times per second — the source of the
 * flicker users see. A static settled frame with one-shot intro is the
 * no-flash option. First agent turn freezes the whale (official latch).
 */
function WhaleImpl({ width, animated = true, working = false }) {
  // ── Intro sequence (one rolled per mount) ──
  const [sequence] = useState(() => OPENING_SEQUENCES[pickOpeningSequence().id]);
  const [step, setStep] = useState(0);
  const settled = step >= sequence.length;
  useEffect(() => {
    if (settled) return;
    const t = setTimeout(
      () => setStep((s) => s + 1),
      step === 0 ? 2000 : sequence[step].ms / 2,
    );
    return () => clearTimeout(t);
  }, [step, settled, sequence]);

  // ── Freeze latch: first agent turn drops to the static frame ──
  const [frozen, setFrozen] = useState(false);
  useEffect(() => {
    if (working) setFrozen(true);
  }, [working]);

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
