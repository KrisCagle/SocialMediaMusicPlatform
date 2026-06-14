// In-memory room state. This lives on the server process, not in the database.
// Why: latency. A DB round-trip on every playback event would add 10-50ms of lag.
// For multi-server deployments this would move to Redis, but for Phase 1 one process is fine.

const rooms = new Map();

function createRoomState(roomId) {
  const state = {
    id: roomId,
    members: new Map(),  // userId -> { userId, username, avatarUrl, socketId }
    playback: {
      trackId: null,
      positionMs: 0,
      isPlaying: false,
      startedAt: null,     // server timestamp when play was pressed
      startPositionMs: 0,  // position at the moment play was pressed
    },
    queue: [],            // array of track objects
    currentTrack: null,   // full track object
  };
  rooms.set(roomId, state);
  return state;
}

function getRoomState(roomId) {
  return rooms.get(roomId) || null;
}

function getOrCreateRoomState(roomId) {
  return rooms.get(roomId) || createRoomState(roomId);
}

function deleteRoomState(roomId) {
  rooms.delete(roomId);
}

// Compute the current playback position accounting for elapsed time since play started.
// This is the core of the sync model: we store WHEN play started rather than updating
// position every second, so we can always derive the correct position on demand.
function getCurrentPositionMs(playback) {
  if (!playback.isPlaying || !playback.startedAt) return playback.positionMs;
  const elapsed = Date.now() - playback.startedAt;
  return playback.startPositionMs + elapsed;
}

module.exports = { getRoomState, getOrCreateRoomState, deleteRoomState, getCurrentPositionMs };
