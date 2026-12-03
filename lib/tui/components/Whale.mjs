import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Text } from "ink";
import { OPENING_SEQUENCES, pickOpeningSequence } from "../whaleFrames.mjs";
import {
  layeredWhaleRows,
  frameRows,
  STANDARD_FRAME_INDEX,
  RESTING_POSE,
} from "../whaleRender.mjs";

/**
 * Pixel-whale header art — a faithful port of dsh-tui's LogoV2 whale path,
 * tuned for real terminals:
 * - one intro sequence (one rolled per mount, half-time cadence),
 * - then a settled CALM loop: tail swish every ~1.4s (10 frames per ~16s),
 *   blink every ~8s, sleep-Z held for ~8s once every ~24s — sparse enough
 *   that ink's diffed repaint (or the terminal's blit refresh) is a single
 *   region, never a full-viewport flash,
 * - then the first agent turn freezes the whale static for the rest of the
 *   session (official LogoV2 freeze-latch semantics).
 * The idle loop is driven by a 1.4s setInterval — not by timestamps/ticks —
 * so there are no near-instant intermediate poses and no flash.
 */
function WhaleImpl({ width, animated = true, working = false }) {
  // ── Intro sequence (one rolled per mount, dsh-tui-identical cadence) ──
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

  // ── Freeze latch: first agent turn drops the whale to the static frame ──
  const [frozen, setFrozen] = useState(false);
  useEffect(() => {
    if (working) setFrozen(true);
  }, [working]);

  // ── Settled calm loop ────────────────────────────────────────────────
  // 3 phases cycling: rest → tail swish (2 frames) → blink → rest. The
  // 1.4s interval keeps repaints sparse — only 1 pose cell region changes.
  const [calmTick, setCalmTick] = useState(0);
  const frozenRef = useRef(false);
  frozenRef.current = frozen;
  useEffect(() => {
    if (!animated || !settled || frozen) return;
    const id = setInterval(() => {
      if (frozenRef.current) return;
      setCalmTick((t) => t + 1);
    }, 1400);
    id.unref?.();
    return () => clearInterval(id);
  }, [animated, settled, frozen]);

  const pose = useMemo(() => {
    if (!animated || settled === false || frozen) {
      return undefined;
    }
    const t = calmTick % 18; // ~25s cycle
    // Tail swish — frames 1..3..2 in a slow loop (every other tick on the 7th)
    if (t >= 2 && t <= 8) return { ...RESTING_POSE, tail: t === 2 ? 1 : t === 4 ? 2 : t === 6 ? 3 : t === 3 ? 2 : 1 };
    // Blink — brief single frame
    if (t === 9) return { ...RESTING_POSE, blink: true };
    // Sleep-Z — brief single frame every 18s
    if (t === 12) return { ...RESTING_POSE, sleep: 2 };
    return RESTING_POSE;
  }, [animated, settled, frozen, calmTick]);

  const rows = useMemo(() => {
    if (!animated) return frameRows(STANDARD_FRAME_INDEX);
    if (!settled) return frameRows(sequence[step]?.frame ?? STANDARD_FRAME_INDEX);
    if (frozen) return frameRows(STANDARD_FRAME_INDEX);
    return layeredWhaleRows(pose ?? RESTING_POSE);
  }, [animated, settled, frozen, sequence, step, pose]);

  const effectiveWidth = width ?? 40;

  return React.createElement(
    Box,
    { flexDirection: "column", flexShrink: 0, width: effectiveWidth },
    rows.map((row, i) => React.createElement(Text, { key: i, wrap: "truncate-end" }, row)),
  );
}

export const Whale = React.memo(WhaleImpl);
