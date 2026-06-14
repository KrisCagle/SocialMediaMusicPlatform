import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { FURNITURE_BY_ID } from './furnitureCatalog.jsx';
import AvatarRenderer from '../avatar/AvatarRenderer.jsx';
import {
  TILE_W, TILE_H, ROOM_COLS, ROOM_ROWS, WALL_HEIGHT,
  CANVAS_W, CANVAS_H, ORIGIN_X, ORIGIN_Y,
  isoToScreen, screenToIso, tilePoly, isoBoxPolygons,
  tileDepth, pctToTileX, tileXToPct,
} from '../../utils/iso.js';
import styles from './IsoRoom.module.css';

// ─── Theme colour maps ────────────────────────────────────────────────────────
const THEME_COLORS = {
  'theme-studio': {
    floorA: '#2B1E26', floorB: '#1E1520',
    wallLeft: '#1A1220', wallRight: '#22182A',
    wallDeco: '#C8FF00', ceiling: '#0D0A12',
    accent: '#C8FF00',
  },
  'theme-neon': {
    floorA: '#150828', floorB: '#0C0418',
    wallLeft: '#0D051A', wallRight: '#140820',
    wallDeco: '#FF10F0', ceiling: '#050210',
    accent: '#FF10F0',
  },
  'theme-crate': {
    floorA: '#3A2010', floorB: '#2C1808',
    wallLeft: '#1E1206', wallRight: '#281A0A',
    wallDeco: '#C8A800', ceiling: '#100A04',
    accent: '#C8A800',
  },
  'theme-cloud': {
    floorA: '#1E3040', floorB: '#162438',
    wallLeft: '#12202E', wallRight: '#1A2C3C',
    wallDeco: '#60C0FF', ceiling: '#0A1420',
    accent: '#60C0FF',
  },
};

function getTheme(theme) {
  return THEME_COLORS[theme] || THEME_COLORS['theme-studio'];
}

// Pre-computed star positions for cloud theme (deterministic, no random in render)
const CLOUD_STARS = Array.from({ length: 22 }, (_, i) => ({
  x: 460 + (i * 47 + 13) % 480,
  y:   5 + (i * 31 +  7) % 130,
  r:  0.5 + (i % 3) * 0.5,
  o:  0.15 + (i % 5) * 0.1,
}));

