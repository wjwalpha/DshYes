import React, { useEffect, useState } from "react";
import { Box, Text } from "ink";

// Pixel-whale sprite — same palette + half-block technique as dsh-tui.
// We animate by swapping the body mask with one of 2 frames (idle blink/bob).
const FRAME_A = [
  '........................................',
  '........................................',
  '........................D...............',
  '.......................DBD.......D......',
  '.......................DBBD.....DBD.....',
  '.......................DBBBD..DDBBD.....',
  '.......................DBBBBDDBBBBD.....',
  '.......DDDDDDDDD........DBBBBBBBBD......',
  '......DBBBBBBBBBDD.......DBBBBBBBD......',
  '.....DBBBBBBBBBBBBDD.....DBBBBBDD.......',
  '....DBBBBBBBBBBBBBBBDD....DBBBD.........',
  '...DDBBBBBBBBBBBBBBBBBD..DBBBBD.........',
  '...DBBBBBBBBBBBBBBBBBBBDDBBBBBD.........',
  '...DBBBDBBBBBBDBBBBBBBBBBBBBBBD.........',
  '...DBBBDBBBBBBDBBBBBBBBBBBBBBD..........',
  '...DBBBBBBBBBBBBBBBBBBBBBBBBBD..........',
  '...DBBBBWWWWWWWBBBBBBBBDBBBBD...........',
  '...DDBWWWWWWWWWWWWBBBBBBDBBBD...........',
  '....DLLWWWWWWWWWWWWDBBBBDDBD............',
  '.....DLLLWWWWWWWWWWDBBBBBDD.............',
  '......DDLLLWWWWWWLLLDBBBBBDD............',
  '........DLLLLLLLLLLLDDBBBBBBD...........',
  '.........DDDDDDDDDDD..DDDDDDD...........',
  '........................................',
  '........................................',
];

// Bob frame: everything shifted DOWN by 1 where applicable (cheaper: eyes row).
const FRAME_B = FRAME_A.map((row) => row);
// Simple blink: eyes (WWWW) become gray faint — blink frame
const FRAME_BLINK = FRAME_A.map((row, i) =>
  i === 16 ? row.replace(/W/g, "Z").replace(/W/g, "Z") : row,
);

const PALETTE = {
  D: [20, 38, 96],
  B: [78, 111, 255],
  L: [190, 225, 255],
  W: [255, 255, 255],
  H: [204, 51, 153],
  Z: [128, 128, 128],
};

const FRAMES = [FRAME_A, FRAME_B, FRAME_BLINK];

function makePixelFn(frame) {
  return (x, y) => {
    if (y >= frame.length) return undefined;
    const ch = frame[y][x];
    return PALETTE[ch] ? PALETTE[ch] : undefined;
  };
}

function renderCellRows(width, height, pixelFn) {
  const rows = [];
  for (let y = 0; y < height; y += 2) {
    let out = "";
    for (let x = 0; x < width; x++) {
      const up = pixelFn(x, y);
      const lo = pixelFn(x, y + 1);
      if (up && lo) {
        out += `\x1b[38;2;${up[0]};${up[1]};${up[2]}m\x1b[48;2;${lo[0]};${lo[1]};${lo[2]}m▀\x1b[0m`;
      } else if (up) {
        out += `\x1b[38;2;${up[0]};${up[1]};${up[2]}m▀\x1b[0m`;
      } else if (lo) {
        out += `\x1b[38;2;${lo[0]};${lo[1]};${lo[2]}m▄\x1b[0m`;
      } else {
        out += " ";
      }
    }
    rows.push(out);
  }
  return rows;
}

const WIDTH = 40;

export function Whale({ width, animated = true, blinkEveryMs = 1200 }) {
  const [frameIdx, setFrameIdx] = useState(0);
  useEffect(() => {
    if (!animated) return;
    const t = setInterval(() => setFrameIdx(i => (i + 1) % FRAMES.length), blinkEveryMs);
    return () => clearInterval(t);
  }, [animated, blinkEveryMs]);

  const frame = FRAMES[frameIdx];
  const rows = renderCellRows(WIDTH, frame.length, makePixelFn(frame));

  return React.createElement(
    Box,
    { flexDirection: "column", flexShrink: 0, width: width ?? WIDTH },
    rows.map((row, i) => React.createElement(Text, { key: i, wrap: "truncate-end" }, row)),
  );
}
