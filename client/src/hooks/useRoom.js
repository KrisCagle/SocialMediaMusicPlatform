import { useEffect, useState, useCallback, useRef } from 'react';
import { SOCKET_EVENTS } from '../../../shared/constants.js';
import { useAudioSync } from './useAudioSync';

export function useRoom(socket, roomId, initialTracks = [], currentUserId = null) {
  const [members, setMembers] = useState([]);
  const [queue, setQueue] = useState([]);
  const [chat, setChat] = useState([]);
  const [playbackState, setPlaybackState] = useState(null);
  // { [userId]: { text, expiresAt } } — drives chat bubbles above avatars
  const [bubbles, setBubbles] = useState({});
  const [reactions, setReactions] = useState({});
  const { cacheTrackUrl } = useAudioSync(socket, roomId);

  // Spread members out evenly when they first join before anyone has moved
  const memberCountRef = useRef(0);

  useEffect(() => {
    initialTracks.forEach(t => cacheTrackUrl(t.id, t.file_url));
  }, [initialTracks, cacheTrackUrl]);

  useEffect(() => {
    if (!socket || !roomId) return;

    socket.emit(SOCKET_EVENTS.ROOM_JOIN, { roomId });

    socket.on(SOCKET_EVENTS.ROOM_USER_JOINED, ({ userId, username, avatar_config, x_percent, y_percent }) => {
      setMembers(prev => {
        if (prev.find(m => m.userId === userId)) return prev;
        const next = [...prev, {
          userId, username,
          avatar_config: avatar_config || {},
          x_percent: x_percent ?? 50,
          y_percent: y_percent ?? 75,
        }];
        return redistributePositions(next);
      });
    });

    socket.on(SOCKET_EVENTS.ROOM_USER_LEFT, ({ userId }) => {
      setMembers(prev => redistributePositions(prev.filter(m => m.userId !== userId)));
    });

    socket.on(SOCKET_EVENTS.ROOM_CURRENT_STATE, ({ members: incoming }) => {
      setMembers((incoming || []).map((m, i, arr) => ({
        ...m,
        x_percent: m.x_percent ?? getDefaultX(i, arr.length),
        y_percent: m.y_percent ?? getDefaultY(i, arr.length),
      })));
    });

    socket.on(SOCKET_EVENTS.PLAYBACK_STATE, (event) => {
      setQueue(event.queue || []);
      setPlaybackState({ trackId: event.trackId, positionMs: event.positionMs, isPlaying: event.isPlaying });
      (event.queue || []).forEach(t => cacheTrackUrl(t.id, t.file_url));
    });

    socket.on(SOCKET_EVENTS.PLAYBACK_SYNC, (event) => {
      setPlaybackState({ trackId: event.trackId, positionMs: event.positionMs, isPlaying: event.isPlaying });
    });

    socket.on(SOCKET_EVENTS.ROOM_QUEUE_UPDATED, ({ queue }) => {
      setQueue(queue);
      queue.forEach(t => cacheTrackUrl(t.id, t.file_url));
    });

    socket.on(SOCKET_EVENTS.CHAT_NEW_MESSAGE, (msg) => {
      setChat(prev => {
        // Deduplicate: skip if we already added this message optimistically
        const last = prev[prev.length - 1];
        if (last && last.userId === msg.userId && last.text === msg.text && Math.abs(last.timestamp - msg.timestamp) < 2000) {
          return prev;
        }
        return [...prev.slice(-199), msg];
      });
      setBubbles(prev => ({ ...prev, [msg.userId]: { text: msg.text, expiresAt: Date.now() + 4000 } }));
    });

    socket.on(SOCKET_EVENTS.AVATAR_MOVE, ({ userId, x_percent, y_percent }) => {
      setMembers(prev => prev.map(m =>
        m.userId === userId
          ? { ...m, x_percent, ...(y_percent !== undefined && { y_percent }) }
          : m
      ));
    });

    socket.on(SOCKET_EVENTS.AVATAR_REACTION, ({ userId, reaction }) => {
      const now = Date.now();
      const id  = now + Math.random();
      setReactions(prev => {
        // Prune already-expired reactions for this user before appending
        const live = (prev[userId] || []).filter(r => r.expiresAt > now);
        return { ...prev, [userId]: [...live, { emoji: reaction, id, expiresAt: now + 2200 }] };
      });
    });

    return () => {
      socket.emit(SOCKET_EVENTS.ROOM_LEAVE, { roomId });
      socket.off(SOCKET_EVENTS.ROOM_USER_JOINED);
      socket.off(SOCKET_EVENTS.ROOM_USER_LEFT);
      socket.off(SOCKET_EVENTS.ROOM_CURRENT_STATE);
      socket.off(SOCKET_EVENTS.PLAYBACK_STATE);
      socket.off(SOCKET_EVENTS.PLAYBACK_SYNC);
      socket.off(SOCKET_EVENTS.ROOM_QUEUE_UPDATED);
      socket.off(SOCKET_EVENTS.CHAT_NEW_MESSAGE);
      socket.off(SOCKET_EVENTS.AVATAR_MOVE);
      socket.off(SOCKET_EVENTS.AVATAR_REACTION);
    };
  }, [socket, roomId, cacheTrackUrl]);

  const sendChat = useCallback((text, userId, username) => {
    if (!text?.trim()) return;
    // Optimistic: add to local chat immediately so the sender sees their own message
    const msg = { userId, username, text: text.trim(), timestamp: Date.now() };
    setChat(prev => [...prev.slice(-199), msg]);
    setBubbles(prev => ({ ...prev, [userId]: { text: msg.text, expiresAt: Date.now() + 4000 } }));
    socket?.emit(SOCKET_EVENTS.CHAT_MESSAGE, { roomId, text });
  }, [socket, roomId]);

  const updateQueue = useCallback((newQueue) => {
    newQueue.forEach(t => cacheTrackUrl(t.id, t.file_url));
    socket?.emit('queue:update', { roomId, queue: newQueue });
  }, [socket, roomId, cacheTrackUrl]);

  const sendMove = useCallback((x_percent, y_percent) => {
    socket?.emit(SOCKET_EVENTS.AVATAR_MOVE, { roomId, x_percent, y_percent });
  }, [socket, roomId]);

  const sendReaction = useCallback((reaction) => {
    socket?.emit(SOCKET_EVENTS.AVATAR_REACTION, { roomId, reaction });
    // Optimistic: show locally immediately (server only broadcasts to others)
    if (currentUserId) {
      const now = Date.now();
      const id = now + Math.random();
      setReactions(prev => {
        const live = (prev[currentUserId] || []).filter(r => r.expiresAt > now);
        return { ...prev, [currentUserId]: [...live, { emoji: reaction, id, expiresAt: now + 2200 }] };
      });
    }
  }, [socket, roomId, currentUserId]);

  return { members, queue, chat, bubbles, reactions, playbackState, sendChat, updateQueue, sendMove, sendReaction };
}

// Spread members evenly across 15%–85% of the floor
function getDefaultX(index, total) {
  if (total <= 1) return 50;
  const margin = 0.15;
  return (margin + (index / (total - 1)) * (1 - margin * 2)) * 100;
}

function getDefaultY(_index, _total) {
  return 75; // front area of the room
}

function redistributePositions(members) {
  // Only fill in defaults for members who haven't moved yet; preserve walked positions
  return members.map((m, i) => ({
    ...m,
    x_percent: m.x_percent ?? getDefaultX(i, members.length),
    y_percent: m.y_percent ?? getDefaultY(i, members.length),
  }));
}