// ─── Wall decoration helpers ──────────────────────────────────────────────────
function WallDecorations({ theme }) {
  if (theme === 'theme-studio') {
    return (
      <g>
        <defs>
          <pattern id="foam" width="8" height="8" patternUnits="userSpaceOnUse">
            <polygon points="4,0 8,4 4,8 0,4" fill="#1E1E24" stroke="#252530" strokeWidth="0.5"/>
          </pattern>
          <radialGradient id="amberGlow1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF9500" stopOpacity="0.18"/>
            <stop offset="100%" stopColor="#FF9500" stopOpacity="0"/>
          </radialGradient>
          <radialGradient id="amberGlow2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF9500" stopOpacity="0.13"/>
            <stop offset="100%" stopColor="#FF9500" stopOpacity="0"/>
          </radialGradient>
        </defs>

        {/* Acoustic foam panels — left wall */}
        <rect x="145" y="72" width="62" height="80" fill="url(#foam)" rx="3" opacity="0.9"/>
        <rect x="275" y="52" width="62" height="80" fill="url(#foam)" rx="3" opacity="0.9"/>

        {/* Gold records — back wall */}
        {[[530,38],[662,72],[794,106]].map(([x,y], i) => (
          <g key={i} transform={`translate(${x},${y})`}>
            <circle r="22" fill="#2A2200" stroke="#C8A800" strokeWidth="2"/>
            <circle r="8"  fill="#C8A800"/>
            <rect x="-12" y="6" width="24" height="6" rx="1" fill="#C8A800" opacity="0.7"/>
          </g>
        ))}

        {/* Wall clock — back wall right-center */}
        <g transform="translate(840,52)">
          <circle r="18" fill="#1A1208" stroke="#8B6914" strokeWidth="2"/>
          <circle r="15" fill="none" stroke="#C8A800" strokeWidth="0.5"/>
          <line x1="0" y1="-12" x2="0" y2="-9"  stroke="#C8A800" strokeWidth="1.5"/>
          <line x1="12" y1="0"  x2="9"  y2="0"   stroke="#C8A800" strokeWidth="1.5"/>
          <line x1="0" y1="12"  x2="0"  y2="9"   stroke="#C8A800" strokeWidth="1.5"/>
          <line x1="-12" y1="0" x2="-9" y2="0"   stroke="#C8A800" strokeWidth="1.5"/>
          <line x1="0" y1="0" x2="0"  y2="-8" stroke="#F0EDE8" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="0" y1="0" x2="6"  y2="0"  stroke="#F0EDE8" strokeWidth="1"   strokeLinecap="round"/>
        </g>

        {/* Amber floor glow pools */}
        <ellipse cx="220" cy="360" rx="70" ry="28" fill="url(#amberGlow1)"/>
        <ellipse cx="710" cy="400" rx="90" ry="32" fill="url(#amberGlow2)"/>
      </g>
    );
  }

  if (theme === 'theme-neon') {
    return (
      <g>
        <defs>
          <radialGradient id="neonFloorGlow" cx="20%" cy="100%" r="80%">
            <stop offset="0%" stopColor="#FF00CC" stopOpacity="0.14"/>
            <stop offset="100%" stopColor="#FF00CC" stopOpacity="0"/>
          </radialGradient>
        </defs>

        {/* LED baseboard strip — left wall base */}
        <line x1="80" y1="354" x2="442" y2="163"
          stroke="#FF00CC" strokeWidth="3"
          style={{ filter: 'drop-shadow(0 0 5px #FF00CC)' }}/>

        {/* Pink floor glow from the strip */}
        <ellipse cx="260" cy="390" rx="170" ry="45" fill="url(#neonFloorGlow)"/>

        {/* "LIVE" neon sign — back wall left */}
        <g transform="translate(560,48)">
          <rect x="-36" y="-15" width="72" height="30" rx="4" fill="#0A0A12" stroke="#330022" strokeWidth="1"/>
          <text x="0" y="6" textAnchor="middle"
            fontFamily="monospace" fontSize="20" fontWeight="bold" fill="#FF00CC"
            style={{ filter: 'drop-shadow(0 0 6px #FF00CC) drop-shadow(0 0 14px #FF00CC)' }}>
            LIVE
          </text>
        </g>

        {/* Lightning bolt — back wall right */}
        <g transform="translate(820,52)">
          <polygon
            points="8,0 0,20 6,20 -2,40 14,16 8,16 16,0"
            fill="#FFE500"
            style={{ filter: 'drop-shadow(0 0 8px #FFE500) drop-shadow(0 0 18px #FFE500)' }}
          />
        </g>
      </g>
    );
  }

  if (theme === 'theme-crate') {
    // Edison bulb positions along back-wall ceiling line (x=448→960, y=0→256)
    const bulbs = [0.22, 0.42, 0.62, 0.80].map(t => ({
      x: 448 + t * 512,
      y: t * 256,
    }));
    return (
      <g>
        {/* Subtle wood plank overlay on back wall */}
        <defs>
          <pattern id="woodPlanks" width="20" height="400" patternUnits="userSpaceOnUse">
            <rect width="19" height="400" fill="#3D2B1F"/>
            <rect x="19" width="1" height="400" fill="#2A1A0E"/>
          </pattern>
        </defs>
        <polygon points="448,0 960,256 960,416 448,160"
          fill="url(#woodPlanks)" opacity="0.12"/>

        {/* Vintage poster frames — back wall */}
        {[[532,28],[682,58]].map(([px,py], i) => (
          <g key={i} transform={`translate(${px},${py})`}>
            <rect x="0" y="0" width="50" height="70" fill="#1A0E06" stroke="#8B6914" strokeWidth="2"/>
            <circle cx="25" cy="35" r="20" fill="none" stroke="#C8A800" strokeWidth="1" opacity="0.6"/>
            <circle cx="25" cy="35" r="12" fill="none" stroke="#FF6B35" strokeWidth="1" opacity="0.6"/>
            <circle cx="25" cy="35" r="5"  fill="#C8A800" opacity="0.8"/>
          </g>
        ))}

        {/* Chalkboard — left wall */}
        <g transform="translate(198,62)">
          <rect width="82" height="52" rx="2" fill="#1A2E1A" stroke="#4A3520" strokeWidth="3"/>
          <text x="41" y="22" textAnchor="middle"
            fontFamily="monospace" fontSize="8" fill="rgba(255,255,255,0.7)">
            NOW PLAYING
          </text>
          <line x1="10" y1="28" x2="72" y2="28" stroke="rgba(255,255,255,0.35)" strokeWidth="1"/>
        </g>

        {/* Edison bulbs hanging from ceiling line */}
        {bulbs.map((b, i) => (
          <g key={i} transform={`translate(${Math.round(b.x)},${Math.round(b.y)})`}>
            <line x1="0" y1="0" x2="0" y2="16" stroke="#4A3520" strokeWidth="1"/>
            <ellipse cx="0" cy="22" rx="6" ry="8" fill="#FFD580" opacity="0.92"
              style={{ filter: 'drop-shadow(0 0 7px #FF9500)' }}/>
          </g>
        ))}
      </g>
    );
  }

  if (theme === 'theme-cloud') {
    return (
      <g>
        {/* Star field — back wall */}
        {CLOUD_STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF" opacity={s.o}/>
        ))}

        {/* Crescent moon — back wall center */}
        <g transform="translate(710,62)">
          <circle r="30" fill="#FFF4C2" opacity="0.9"/>
          <circle r="26" cx="10" cy="-5" fill="#1A2535" opacity="0.85"/>
        </g>

        {/* Floating music notes — back wall */}
        {[
          { x: 512, y: 32, sz: 16, o: 0.40, delay: '0s'   },
          { x: 604, y: 58, sz: 12, o: 0.30, delay: '0.8s' },
          { x: 804, y: 28, sz: 20, o: 0.50, delay: '1.5s' },
          { x: 876, y: 72, sz: 14, o: 0.35, delay: '0.4s' },
        ].map((n, i) => (
          <text key={i} x={n.x} y={n.y} fontSize={n.sz} fill="#C8D8FF" opacity={n.o}
            style={{ animation: `gentleFloat 3s ease-in-out ${n.delay} infinite` }}>
            ♪
          </text>
        ))}
      </g>
    );
  }

  return null;
}

