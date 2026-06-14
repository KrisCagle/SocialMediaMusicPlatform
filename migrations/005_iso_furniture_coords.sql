-- Migration 005: replace percent-based furniture coords with tile coords
ALTER TABLE room_furniture DROP COLUMN IF EXISTS x_percent;
ALTER TABLE room_furniture DROP COLUMN IF EXISTS y_percent;
ALTER TABLE room_furniture DROP COLUMN IF EXISTS flip_x;
ALTER TABLE room_furniture DROP COLUMN IF EXISTS scale;
ALTER TABLE room_furniture ADD COLUMN IF NOT EXISTS tile_x INT NOT NULL DEFAULT 3;
ALTER TABLE room_furniture ADD COLUMN IF NOT EXISTS tile_y INT NOT NULL DEFAULT 3;
ALTER TABLE room_furniture ADD COLUMN IF NOT EXISTS tile_width INT NOT NULL DEFAULT 1;
ALTER TABLE room_furniture ADD COLUMN IF NOT EXISTS tile_height INT NOT NULL DEFAULT 1;
ALTER TABLE room_furniture ADD COLUMN IF NOT EXISTS rotation INT NOT NULL DEFAULT 0;
