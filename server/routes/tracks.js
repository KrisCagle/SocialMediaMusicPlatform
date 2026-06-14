const router = require('express').Router();
const path = require('path');
const db = require('../config/db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { trackUpload } = require('../storage/upload');

// Dynamically import music-metadata (ESM module) from CommonJS
async function parseMetadata(filePath) {
  try {
    const mm = await import('music-metadata');
    const meta = await mm.parseFile(filePath);
    return {
      duration: meta.format.duration || null,
      waveform: null, // placeholder — full waveform generation requires native binary (audiowaveform)
    };
  } catch {
    return { duration: null, waveform: null };
  }
}

function fileUrl(filename) {
  return `/uploads/tracks/${path.basename(filename)}`;
}

// POST /api/tracks — upload a new track
router.post('/', requireAuth, trackUpload.fields([
  { name: 'track', maxCount: 1 },
  { name: 'cover', maxCount: 1 },
]), async (req, res, next) => {
  try {
    const trackFile = req.files?.track?.[0];
    if (!trackFile) {
      return res.status(400).json({ error: true, message: 'Track file is required', code: 'MISSING_TRACK' });
    }

    const { title, artist_name, genre, is_public } = req.body;
    if (!title) {
      return res.status(400).json({ error: true, message: 'Title is required', code: 'MISSING_TITLE' });
    }

    const [meta] = await Promise.all([parseMetadata(trackFile.path)]);
    const coverUrl = req.files?.cover?.[0] ? fileUrl(req.files.cover[0].path).replace('/tracks/', '/covers/') : null;

    const { rows } = await db.query(
      `INSERT INTO tracks (user_id, title, artist_name, genre, duration_seconds, file_url, cover_art_url, waveform_data, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        req.user.id,
        title.trim(),
        artist_name?.trim() || req.user.username,
        genre?.trim() || null,
        meta.duration,
        fileUrl(trackFile.path),
        coverUrl,
        meta.waveform ? JSON.stringify(meta.waveform) : null,
        is_public !== 'false',
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/tracks/explore — public tracks paginated
router.get('/explore', optionalAuth, async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const offset = parseInt(req.query.offset) || 0;
    const genre = req.query.genre;

    const { rows } = await db.query(
      `SELECT t.*, u.username, u.avatar_url
       FROM tracks t JOIN users u ON u.id = t.user_id
       WHERE t.is_public = true ${genre ? 'AND t.genre = $3' : ''}
       ORDER BY t.upload_date DESC
       LIMIT $1 OFFSET $2`,
      genre ? [limit, offset, genre] : [limit, offset]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/tracks/user/:userId
router.get('/user/:userId', optionalAuth, async (req, res, next) => {
  try {
    const isOwn = req.user?.id === req.params.userId;
    const { rows } = await db.query(
      `SELECT * FROM tracks WHERE user_id = $1 ${isOwn ? '' : 'AND is_public = true'} ORDER BY upload_date DESC`,
      [req.params.userId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/tracks/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT t.*, u.username, u.avatar_url FROM tracks t JOIN users u ON u.id = t.user_id WHERE t.id = $1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: true, message: 'Track not found', code: 'NOT_FOUND' });
    if (!rows[0].is_public && req.user?.id !== rows[0].user_id) {
      return res.status(403).json({ error: true, message: 'This track is private', code: 'FORBIDDEN' });
    }
    // Increment play count asynchronously — don't await, don't block the response
    db.query('UPDATE tracks SET play_count = play_count + 1 WHERE id = $1', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tracks/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT user_id FROM tracks WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: true, message: 'Track not found', code: 'NOT_FOUND' });
    if (rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: true, message: 'Forbidden', code: 'FORBIDDEN' });
    }
    await db.query('DELETE FROM tracks WHERE id = $1', [req.params.id]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