// ─── Isometric walls ──────────────────────────────────────────────────────────
function IsoWalls({ theme, colors }) {
  // Left wall polygon: tile(0,0).top → tile(0,ROOM_ROWS).top, extruded up by WALL_HEIGHT
  const leftWall = useMemo(() => {
    const br = { x: ORIGIN_X + TILE_W / 2, y: ORIGIN_Y };                    // top of tile(0,0)
    const bl = { x: ORIGIN_X - ROOM_ROWS * (TILE_W / 2) + TILE_W / 2, y: ORIGIN_Y + ROOM_ROWS * (TILE_H / 2) }; // top of tile(0,ROOM_ROWS)
    return `${bl.x},${bl.y} ${br.x},${br.y} ${br.x},${br.y - WALL_HEIGHT} ${bl.x},${bl.y - WALL_HEIGHT}`;
  }, []);

  // Back wall polygon: tile(0,0).top → tile(ROOM_COLS,0).top, extruded up
  const backWall = useMemo(() => {
    const bl = { x: ORIGIN_X + TILE_W / 2, y: ORIGIN_Y };
    const br = { x: ORIGIN_X + ROOM_COLS * (TILE_W / 2) + TILE_W / 2, y: ORIGIN_Y + ROOM_COLS * (TILE_H / 2) };
    return `${bl.x},${bl.y} ${br.x},${br.y} ${br.x},${br.y - WALL_HEIGHT} ${bl.x},${bl.y - WALL_HEIGHT}`;
  }, []);

  const cornerX = ORIGIN_X + TILE_W / 2;

  return (
    <g>
      {/* Ceiling / background fill */}
      <rect x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill={colors.ceiling}/>

      {/* Left wall */}
      <polygon points={leftWall} fill={colors.wallLeft}/>
      {/* Thin edge line (darker) */}
      <line x1={cornerX} y1={ORIGIN_Y} x2={cornerX - ROOM_ROWS * (TILE_W/2)} y2={ORIGIN_Y + ROOM_ROWS*(TILE_H/2)}
        stroke="rgba(0,0,0,0.4)" strokeWidth="1"/>

      {/* Back wall */}
      <polygon points={backWall} fill={colors.wallRight}/>
      <line x1={cornerX} y1={ORIGIN_Y} x2={cornerX + ROOM_COLS*(TILE_W/2)} y2={ORIGIN_Y + ROOM_COLS*(TILE_H/2)}
        stroke="rgba(0,0,0,0.3)" strokeWidth="1"/>

      {/* Corner pillar */}
      <line x1={cornerX} y1={0} x2={cornerX} y2={ORIGIN_Y}
        stroke="rgba(0,0,0,0.5)" strokeWidth="2"/>

      {/* Decorations */}
      <WallDecorations theme={theme}/>

      {/* Glow filter for text */}
      <defs>
        <filter id="wallGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
    </g>
  );
}

