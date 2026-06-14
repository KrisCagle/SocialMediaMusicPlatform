import { useEffect, useRef, useState, useCallback } from 'react';
import { FURNITURE_BY_ID } from './furnitureCatalog.jsx';
import AvatarRenderer from '../avatar/AvatarRenderer.jsx';
import RoomBackground from './RoomBackground.jsx';
import styles from './RoomCanvas.module.css';

const CANVAS_W = 1200;
const CANVAS_H = 520;
const FLOOR_Y  = 0.76;
const AVATAR_W = 90;
const AVATAR_H = 180;
const WALK_DURATION_MS = 800; // matches CSS transition duration

export default function RoomCanvas({
  theme = 'theme-studio',
  furniture = [],
  members = [],
  currentUserId,
  hostId,
  animations = {},
  bubbles = {},
  reactions = {},
  editMode = false,
  selectedId = null,
  onSelectFurniture,
  onMoveFurniture,
  onFloorClick,   // (xPct: number) => void — called when user clicks the floor
}) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.6);
  const [tick, setTick] = useState(0); // increments every second to expire bubbles
  const dragging = useRef(null);
  const walkingRef = useRef({});
  const [walkingIds, setWalkingIds] = useState(new Set());
  const prevPositions = useRef({});

  // Tick every second so expired chat bubbles disappear
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      if (w > 0) setScale(Math.min(w / CANVAS_W, 1));
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Detect position changes → trigger walk animation temporarily
  useEffect(() => {
    members.forEach(m => {
      const prev = prevPositions.current[m.userId];
      if (prev !== undefined && Math.abs(prev - m.x_percent) > 0.5) {
        // Started moving
        clearTimeout(walkingRef.current[m.userId]);
        setWalkingIds(s => new Set(s).add(m.userId));
        walkingRef.current[m.userId] = setTimeout(() => {
          setWalkingIds(s => { const n = new Set(s); n.delete(m.userId); return n; });
        }, WALK_DURATION_MS);
      }
      prevPositions.current[m.userId] = m.x_percent;
    });
  }, [members]);

  // ─── Furniture drag ────────────────────────────────────────────
  const handleFurnitureMouseDown = useCallback((e, itemId) => {
    if (!editMode) return;
    e.stopPropagation();
    onSelectFurniture?.(itemId);
    dragging.current = { itemId, startX: e.clientX, startY: e.clientY };
    const item = furniture.find(f => f.id === itemId);
    if (item) { dragging.current.origX = item.x_percent; dragging.current.origY = item.y_percent; }
  }, [editMode, furniture, onSelectFurniture]);

  useEffect(() => {
    if (!editMode) return;
    function onMove(e) {
      if (!dragging.current) return;
      const dx = (e.clientX - dragging.current.startX) / (CANVAS_W * scale);
      const dy = (e.clientY - dragging.current.startY) / (CANVAS_H * scale);
      const newX = Math.max(0, Math.min(100, dragging.current.origX + dx * 100));
      const newY = Math.max(0, Math.min(100, dragging.current.origY + dy * 100));
      onMoveFurniture?.(dragging.current.itemId, newX, newY);
    }
    function onUp() { dragging.current = null; }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [editMode, scale, onMoveFurniture]);

  // ─── Canvas click → walk to x position ───────────────────────
  const handleCanvasClick = useCallback((e) => {
    if (editMode) { onSelectFurniture?.(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const xInCanvas = (e.clientX - rect.left) / scale;
    const xPct = Math.max(5, Math.min(95, (xInCanvas / CANVAS_W) * 100));
    onFloorClick?.(xPct);
  }, [editMode, scale, onSelectFurniture, onFloorClick]);

  const now = Date.now() + (tick * 0); // tick forces re-render every second to expire bubbles

  return (
    <div ref={containerRef} className={styles.container}>
      <div
        className={`${styles.canvas} ${theme}`}
        style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CANVAS_W, height: CANVAS_H }}
        onClick={handleCanvasClick}
      >
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <RoomBackground theme={theme}/>
        </div>

        {/* Furniture */}
        {furniture.map(item => {
          const def = FURNITURE_BY_ID[item.item_type];
          if (!def) return null;
          const { Component, w, h } = def;
          const x = (item.x_percent / 100) * CANVAS_W - w / 2;
          const y = (item.y_percent / 100) * CANVAS_H - h;
          const isSelected = editMode && selectedId === item.id;
          return (
            <div
              key={item.id}
              className={`${styles.furnitureItem} ${isSelected ? styles.selected : ''} ${editMode ? styles.draggable : ''}`}
              style={{
                left: x, top: y,
                zIndex: item.z_index || 1,
                transform: `scaleX(${item.flip_x ? -1 : 1}) scale(${item.scale || 1})`,
                transformOrigin: 'bottom center',
              }}
              onMouseDown={e => handleFurnitureMouseDown(e, item.id)}
            >
              <Component/>
            </div>
          );
        })}

        {/* Avatars */}
        {members.slice(0, 12).map(member => {
          const xPct = member.x_percent ?? 50;
          const x = (xPct / 100) * CANVAS_W - AVATAR_W / 2;
          const y = FLOOR_Y * CANVAS_H - AVATAR_H;
          const isMe = member.userId === currentUserId;

          // Determine walk direction from previous position (simple: face center if on left, face away if on right)
          const facingLeft = xPct > 50;

          const animation = walkingIds.has(member.userId) ? 'walk' : (animations[member.userId] || 'idle');
          const bubble = bubbles[member.userId];
          const showBubble = bubble && bubble.expiresAt > now;

          return (
            <div
              key={member.userId}
              className={`${styles.avatarOnFloor} ${isMe ? styles.avatarMe : ''}`}
              style={{
                left: x,
                top: y,
                zIndex: 10,
                transform: facingLeft ? 'scaleX(-1)' : 'none',
              }}
            >
              {/* Chat bubble — rendered before avatar so it sits above */}
              {showBubble && (
                <div className={styles.chatBubbleWrap} style={{ transform: facingLeft ? 'scaleX(-1)' : 'none' }}>
                  <div className={styles.chatBubble}>{bubble.text}</div>
                  <div className={styles.chatBubbleTail}/>
                </div>
              )}
              {/* Reaction emoji */}
              {reactions[member.userId] && reactions[member.userId].expiresAt > now && (
                <div key={reactions[member.userId].id} className={styles.reactionEmote} style={{ transform: facingLeft ? 'scaleX(-1) translateX(50%)' : 'translateX(-50%)' }}>
                  {reactions[member.userId].emoji}
                </div>
              )}
              {/* Foot shadow */}
              <svg style={{ position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)', overflow: 'visible' }} width="60" height="12">
                <ellipse cx="30" cy="6" rx="28" ry="6" fill="rgba(0,0,0,0.35)"/>
              </svg>
              <AvatarRenderer
                config={member.avatar_config || {}}
                size={AVATAR_H}
                animation={animation}
                showName={member.username}
                isHost={member.userId === hostId}
              />
            </div>
          );
        })}

        {members.length > 12 && (
          <div className={styles.overflowChip}>+{members.length - 12} more</div>
        )}

        <div className={styles.floorLine} style={{ top: FLOOR_Y * CANVAS_H }}/>
      </div>
    </div>
  );
}
