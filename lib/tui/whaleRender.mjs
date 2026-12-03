/**
 * ANSI row renderer for the letter-grid whale sprites (port of dsh-tui's
 * Whale.js render path, raw-ANSI variant — no chalk dependency).
 * One sprite cell is a D outline / B body / L belly / W mouth / H heart /
 * Z sleep-Z / `.` transparent.  Two sprite cells stack into one terminal row
 * via the half-block (▀/▄) technique.
 */
import { WHALE_FRAMES } from './whaleFrames.mjs';
import { composeWhaleGrid, poseKey, RESTING_POSE } from './whaleLayers.mjs';

/** Sprite palette: D outline · B body · L belly · W mouth · H heart · Z sleep-Z. */
export const WHALE_PALETTE = {
  D: [20, 38, 96],
  B: [78, 111, 255],
  L: [190, 225, 255],
  W: [255, 255, 255],
  H: [204, 51, 153],
  Z: [128, 128, 128],
};
const fg = (rgb) => `\x1b[38;2;${rgb[0]};${rgb[1]};${rgb[2]}m`;
const bg = (rgb) => `\x1b[48;2;${rgb[0]};${rgb[1]};${rgb[2]}m`;
const RESET = '\x1b[0m';
const ERASE_TO_EOL = '\x1b[K';
const BG_DEFAULT = '\x1b[49m';

export function renderCellRows(width, height, pixel) {
  const rows = [];
  for (let y = 0; y < height; y += 2) {
    let out = '';
    let current = '';
    for (let x = 0; x < width; x++) {
      const up = pixel(x, y);
      const lo = pixel(x, y + 1);
      let seq;
      let ch;
      if (up !== undefined && lo !== undefined) {
        seq = fg(up) + bg(lo);
        ch = '▀';
      } else if (up !== undefined) {
        const color = fg(up);
        seq = color === '' ? '' : color + BG_DEFAULT;
        ch = '▀';
      } else if (lo !== undefined) {
        const color = fg(lo);
        seq = color === '' ? '' : color + BG_DEFAULT;
        ch = '▄';
      } else {
        seq = '';
        ch = ' ';
      }
      if (seq !== current) {
        out += seq === '' ? RESET : seq;
        current = seq;
      }
      out += ch;
    }
    let row = out;
    if (!row.endsWith(RESET)) row += RESET;
    rows.push(row + ERASE_TO_EOL);
  }
  return rows;
}

export function renderSpriteRows(sprite, palette) {
  const width = sprite.reduce((max, row) => Math.max(max, row.length), 0);
  return renderCellRows(width, sprite.length, (x, y) => palette[sprite[y]?.[x] ?? '']);
}

/** Pre-rendered ANSI rows for every whale frame, computed once at module load. */
const RENDERED = WHALE_FRAMES.map(frame => renderSpriteRows(frame.rows, WHALE_PALETTE));

const LAYERED_CACHE = new Map();
/** Render one composed pose (body + action layers) to ANSI rows, cached. */
export function layeredWhaleRows(pose) {
  const key = poseKey(pose);
  const cached = LAYERED_CACHE.get(key);
  if (cached !== undefined) return cached;
  const rows = renderSpriteRows(composeWhaleGrid(pose).map(row => row.join('')), WHALE_PALETTE);
  LAYERED_CACHE.set(key, rows);
  return rows;
}

/** Index of the `standard` frame — the settled header's static pose. */
export const STANDARD_FRAME_INDEX = 0;

/** Render one full frame to ANSI rows. */
export function frameRows(frameIndex) {
  return RENDERED[frameIndex] ?? RENDERED[STANDARD_FRAME_INDEX];
}

export { RESTING_POSE };