// ─── Isometric floor ──────────────────────────────────────────────────────────
function IsoFloor({ colors, highlightTile }) {
  const tiles = useMemo(() => {
    const arr = [];
    for (let x = 0; x < ROOM_COLS; x++) {
      for (let y = 0; y < ROOM_ROWS; y++) {
        arr.push({ x, y, pts: tilePoly(x, y) });
      }
    }
    return arr;
  }, []);

  return (
    <g>
      {tiles.map(({ x, y, pts }) => {
        const isHovered = highlightTile && highlightTile.x === x && highlightTile.y === y;
        const isCheckerA = (x + y) % 2 === 0;
        return (
          <polygon
            key={`${x}-${y}`}
            points={pts}
            fill={isHovered ? 'rgba(255,255,255,0.25)' : (isCheckerA ? colors.floorA : colors.floorB)}
            stroke="rgba(0,0,0,0.18)"
            strokeWidth="0.5"
          />
        );
      })}
      {/* Floor → wall join line (left edge) */}
      <line
        x1={ORIGIN_X + TILE_W / 2} y1={ORIGIN_Y}
        x2={ORIGIN_X - ROOM_ROWS * (TILE_W/2) + TILE_W/2} y2={ORIGIN_Y + ROOM_ROWS*(TILE_H/2)}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
      <line
        x1={ORIGIN_X + TILE_W / 2} y1={ORIGIN_Y}
        x2={ORIGIN_X + ROOM_COLS*(TILE_W/2) + TILE_W/2} y2={ORIGIN_Y + ROOM_COLS*(TILE_H/2)}
        stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
    </g>
  );
}

// ─── Furniture item as iso box ─────────────────────────────────────────────────
const FURNITURE_BOX_HEIGHTS = {
  couch: 30,       armchair: 32,    bar_stool: 50,
  coffee_table: 18, record_crate: 28, dj_booth: 55,
  vinyl_player: 22, mixing_board: 20, speaker_large: 90,
  speaker_small: 60, floor_lamp: 0,   neon_sign: 0,
  disco_ball: 0,   plant_large: 0,   plant_small: 0,
  bookshelf: 80,   rug: 4,           tv_screen: 0,
  arcade: 85,
};

const FURNITURE_TILE_DIMS = {
  couch:         { w: 3, d: 1 }, armchair:    { w: 2, d: 2 },
  bar_stool:     { w: 1, d: 1 }, coffee_table:{ w: 3, d: 2 },
  record_crate:  { w: 1, d: 1 }, dj_booth:    { w: 4, d: 2 },
  vinyl_player:  { w: 2, d: 2 }, mixing_board:{ w: 3, d: 2 },
  speaker_large: { w: 1, d: 1 }, speaker_small:{ w: 1, d: 1 },
  floor_lamp:    { w: 1, d: 1 }, neon_sign:   { w: 3, d: 1 },
  disco_ball:    { w: 1, d: 1 }, plant_large: { w: 1, d: 1 },
  plant_small:   { w: 1, d: 1 }, bookshelf:   { w: 2, d: 1 },
  rug:           { w: 4, d: 3 }, tv_screen:   { w: 3, d: 1 },
  arcade:        { w: 1, d: 2 },
};

