const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { SOCKET_EVENTS } = require('../constants');
const { getOrCreateRoomState, getRoomState, deleteRoomState, getCurrentPositionMs } = require('./roomState');

function verifySocketToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

function registerSocketHandlers(io) {
  // Authenticate every socket connection before any events are processed.
  // This runs once per connection; the user object is attached to the socket.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    const user = verifySocketToken(token);
    if (!user) return next(new Error('UNAUTHORIZED'));
    socket.user = user;
    next();
  });

  io.on('connection', (socket) => {
    console.log(`[socket] connected: ${socket.user.username} (${socket.id})`);

    // ─── Join Room ────────────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.ROOM_JOIN, async ({ roomId }) => {
      try {
        // Verify room exists in DB
        const { rows } = await db.query('SELECT * FROM rooms WHERE id = $1', [roomId]);
        if (!rows[0]) {
          return socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Room not found', code: 'ROOM_NOT_FOUND' });
        }
        const room = rows[0];

        const state = getOrCreateRoomState(roomId);

        // Enforce capacity
        if (state.members.size >= room.max_capacity) {
          return socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Room is full', code: 'ROOM_FULL' });
        }

        socket.join(roomId);
        socket.currentRoomId = roomId;

        // Fetch avatar_config so other users can render this member's avatar
        const { rows: userRows } = await db.query(
          'SELECT avatar_config FROM users WHERE id = $1', [socket.user.id]
        );
        const avatar_config = userRows[0]?.avatar_config || {};

        state.members.set(socket.user.id, {
          userId: socket.user.id,
          username: socket.user.username,
          socketId: socket.id,
          avatar_config,
          x_percent: 50,
          y_percent: 75,
        });

        // Record visit in DB (non-blocking)
        db.query(
          'INSERT INTO room_members (room_id, user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
          [roomId, socket.user.id]
        );

        // Send the joiner the full current room state (members + positions) before broadcasting join
        socket.emit(SOCKET_EVENTS.ROOM_CURRENT_STATE, {
          members: Array.from(state.members.values()),
        });

        // Tell ALL users in the room (including the joiner) that this user has arrived
        io.to(roomId).emit(SOCKET_EVENTS.ROOM_USER_JOINED, {
          userId: socket.user.id,
          username: socket.user.username,
          avatar_config,
          x_percent: 50,
          y_percent: 75,
          listenerCount: state.members.size,
        });

        // Send the new joiner the current playback state so they snap to the right position
        const positionMs = getCurrentPositionMs(state.playback);
        socket.emit(SOCKET_EVENTS.PLAYBACK_STATE, {
          trackId: state.playback.trackId,
          positionMs,
          isPlaying: state.playback.isPlaying,
          queue: state.queue,
        });
      } catch (err) {
        console.error('[socket] room:join error', err);
      }
    });

    // ─── Leave Room ───────────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.ROOM_LEAVE, () => leaveCurrentRoom(socket, io));

    // ─── Playback: Play ───────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.PLAYBACK_PLAY, ({ roomId, trackId, positionMs }) => {
      const state = getRoomState(roomId);
      if (!state || !isHost(socket, roomId, state)) return;

      state.playback = {
        trackId,
        positionMs,
        isPlaying: true,
        startedAt: Date.now(),
        startPositionMs: positionMs,
      };

      // Broadcast includes server timestamp so clients can correct for network latency
      io.to(roomId).emit(SOCKET_EVENTS.PLAYBACK_SYNC, {
        trackId,
        positionMs,
        isPlaying: true,
        serverTime: Date.now(),
      });
    });

    // ─── Playback: Pause ─────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.PLAYBACK_PAUSE, ({ roomId, positionMs }) => {
      const state = getRoomState(roomId);
      if (!state || !isHost(socket, roomId, state)) return;

      state.playback.isPlaying = false;
      state.playback.positionMs = positionMs;
      state.playback.startedAt = null;

      io.to(roomId).emit(SOCKET_EVENTS.PLAYBACK_SYNC, {
        trackId: state.playback.trackId,
        positionMs,
        isPlaying: false,
        serverTime: Date.now(),
      });
    });

    // ─── Playback: Seek ──────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.PLAYBACK_SEEK, ({ roomId, positionMs }) => {
      const state = getRoomState(roomId);
      if (!state || !isHost(socket, roomId, state)) return;

      state.playback.positionMs = positionMs;
      state.playback.startPositionMs = positionMs;
      if (state.playback.isPlaying) state.playback.startedAt = Date.now();

      io.to(roomId).emit(SOCKET_EVENTS.PLAYBACK_SYNC, {
        trackId: state.playback.trackId,
        positionMs,
        isPlaying: state.playback.isPlaying,
        serverTime: Date.now(),
      });
    });

    // ─── Playback: Next ──────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.PLAYBACK_NEXT, async ({ roomId, trackId }) => {
      const state = getRoomState(roomId);
      if (!state || !isHost(socket, roomId, state)) return;

      // Remove the now-playing track from the queue
      const idx = state.queue.findIndex(t => t.id === state.playback.trackId);
      if (idx !== -1) state.queue.splice(idx, 1);

      const nextTrack = trackId ? state.queue.find(t => t.id === trackId) : state.queue[0];

      if (nextTrack) {
        state.currentTrack = nextTrack;
        state.playback = {
          trackId: nextTrack.id,
          positionMs: 0,
          isPlaying: true,
          startedAt: Date.now(),
          startPositionMs: 0,
        };
        io.to(roomId).emit(SOCKET_EVENTS.PLAYBACK_SYNC, {
          trackId: nextTrack.id,
          positionMs: 0,
          isPlaying: true,
          serverTime: Date.now(),
        });
      } else {
        // Queue empty
        state.playback.isPlaying = false;
        state.playback.trackId = null;
        io.to(roomId).emit(SOCKET_EVENTS.PLAYBACK_SYNC, { trackId: null, positionMs: 0, isPlaying: false, serverTime: Date.now() });
      }

      io.to(roomId).emit(SOCKET_EVENTS.ROOM_QUEUE_UPDATED, { queue: state.queue });
    });

    // ─── Queue Update (host adds/removes/reorders tracks) ─────────────────────
    socket.on('queue:update', ({ roomId, queue }) => {
      const state = getRoomState(roomId);
      if (!state || !isHost(socket, roomId, state)) return;
      state.queue = queue;
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_QUEUE_UPDATED, { queue });
    });

    // ─── Chat ─────────────────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, ({ roomId, text }) => {
      if (!text?.trim() || text.length > 500) return;
      io.to(roomId).emit(SOCKET_EVENTS.CHAT_NEW_MESSAGE, {
        userId: socket.user.id,
        username: socket.user.username,
        text: text.trim(),
        timestamp: Date.now(),
      });
    });

    // ─── Avatar dance change ──────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.AVATAR_DANCE_CHANGE, ({ roomId, animation }) => {
      const state = getRoomState(roomId);
      if (!state) return;
      const member = state.members.get(socket.user.id);
      if (member) member.animation = animation;
      io.to(roomId).emit(SOCKET_EVENTS.AVATAR_DANCE_CHANGE, { userId: socket.user.id, animation });
    });

    // ─── Avatar move (click-to-walk) ─────────────────────────────────────────
    socket.on(SOCKET_EVENTS.AVATAR_MOVE, ({ roomId, x_percent, y_percent }) => {
      const state = getRoomState(roomId);
      if (!state) return;
      const member = state.members.get(socket.user.id);
      if (member) {
        member.x_percent = x_percent;
        if (y_percent !== undefined) member.y_percent = y_percent;
      }
      socket.to(roomId).emit(SOCKET_EVENTS.AVATAR_MOVE, {
        userId: socket.user.id,
        x_percent,
        y_percent: y_percent ?? member?.y_percent ?? 75,
      });
    });

    // ─── Avatar reaction ─────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.AVATAR_REACTION, ({ roomId, reaction }) => {
      const state = getRoomState(roomId);
      if (!state) return;
      socket.to(roomId).emit(SOCKET_EVENTS.AVATAR_REACTION, {
        userId: socket.user.id,
        reaction,
        timestamp: Date.now(),
      });
    });

    // ─── Room layout broadcast (host saves furniture) ─────────────────────────
    socket.on(SOCKET_EVENTS.ROOM_LAYOUT_UPDATED, async ({ roomId, furniture }) => {
      const state = getRoomState(roomId);
      if (!state || !await isHost(socket, roomId, state)) return;
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_LAYOUT_UPDATED, { furniture });
    });

    // ─── Disconnect ───────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`[socket] disconnected: ${socket.user.username}`);
      leaveCurrentRoom(socket, io);
    });
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function leaveCurrentRoom(socket, io) {
  const roomId = socket.currentRoomId;
  if (!roomId) return;

  const state = getRoomState(roomId);
  if (state) {
    state.members.delete(socket.user.id);

    if (state.members.size === 0) {
      // Last person left — clean up
      deleteRoomState(roomId);
    } else {
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_USER_LEFT, {
        userId: socket.user.id,
        listenerCount: state.members.size,
      });
    }
  }

  socket.leave(roomId);
  socket.currentRoomId = null;
}

async function isHost(socket, roomId, state) {
  // Check if this socket's user is the room host by querying DB
  // We cache this loosely — a real app would store host_user_id in room state too
  if (!state._hostId) {
    const { rows } = await db.query('SELECT host_user_id FROM rooms WHERE id = $1', [roomId]);
    state._hostId = rows[0]?.host_user_id;
  }
  return state._hostId === socket.user.id;
}

module.exports = registerSocketHandlers;
