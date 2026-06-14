const router = require('express').Router({ mergeParams: true });
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

async function assertHost(req, res) {
  const { rows } = await db.query('SELECT host_user_id FROM rooms WHERE id = $1', [req.params.roomId]);
  if (!rows[0]) { res.status(404).json({ error: true, message: 'Room not found', code: 'NOT_FOUND' }); return false; }
  if (rows[0].host_user_id !== req.user.id) { res.status(403).json({ error: true, message: 'Host only', code: 'FORBIDDEN' }); return false; }
  return true;
}

// GET /api/rooms/:roomId/furniture
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM room_furniture WHERE room_id = $1 ORDER BY z_index ASC',
      [req.params.roomId]
    );
    res.json(rows);
  } catch (err) { next(err); }
});

// POST /api/rooms/:roomId/furniture — replace full layout (host only)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!await assertHost(req, res)) return;
    const items = req.body.items;
    if (!Array.isArray(items)) return res.status(400).json({ error: true, message: 'items array required', code: 'MISSING_ITEMS' });

    await db.query('DELETE FROM room_furniture WHERE room_id = $1', [req.params.roomId]);

    if (items.length > 0) {
      const values = items.map((_, i) => {
        const b = i * 7;
        return `($${b+1},$${b+2},$${b+3},$${b+4},$${b+5},$${b+6},$${b+7})`;
      }).join(',');
      const params = items.flatMap(item => [
        req.params.roomId,
        item.item_type,
        item.tile_x       ?? 3,
        item.tile_y       ?? 3,
        item.tile_width   ?? 1,
        item.tile_height  ?? 1,
        item.z_index      ?? 1,
      ]);
      await db.query(
        `INSERT INTO room_furniture (room_id,item_type,tile_x,tile_y,tile_width,tile_height,z_index) VALUES ${values}`,
        params
      );
    }

    const { rows } = await db.query('SELECT * FROM room_furniture WHERE room_id = $1 ORDER BY z_index', [req.params.roomId]);
    res.json(rows);
  } catch (err) { next(err); }
});

// DELETE /api/rooms/:roomId/furniture/:itemId
router.delete('/:itemId', requireAuth, async (req, res, next) => {
  try {
    if (!await assertHost(req, res)) return;
    await db.query('DELETE FROM room_furniture WHERE id = $1 AND room_id = $2', [req.params.itemId, req.params.roomId]);
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;
