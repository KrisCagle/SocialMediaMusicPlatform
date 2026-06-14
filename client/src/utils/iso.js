// Isometric math utilities for the SoundMUSIC room engine.
// Coordinate system: tileX goes right-down, tileY goes left-down.
// isoToScreen returns the bounding-box top-left of the tile diamond.

export const TILE_W = 64;
export const TILE_H = 32;
export const ROOM_COLS = 16;
export const ROOM_ROWS = 12;
export const WALL_HEIGHT = 160;

// Canvas size including one extra tile buffer so the right wall fits
export const CANVAS_W = (ROOM_COLS + ROOM_ROWS) * (TILE_W / 2) + TILE_W; // 960
export const CANVAS_H = (ROOM_COLS + ROOM_ROWS) * (TILE_H / 2) + TILE_H + WALL_HEIGHT; // 640

// Where tile (0,0) bounding-box top-left falls on the canvas
export const ORIGIN_X = ROOM_ROWS * (TILE_W / 2) + TILE_W / 2; // 416
export const ORIGIN_Y = WALL_HEIGHT;                              // 160

/**
 * Convert tile coordinates → canvas pixel position (bounding-box top-left of the diamond).
 * Diamond vertices are then: left=(x, y+TH/2), top=(x+TW/2, y), right=(x+TW, y+TH/2), bottom=(x+TW/2, y+TH)
 */
export function isoToScreen(tileX, tileY) {
  return {
    x: ORIGIN_X + (tileX - tileY) * (TILE_W / 2),
    y: ORIGIN_Y + (tileX + tileY) * (TILE_H / 2),
  };
}

/**
 * Convert canvas pixel → nearest tile coordinates.
 * Pass the RAW svg coordinates (before any scale transform).
 */
export function screenToIso(screenX, screenY) {
  const relX = screenX - ORIGIN_X - TILE_W / 2;
  const relY = screenY - ORIGIN_Y;
  const tileX = Math.floor((relX / (TILE_W / 2) + relY / (TILE_H / 2)) / 2);
  const tileY = Math.floor((relY / (TILE_H / 2) - relX / (TILE_W / 2)) / 2);
  return { tileX, tileY };
}

/**
 * Build the SVG points string for a single floor tile diamond.
 */
export function tilePoly(tileX, tileY) {
  const { x, y } = isoToScreen(tileX, tileY);
  return [
    `${x},${y + TILE_H / 2}`,
    `${x + TILE_W / 2},${y}`,
    `${x + TILE_W},${y + TILE_H / 2}`,
    `${x + TILE_W / 2},${y + TILE_H}`,
  ].join(' ');
}

/**
 * Return the four ground-level corners of a multi-tile footprint.
 * N = top-facing corner, E = right-facing, S = front-facing, W = left-facing.
 */
export function isoBoxCorners(tileX, tileY, tileW, tileD) {
  const { x: ix, y: iy } = isoToScreen(tileX, tileY);
  const hw = TILE_W / 2;
  const hh = TILE_H / 2;
  return {
    N: { x: ix + hw,                         y: iy },
    E: { x: ix + hw + tileW * hw,            y: iy + tileW * hh },
    S: { x: ix + hw + (tileW - tileD) * hw,  y: iy + (tileW + tileD) * hh },
    W: { x: ix + hw - tileD * hw,            y: iy + tileD * hh },
  };
}

/**
 * Build the three polygon point strings for an isometric box.
 * Returns { top, left, right } — each is a 'x,y x,y ...' points string.
 */
export function isoBoxPolygons(tileX, tileY, tileW, tileD, pixelH) {
  const { N, E, S, W } = isoBoxCorners(tileX, tileY, tileW, tileD);
  const T = { N: { ...N, y: N.y - pixelH }, E: { ...E, y: E.y - pixelH }, S: { ...S, y: S.y - pixelH }, W: { ...W, y: W.y - pixelH } };
  const pts = (...ps) => ps.map(p => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ');
  return {
    top:   pts(T.N, T.E, T.S, T.W),
    left:  pts(T.W, W,   S,   T.S),
    right: pts(T.S, S,   E,   T.E),
  };
}

/** Painter's algorithm sort key — higher = further from viewer = render first */
export const tileDepth = (tileX, tileY) => tileX + tileY;

/** Convert x_percent (0-100) ↔ tileX (clamped to valid room range) */
export const pctToTileX = (pct) =>
  Math.max(1, Math.min(ROOM_COLS - 2, Math.round((pct / 100) * (ROOM_COLS - 1))));

export const tileXToPct = (tileX) =>
  Math.round((tileX / (ROOM_COLS - 1)) * 100);