const FURNITURE_BOX_COLORS = {
  couch:         { top: '#3A3045', left: '#2A2035', right: '#1E1828' },
  armchair:      { top: '#3A3045', left: '#2A2035', right: '#1E1828' },
  bar_stool:     { top: '#7A5030', left: '#5A3820', right: '#3A2010' },
  coffee_table:  { top: '#7A5030', left: '#5A3820', right: '#3A2010' },
  record_crate:  { top: '#2A2A30', left: '#1E1E24', right: '#141418' },
  dj_booth:      { top: '#C8FF00', left: '#222228', right: '#1A1A20' },
  vinyl_player:  { top: '#1A1A1F', left: '#111114', right: '#0A0A0E' },
  mixing_board:  { top: '#1A1A1F', left: '#111114', right: '#0A0A0E' },
  speaker_large: { top: '#222228', left: '#1A1A20', right: '#111118' },
  speaker_small: { top: '#222228', left: '#1A1A20', right: '#111118' },
  floor_lamp:    { top: '#C8A800', left: '#888', right: '#666' },
  bookshelf:     { top: '#5A3820', left: '#3A2010', right: '#2A1808' },
  rug:           { top: '#8B0000', left: '#6B0000', right: '#4A0000' },
  tv_screen:     { top: '#111', left: '#0A0A0A', right: '#050505' },
  arcade:        { top: '#1A1A1F', left: '#111114', right: '#0A0A0E' },
};

function IsoFurnitureItem({ item, selected, onSelect, onMove, editMode, colors }) {
  const def = FURNITURE_BY_ID[item.item_type];
  if (!def) return null;

  const tileX = item.tile_x ?? 3;
  const tileY = item.tile_y ?? 3;
  const dims = FURNITURE_TILE_DIMS[item.item_type] || { w: 1, d: 1 };
  const boxH = FURNITURE_BOX_HEIGHTS[item.item_type] ?? 30;
  const bc = FURNITURE_BOX_COLORS[item.item_type] || { top: '#333', left: '#222', right: '#1A1A1A' };

  const { top, left, right } = isoBoxPolygons(tileX, tileY, dims.w, dims.d, boxH);

  const selColor = 'rgba(200,255,0,0.5)';
  const selStroke = selected ? selColor : 'none';

  return (
    <g
      onClick={editMode ? (e) => { e.stopPropagation(); onSelect(item.id); } : undefined}
      style={{ cursor: editMode ? 'pointer' : 'default' }}
    >
      {/* Render behind-the-object faces first (left) */}
      <polygon points={left}  fill={bc.left}  stroke={selStroke} strokeWidth="1.5"/>
      <polygon points={right} fill={bc.right} stroke={selStroke} strokeWidth="1.5"/>
      <polygon points={top}   fill={bc.top}   stroke={selStroke} strokeWidth="1.5"/>
      {/* Label on top face */}
      {boxH > 10 && (() => {
        // Center of the top face — average of N, E, S, W corners lifted up
        const c = isoBoxPolygons(tileX, tileY, dims.w, dims.d, boxH);
        const pts = c.top.split(' ').map(s => s.split(',').map(Number));
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
        const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        return (
          <text x={cx} y={cy + 4} textAnchor="middle"
            fontSize="9" fontFamily="Space Grotesk, sans-serif"
            fill={colors.accent} opacity="0.85" pointerEvents="none">
            {def.label}
          </text>
        );
      })()}
      {selected && (
        <text
          x={isoToScreen(tileX, tileY).x + dims.w * TILE_W / 2 - 8}
          y={isoToScreen(tileX, tileY).y - boxH - 8}
          fontSize="10" fill="#C8FF00" opacity="0.9" textAnchor="middle"
          fontFamily="Space Grotesk, sans-serif" pointerEvents="none">
          {def.label} ▲
        </text>
      )}
    </g>
  );
}

// ─── Avatar item ──────────────────────────────────────────────────────────────
const AVATAR_W = 48;
const AVATAR_H = 96;

function avatarFootPos(xPct, yPct) {
  // Continuous (non-rounded) tile coords so movement is pixel-smooth.
  // footY uses TILE_H/2 (the tile's left/right vertex level) so avatars
  // sit ON the floor surface rather than sinking past it.
  const tileXFrac = (xPct / 100) * (ROOM_COLS - 1);
  const tileYFrac = ((yPct ?? 75) / 100) * (ROOM_ROWS - 1);
  return {
    footX: ORIGIN_X + (tileXFrac - tileYFrac) * (TILE_W / 2) + TILE_W / 2,
    footY: ORIGIN_Y + (tileXFrac + tileYFrac) * (TILE_H / 2) + TILE_H / 2,
    depth: tileXFrac + tileYFrac,
  };
}

const WALK_DURATION_MS = 900;

