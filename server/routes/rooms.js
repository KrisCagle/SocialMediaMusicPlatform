const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { getRoomState } = require('../socket/roomState');

// ─── Default furniture layouts per theme ─────────────────────────────────────
function getDefaultLayout(theme) {
  const base = [
    { item_type: 'dj_booth',      tile_x: 6,  tile_y: 1, tile_width: 3, tile_height: 2 },
    { item_type: 'speaker_large', tile_x: 4,  tile_y: 1, tile_width: 1, tile_height: 1 },
    { item_type: 'speaker_large', tile_x: 10, tile_y: 1, tile_width: 1, tile_height: 1 },
  ];
  const extras = {
    'theme-studio': [
      { item_type: 'couch',        tile_x: 2,  tile_y: 8, tile_width: 3, tile_height: 1 },
      { item_type: 'armchair',     tile_x: 11, tile_y: 8, tile_width: 1, tile_height: 1 },
      { item_type: 'coffee_table', tile_x: 4,  tile_y: 9, tile_width: 2, tile_height: 1 },
      { item_type: 'vinyl_player', tile_x: 1,  tile_y: 4, tile_width: 1, tile_height: 1 },
      { item_type: 'plant_large',  tile_x: 13, tile_y: 4, tile_width: 1, tile_height: 1 },
      { item_type: 'floor_lamp',   tile_x: 1,  tile_y: 7, tile_width: 1, tile_height: 1 },
      { item_type: 'rug',          tile_x: 5,  tile_y: 7, tile_width: 3, tile_height: 2 },
    ],
    'theme-neon': [
      { item_type: 'bar_stool',    tile_x: 3,  tile_y: 8, tile_width: 1, tile_height: 1 },
      { item_type: 'bar_stool',    tile_x: 5,  tile_y: 8, tile_width: 1, tile_height: 1 },
      { item_type: 'mixing_board', tile_x: 2,  tile_y: 6, tile_width: 3, tile_height: 2 },
      { item_type: 'neon_sign',    tile_x: 11, tile_y: 4, tile_width: 2, tile_height: 1 },
      { item_type: 'disco_ball',   tile_x: 7,  tile_y: 4, tile_width: 1, tile_height: 1 },
      { item_type: 'tv_screen',    tile_x: 11, tile_y: 7, tile_width: 2, tile_height: 1 },
    ],
    'theme-crate': [
      { item_type: 'record_crate', tile_x: 2,  tile_y: 4, tile_width: 1, tile_height: 1 },
      { item_type: 'record_crate', tile_x: 12, tile_y: 4, tile_width: 1, tile_height: 1 },
      { item_type: 'couch',        tile_x: 3,  tile_y: 8, tile_width: 3, tile_height: 1 },
      { item_type: 'armchair',     tile_x: 10, tile_y: 8, tile_width: 1, tile_height: 1 },
      { item_type: 'vinyl_player', tile_x: 1,  tile_y: 6, tile_width: 1, tile_height: 1 },
      { item_type: 'plant_large',  tile_x: 13, tile_y: 6, tile_width: 1, tile_height: 1 },
      { item_type: 'rug',          tile_x: 5,  tile_y: 7, tile_width: 3, tile_height: 2 },
    ],
    'theme-cloud': [
      { item_type: 'armchair',     tile_x: 4,  tile_y: 8, tile_width: 1, tile_height: 1 },
      { item_type: 'armchair',     tile_x: 6,  tile_y: 9, tile_width: 1, tile_height: 1 },
      { item_type: 'armchair',     tile_x: 9,  tile_y: 8, tile_width: 1, tile_height: 1 },
      { item_type: 'armchair',     tile_x: 2,  tile_y: 7, tile_width: 1, tile_height: 1 },
      { item_type: 'armchair',     tile_x: 12, tile_y: 7, tile_width: 1, tile_height: 1 },
      { item_type: 'floor_lamp',   tile_x: 1,  tile_y: 9, tile_width: 1, tile_height: 1 },
      { item_type: 'plant_small',  tile_x: 13, tile_y: 9, tile_width: 1, tile_height: 1 },
    ],
  };
  return [...base, ...(extras[theme] || extras['theme-studio'])];
}

async function seedDefaultFurniture(roomId, theme) {
  const items = getDefaultLayout(theme);
  const values = items.map((_, i) => {
    const b = i * 6;
    return `($${b+1},$${b+2},$${b+3},$${b+4},$${b+5},$${b+6})`;
  }).join(',');
  const params = items.flatMap(f => [
    roomId, f.item_type, f.tile_x, f.tile_y, f.tile_width, f.tile_height,
  ]);
  await db.query(
    `INSERT INTO room_furniture (room_id,item_type,tile_x,tile_y,tile_width,tile_height) VALUES ${values}`,
    params
  );
}

// POST /api/rooms
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { name, theme, max_capacity, is_public } = req.body;
    if (!name) return res.status(400).json({ error: true, message: 'Room name is required', code: 'MISSING_NAME' });

    const resolvedTheme = theme || 'theme-studio';
    const { rows } = await db.query(
      `INSERT INTO rooms (name, host_user_id, theme, max_capacity, is_public)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name.trim(), req.user.id, resolvedTheme, max_capacity || 20, is_public !== false]
    );
    // Seed default furniture so new rooms aren't empty
    await seedDefaultFurniture(rows[0].id, resolvedTheme);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/rooms — active public rooms with live listener count from memory
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT r.*, u.username as host_username, u.avatar_url as host_avatar
       FROM rooms r JOIN users u ON u.id = r.host_user_id
       WHERE r.is_public = true
       ORDER BY r.created_at DESC
       LIMIT 50`
    );

    // Enrich with live state from in-memory room store
    const enriched = rows.map(room => {
      const live = getRoomState(room.id);
      return {
        ...room,
        listener_count: live ? live.members.size : 0,
        current_track: live?.currentTrack || null,
        is_active: !!live,
      };
    });

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

// GET /api/rooms/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT r.*, u.username as host_username, u.avatar_url as host_avatar
       FROM rooms r JOIN users u ON u.id = r.host_user_id
       WHERE r.id = $1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: true, message: 'Room not found', code: 'NOT_FOUND' });

    const live = getRoomState(req.params.id);
    res.json({
      ...rows[0],
      listener_count: live ? live.members.size : 0,
      current_track: live?.currentTrack || null,
      queue: live?.queue || [],
      playback: live?.playback || null,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/rooms/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT host_user_id FROM rooms WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: true, message: 'Room not found', code: 'NOT_FOUND' });
    if (rows[0].host_user_id !== req.user.id) {
      return res.status(403).json({ error: true, message: 'Only the host can delete a room', code: 'FORBIDDEN' });
    }
    await db.query('DELETE FROM rooms WHERE id = $1', [req.params.id]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
