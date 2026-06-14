# SoundMUSIC

A social music platform with synchronized room playback — spiritual successor to Coke Music.

## Stack
- **Frontend:** React + Vite (port 5173)
- **Backend:** Node.js + Express + Socket.IO (port 3001)
- **Database:** PostgreSQL
- **Auth:** JWT + bcrypt

## Prerequisites
- Node.js 18+
- PostgreSQL (local install or Docker)

## Setup

### 1. Database
```bash
# Option A: Docker (easiest)
docker run --name soundmusic-pg -e POSTGRES_PASSWORD=password -e POSTGRES_DB=soundmusic -p 5432:5432 -d postgres:16

# Option B: local psql
createdb soundmusic
```

### 2. Environment
```bash
cp .env.example .env
# Edit .env — set DATABASE_URL and JWT_SECRET at minimum
```

### 3. Install dependencies
```bash
npm install
npm install --workspace=client
npm install --workspace=server
```

### 4. Run migrations
```bash
cd server && node scripts/migrate.js
```

### 5. Start dev servers
```bash
# From the root:
npm run dev
# This starts both servers concurrently.
# Client: http://localhost:5173
# Server: http://localhost:3001
```

## Project structure
```
client/         React + Vite frontend
server/         Express + Socket.IO backend
  routes/       REST API endpoints
  socket/       Real-time sync logic
  storage/      File upload adapters (local → S3/Cloudinary in prod)
  models/       (extend here for ORM queries)
shared/         Constants shared between client and server
migrations/     SQL migration files
uploads/        Local file storage (dev only)
```

## Key design decisions

### Synchronized playback
The server stores `startedAt` (timestamp when play was pressed) rather than tracking `currentPosition` every second. This means any client can derive the current position with: `position = startPositionMs + (Date.now() - startedAt)`.

When a listener joins, they receive the current playback state and apply network latency correction: `correctedPosition = positionMs + (Date.now() - serverTime) / 2`.

### Room state
Live room state (members, queue, playback) lives in-memory on the server process. It's fast and zero-latency but resets on server restart. For production multi-server deployment, move this to Redis using the same interface in `server/socket/roomState.js`.

### DAW readiness
- `tracks.waveform_data` (JSONB) is ready for editor use
- `useAudioSync` hook is the single audio control point — the DAW will extend it
- Socket room infrastructure can host collaborative DAW sessions with the same presence/sync model