function IsoAvatarItem({ member, isMe, animation, bubble, reactions, now }) {
  const { footX, footY } = avatarFootPos(member.x_percent ?? 50, member.y_percent ?? 75);

  // Walk detection — compare against previous screen position
  const prevFootRef = useRef({ x: footX, y: footY });
  const [isWalking, setIsWalking] = useState(false);
  const walkTimerRef = useRef(null);
  const moveDirRef = useRef(1); // 1 = right, -1 = left

  useEffect(() => {
    const dx = footX - prevFootRef.current.x;
    const dy = footY - prevFootRef.current.y;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      moveDirRef.current = dx >= 0 ? 1 : -1;
      setIsWalking(true);
      clearTimeout(walkTimerRef.current);
      walkTimerRef.current = setTimeout(() => setIsWalking(false), WALK_DURATION_MS);
    }
    prevFootRef.current = { x: footX, y: footY };
  }, [footX, footY]);

  const activeAnimation = isWalking ? 'walk' : (animation || 'idle');
  // Flip avatar to face the direction of movement
  const flipStyle = isWalking ? { transform: moveDirRef.current < 0 ? 'scaleX(-1)' : 'scaleX(1)' } : {};

  const showBubble = bubble && bubble.expiresAt > now;
  // reactions is now an array; filter to only live ones
  const liveReactions = Array.isArray(reactions)
    ? reactions.filter(r => r.expiresAt > now)
    : [];

  return (
    <g style={{
      transform: `translate(${footX}px, ${footY}px)`,
      transition: 'transform 0.3s ease-out',
    }}>
      <ellipse cx={0} cy={2} rx={18} ry={6}
        fill="rgba(0,0,0,0.35)"/>
      <foreignObject
        x={-AVATAR_W / 2} y={-AVATAR_H}
        width={AVATAR_W} height={AVATAR_H}
        overflow="visible"
        style={{ overflow: 'visible' }}
      >
        <div xmlns="http://www.w3.org/1999/xhtml"
          style={{ width: AVATAR_W, height: AVATAR_H, overflow: 'visible', position: 'relative' }}>

          {/* Chat bubble */}
          {showBubble && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#fff',
              color: '#111',
              fontSize: 11,
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 600,
              padding: '5px 10px',
              borderRadius: 12,
              borderBottomLeftRadius: 3,
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              width: 'max-content',
              maxWidth: 180,
              boxShadow: '0 3px 12px rgba(0,0,0,0.5)',
              zIndex: 99,
              pointerEvents: 'none',
              marginBottom: 4,
            }}>
              {bubble.text}
            </div>
          )}

          {/* Stacking floating reactions — each gets a unique key, spread + stagger */}
          {liveReactions.map((r, i) => {
            // Pseudo-random horizontal spread seeded by the reaction id
            const seed = (r.id * 9301 + 49297) % 233280;
            const xOff = ((seed / 233280) - 0.5) * 60; // ±30px
            const size = 18 + (i % 3) * 5;             // 18–28px
            return (
              <div key={r.id} style={{
                position: 'absolute',
                bottom: '115%',
                left: `calc(50% + ${xOff}px)`,
                transform: 'translateX(-50%)',
                fontSize: size,
                lineHeight: 1,
                pointerEvents: 'none',
                animation: 'isoFloatUp 2.2s ease-out forwards',
                zIndex: 100 + i,
              }}>
                {r.emoji}
              </div>
            );
          })}

          {/* Avatar body */}
          <div style={flipStyle}>
            <AvatarRenderer
              config={member.avatar_config || {}}
              size={AVATAR_W}
              animation={activeAnimation}
            />
          </div>

          {/* Name tag */}
          <div style={{
            position: 'absolute',
            bottom: -16,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.65)',
            color: isMe ? '#C8FF00' : '#eee',
            fontSize: 9,
            fontFamily: 'Space Grotesk, sans-serif',
            padding: '1px 5px',
            borderRadius: 4,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}>
            {isMe ? '▶ ' : ''}{member.username}
          </div>
        </div>
      </foreignObject>
    </g>
  );
}

