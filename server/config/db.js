const { Pool } = require('pg');

// Pool keeps a set of persistent connections to Postgres instead of
// opening a new connection per query — essential for a real-time app
// where many queries fire per second.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

pool.on('error', (err) => {
  console.error('Unexpected Postgres error:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
