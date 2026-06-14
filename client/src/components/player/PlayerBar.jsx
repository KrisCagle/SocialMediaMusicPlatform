import { useEffect, useRef, useCallback } from 'react';
import { usePlayer } from '../../context/PlayerContext';
import styles from './PlayerBar.module.css';

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// The waveform visualizer — the signature element of the app.
// Uses Web Audio API AnalyserNode to read frequency data and draw bars in real time.
function WaveformVisualizer({ analyserRef, isPlaying }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef?.current;
    const BAR_COUNT = 32;

    function draw() {
      rafRef.current = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const data = new Uint8Array(BAR_COUNT);
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(data);
      } else {
        // Idle animation — gentle breathing bars
        const t = Date.now() / 1000;
        for (let i = 0; i < BAR_COUNT; i++) {
          data[i] = 30 + Math.sin(t * 2 + i * 0.5) * 20;
        }
      }

      const barW = canvas.width / BAR_COUNT;
      for (let i = 0; i < BAR_COUNT; i++) {
        const normalized = data[i] / 255;
        const h = Math.max(3, normalized * canvas.height);
        const x = i * barW + barW * 0.1;
        const opacity = 0.3 + normalized * 0.7;
        ctx.fillStyle = `rgba(200, 255, 0, ${opacity})`;
        ctx.beginPath();
        ctx.roundRect(x, (canvas.height - h) / 2, barW * 0.8, h, 2);
        ctx.fill();
      }
    }

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [analyserRef, isPlaying]);

  return <canvas ref={canvasRef} className={styles.waveform} width={200} height={40} />;
}

export default function PlayerBar() {
  const { track, isPlaying, currentTime, duration, volume, analyserRef, play, pause, seek, setVolume } = usePlayer();

  const onSeek = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    seek(pct * duration * 1000);
  }, [seek, duration]);

  return (
    <div className={styles.bar}>
      {/* Track info */}
      <div className={styles.info}>
        {track?.cover_art_url
          ? <img src={track.cover_art_url} alt="" className={styles.cover} />
          : <div className={styles.coverPlaceholder} />
        }
        <div>
          <p className={styles.title}>{track?.title || 'Nothing playing'}</p>
          <p className={styles.artist}>{track?.artist_name || '—'}</p>
        </div>
      </div>

      {/* Center: controls + progress */}
      <div className={styles.center}>
        <div className={styles.controls}>
          <button onClick={isPlaying ? pause : play} className={styles.playBtn} disabled={!track}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>
        <div className={styles.progress}>
          <span className={styles.time}>{formatTime(currentTime)}</span>
          <div className={styles.progressTrack} onClick={onSeek}>
            <div
              className={styles.progressFill}
              style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
            />
          </div>
          <span className={styles.time}>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: waveform + volume */}
      <div className={styles.right}>
        <WaveformVisualizer analyserRef={analyserRef} isPlaying={isPlaying} />
        <input
          type="range" min={0} max={1} step={0.01}
          value={volume}
          onChange={e => setVolume(parseFloat(e.target.value))}
          className={styles.volume}
        />
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}