// ─── Main IsoRoom component ───────────────────────────────────────────────────
export default function IsoRoom({
  theme = 'theme-studio',
  furniture = [],
  members = [],
  currentUserId,
  animations = {},
  bubbles = {},
  reactions = {},
  editMode = false,
  selectedId = null,
  onSelectFurniture,
  onMoveFurniture,
  onFloorClick,
}) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.6);
  const [highlightTile, setHighlightTile] = useState(null);
  const [tick, setTick] = useState(0);

  const colors = getTheme(theme);

  // Scale to fit container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width: w, height: h } = entries[0].contentRect;
      if (w > 0 && h > 0) {
        // Scale to fill height and zoom in 40% — clips edges under overflow:hidden
        setScale((h / CANVAS_H) * 1.4);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bubble expiry tick
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 500);
    return () => clearInterval(id);
  }, []);

  const now = Date.now() + (tick * 0);

  // Convert SVG coords → tile → xPct callback
  const getSvgPoint = useCallback((e) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svg.getScreenCTM().inverse());
    return svgPt;
  }, []);

  const handleSvgClick = useCallback((e) => {
    const p = getSvgPoint(e);
    const { tileX, tileY } = screenToIso(p.x, p.y);
    if (tileX < 0 || tileX >= ROOM_COLS || tileY < 0 || tileY >= ROOM_ROWS) return;
    // Compute continuous percent so avatar glides smoothly (no tile snapping)
    const xPct = Math.max(0, Math.min(100, (tileX / (ROOM_COLS - 1)) * 100));
    const yPct = Math.max(0, Math.min(100, (tileY / (ROOM_ROWS - 1)) * 100));
    onFloorClick?.(xPct, yPct);
  }, [getSvgPoint, onFloorClick]);

  const handleSvgMouseMove = useCallback((e) => {
    if (!editMode) return;
    const p = getSvgPoint(e);
    const { tileX, tileY } = screenToIso(p.x, p.y);
    if (tileX >= 0 && tileX < ROOM_COLS && tileY >= 0 && tileY < ROOM_ROWS) {
      setHighlightTile({ x: tileX, y: tileY });
    } else {
      setHighlightTile(null);
    }
  }, [editMode, getSvgPoint]);

  // Depth-sort furniture + avatars together
  const sortedObjects = useMemo(() => {
    const objs = [];

    furniture.forEach(f => {
      const tileX = f.tile_x ?? 3;
      const tileY = f.tile_y ?? 3;
      const dims = FURNITURE_TILE_DIMS[f.item_type] || { w: 1, d: 1 };
      objs.push({ type: 'furniture', data: f, depth: tileDepth(tileX + dims.w - 1, tileY + dims.d - 1) });
    });

    members.forEach(m => {
      const { depth } = avatarFootPos(m.x_percent ?? 50, m.y_percent ?? 75);
      objs.push({ type: 'avatar', data: m, depth: depth + 0.5 });
    });

    return objs.sort((a, b) => a.depth - b.depth);
  }, [furniture, members]);

  return (
    <div ref={containerRef} className={styles.container}>
      <style>{`
        @keyframes isoFloatUp {
          0%   { opacity:1; transform:translateX(-50%) translateY(0)     scale(1); }
          20%  { opacity:1; transform:translateX(-50%) translateY(-16px) scale(1.2); }
          100% { opacity:0; transform:translateX(-50%) translateY(-80px) scale(0.9); }
        }
        @keyframes gentleFloat {
          0%   { transform: translateY(0px); }
          50%  { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
      `}</style>
      <svg
        width={CANVAS_W}
        height={CANVAS_H}
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          display: 'block',
          imageRendering: 'crisp-edges',
        }}
        onClick={handleSvgClick}
        onMouseMove={handleSvgMouseMove}
        onMouseLeave={() => setHighlightTile(null)}
        cursor={editMode ? 'crosshair' : 'pointer'}
      >
        {/* === Layer 1: Walls === */}
        <IsoWalls theme={theme} colors={colors}/>

        {/* === Layer 2: Floor === */}
        <IsoFloor colors={colors} highlightTile={editMode ? highlightTile : null}/>

        {/* === Layer 3: Depth-sorted furniture + avatars === */}
        {sortedObjects.map((obj, i) => {
          if (obj.type === 'furniture') {
            const f = obj.data;
            return (
              <IsoFurnitureItem
                key={f.id ?? i}
                item={f}
                selected={selectedId === f.id}
                onSelect={onSelectFurniture}
                onMove={onMoveFurniture}
                editMode={editMode}
                colors={colors}
              />
            );
          }
          const m = obj.data;
          return (
            <IsoAvatarItem
              key={m.userId}
              member={m}
              isMe={m.userId === currentUserId}
              animation={animations[m.userId] || 'idle'}
              bubble={bubbles[m.userId]}
              reactions={reactions[m.userId]}
              now={now}
            />
          );
        })}
      </svg>
    </div>
  );
}
