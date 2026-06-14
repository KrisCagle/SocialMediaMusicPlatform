import { useEffect, useRef } from 'react';
import { SOCKET_EVENTS } from '../../../shared/constants.js';
import { usePlayer } from '../context/PlayerContext';

// Tolerance in milliseconds before we force a seek.
// Small drift (< 500ms) is invisible to listeners — don't seek for it.
// Large drift means something went wrong and we hard-correct.
const SYNC_TOLERANCE_MS = 500;

export function useAudioSync(socket, roomId) {
  const { syncTo, audioRef } = usePlayer();
  const trackUrlCache = useRef({});

  // Register a track URL so the sync hook can load audio by trackId
  function cacheTrackUrl(trackId, url) {
    trackUrlCache.current[trackId] = url;
  }

  useEffect(() => {
    if (!socket || !roomId) return;

    function applySync(event) {
      const { trackId, positionMs, isPlaying, serverTime } = event;
      if (!trackId) return;

      // Correct for network latency: half of the round-trip time has elapsed
      // since the server sent this event. Add that to positionMs so we land
      // at the same position the host is at right now, not 50ms ago.
      const networkLatency = (Date.now() - serverTime) / 2;
      const correctedPositionMs = positionMs + networkLatency;

      const audio = audioRef.current;
      const currentMs = audio.currentTime * 1000;
      const drift = Math.abs(currentMs - correctedPositionMs);

      const trackUrl = trackUrlCache.current[trackId];

      // If the track changed, or drift is large enough to matter, hard-sync
      const needsSeek = drift > SYNC_TOLERANCE_MS || audio.src !== trackUrl;

      syncTo({
        positionMs: needsSeek ? correctedPositionMs : currentMs,
        isPlaying,
        src: trackUrl,
      });
    }

    // Initial state when joining a room
    function applyState(event) {
      const { trackId, positionMs, isPlaying } = event;
      if (!trackId) return;
      const trackUrl = trackUrlCache.current[trackId];
      syncTo({ positionMs, isPlaying, src: trackUrl });
    }

    socket.on(SOCKET_EVENTS.PLAYBACK_SYNC, applySync);
    socket.on(SOCKET_EVENTS.PLAYBACK_STATE, applyState);

    return () => {
      socket.off(SOCKET_EVENTS.PLAYBACK_SYNC, applySync);
      socket.off(SOCKET_EVENTS.PLAYBACK_STATE, applyState);
    };
  }, [socket, roomId, syncTo, audioRef]);

  return { cacheTrackUrl };
}
