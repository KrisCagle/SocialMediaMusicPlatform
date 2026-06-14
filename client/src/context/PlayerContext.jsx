import { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';

const PlayerContext = createContext(null);
let audioCtx = null;

// The PlayerContext owns the single <audio> element for the entire app.
// Every component that needs to play audio goes through here — this prevents
// two places fighting over audio control, and makes the DAW extension point clean.
export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());
  const analyserRef = useRef(null);
  const [state, setState] = useState({
    track: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
  });

  // Wire up Web Audio API AnalyserNode for the waveform visualizer
  useEffect(() => {
    const audio = audioRef.current;
    if (analyserRef.current) return;

    // Create AudioContext lazily — browsers block it until a user gesture.
    // We create it here but it may start suspended; we resume it in play().
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaElementSource(audio);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    analyserRef.current = analyser;

    const update = () => setState(s => ({ ...s, currentTime: audio.currentTime, duration: audio.duration || 0 }));
    audio.addEventListener('timeupdate', update);
    audio.addEventListener('ended', () => setState(s => ({ ...s, isPlaying: false })));

    return () => {
      audio.removeEventListener('timeupdate', update);
    };
  }, []);

  const loadTrack = useCallback((track) => {
    const audio = audioRef.current;
    audio.src = track.file_url;
    audio.load();
    setState(s => ({ ...s, track, isPlaying: false, currentTime: 0 }));
  }, []);

  const play = useCallback(() => {
    // Resume the AudioContext if the browser suspended it before a user gesture
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    audioRef.current.play().then(() => setState(s => ({ ...s, isPlaying: true }))).catch(() => {});
  }, []);

  const pause = useCallback(() => {
    audioRef.current.pause();
    setState(s => ({ ...s, isPlaying: false }));
  }, []);

  const seek = useCallback((ms) => {
    audioRef.current.currentTime = ms / 1000;
  }, []);

  const setVolume = useCallback((vol) => {
    audioRef.current.volume = vol;
    setState(s => ({ ...s, volume: vol, isMuted: vol === 0 }));
  }, []);

  // Used by the sync hook to force the audio element to a specific position + state
  const syncTo = useCallback(({ positionMs, isPlaying, src }) => {
    const audio = audioRef.current;
    if (src && audio.src !== src) {
      audio.src = src;
      audio.load();
    }
    audio.currentTime = positionMs / 1000;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
    setState(s => ({ ...s, isPlaying, currentTime: positionMs / 1000 }));
  }, []);

  return (
    <PlayerContext.Provider value={{ ...state, audioRef, analyserRef, loadTrack, play, pause, seek, setVolume, syncTo }}>
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
};
