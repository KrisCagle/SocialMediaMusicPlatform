const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

function makeToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: true, message: 'username, email, and password are required', code: 'MISSING_FIELDS' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: true, message: 'Password must be at least 8 characters', code: 'PASSWORD_TOO_SHORT' });
    }

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await db.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, avatar_url, bio, created_at',
      [username.trim(), email.toLowerCase().trim(), hash]
    );
    res.status(201).json({ user: rows[0], token: makeToken(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const field = err.detail.includes('username') ? 'username' : 'email';
      return res.status(409).json({ error: true, message: `That ${field} is already taken`, code: 'DUPLICATE_' + field.toUpperCase() });
    }
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: true, message: 'email and password are required', code: 'MISSING_FIELDS' });
    }

    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: true, message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' });
    }

    await db.query('UPDATE users SET last_seen = NOW() WHERE id = $1', [user.id]);
    const { password_hash, ...safeUser } = user;
    res.json({ user: safeUser, token: makeToken(user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
