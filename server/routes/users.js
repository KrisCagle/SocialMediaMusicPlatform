const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const PUBLIC_FIELDS = 'id, username, email, avatar_url, bio, created_at, last_seen, avatar_config';

// GET /api/users/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await db.query(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: true, message: 'User not found', code: 'NOT_FOUND' });

    const [followers, following] = await Promise.all([
      db.query('SELECT COUNT(*) FROM follows WHERE following_id = $1', [req.params.id]),
      db.query('SELECT COUNT(*) FROM follows WHERE follower_id = $1', [req.params.id]),
    ]);

    res.json({
      ...rows[0],
      follower_count: parseInt(followers.rows[0].count),
      following_count: parseInt(following.rows[0].count),
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/:id — own profile only
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ error: true, message: 'Forbidden', code: 'FORBIDDEN' });
    }
    const { username, bio, avatar_url, avatar_config } = req.body;
    const { rows } = await db.query(
      `UPDATE users SET
        username      = COALESCE($1, username),
        bio           = COALESCE($2, bio),
        avatar_url    = COALESCE($3, avatar_url),
        avatar_config = COALESCE($4, avatar_config)
       WHERE id = $5
       RETURNING ${PUBLIC_FIELDS}, avatar_config`,
      [username, bio, avatar_url, avatar_config ? JSON.stringify(avatar_config) : null, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: true, message: 'Username already taken', code: 'DUPLICATE_USERNAME' });
    }
    next(err);
  }
});

// POST /api/users/:id/follow
router.post('/:id/follow', requireAuth, async (req, res, next) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(400).json({ error: true, message: 'Cannot follow yourself', code: 'SELF_FOLLOW' });
    }
    await db.query(
      'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, req.params.id]
    );
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id/follow
router.delete('/:id/follow', requireAuth, async (req, res, next) => {
  try {
    await db.query('DELETE FROM follows WHERE follower_id = $1 AND following_id = $2', [req.user.id, req.params.id]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id/followers
router.get('/:id/followers', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT u.id, u.username, u.avatar_url FROM users u
       JOIN follows f ON f.follower_id = u.id
       WHERE f.following_id = $1 ORDER BY f.created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
