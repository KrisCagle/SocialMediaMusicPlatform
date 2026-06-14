-- Migration 002: Avatar configs and room furniture

ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_config jsonb DEFAULT '{}';

CREATE TABLE IF NOT EXISTS room_furniture (
  id          SERIAL PRIMARY KEY,
  room_id     UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  item_type   VARCHAR(60) NOT NULL,
  x_percent   FLOAT NOT NULL DEFAULT 50,
  y_percent   FLOAT NOT NULL DEFAULT 75,
  z_index     INTEGER DEFAULT 1,
  flip_x      BOOLEAN DEFAULT FALSE,
  scale       FLOAT DEFAULT 1.0,
  placed_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_furniture_room_id ON room_furniture(room_id);
