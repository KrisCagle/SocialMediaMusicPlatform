import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import styles from './LibraryPage.module.css';

export default function LibraryPage() {
  const { user } = useAuth();
  const { loadTrack, play, track: currentTrack, isPlaying, pause } = usePlayer();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get(`/tracks/user/${user.id}`)
      .then(r => setTracks(r.data))
      .finally(() => setLoading(false));
  }, [user]);

  function handleTrackClick(track) {
    if (currentTrack?.id === track.id) {
      isPlaying ? pause() : play();
    } else {
      loadTrack(track);
      play();
    }
  }

  async function handleDelete(trackId) {
    if (!confirm('Delete this track?')) return;
    await api.delete(`/tracks/${trackId}`);
    setTracks(ts => ts.filter(t => t.id !== trackId));
  }

  function formatDuration(s) {
    if (!s) return '—';
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Library</h1>
        <Link to="/library/upload" className={styles.uploadBtn}>+ Upload track</Link>
      </div>

      {loading && <p className={styles.loading}>Loading…</p>}

      {!loading && tracks.length === 0 && (
        <div className={styles.empty}>
          <p>Your library is empty.</p>
          <Link to="/library/upload" className={styles.uploadBtn}>Upload your first track</Link>
        </div>
      )}

      <div className={styles.grid}>
        {tracks.map(track => {
          const isActive = currentTrack?.id === track.id;
          return (
            <div key={track.id} className={`${styles.card} ${isActive ? styles.active : ''}`}>
              <div className={styles.art} onClick={() => handleTrackClick(track)}>
                {track.cover_art_url
                  ? <img src={track.cover_art_url} alt="" />
                  : <div className={styles.artPlaceholder} />}
                <div className={styles.playOverlay}>
                  {isActive && isPlaying
                    ? <span className={styles.pauseIcon}>⏸</span>
                    : <span className={styles.playIcon}>▶</span>}
                </div>
              </div>
              <div className={styles.info}>
                <p className={styles.trackTitle}>{track.title}</p>
                <p className={styles.trackMeta}>
                  {track.genre && <span className={styles.genre}>{track.genre}</span>}
                  <span className={styles.duration}>{formatDuration(track.duration_seconds)}</span>
                  <span className={styles.plays}>{track.play_count} plays</span>
                </p>
              </div>
              <div className={styles.actions}>
                <button
                  className={styles.visibilityBtn}
                  title={track.is_public ? 'Public' : 'Private'}
                >{track.is_public ? '🌐' : '🔒'}</button>
                <button onClick={() => handleDelete(track.id)} className={styles.deleteBtn} title="Delete">✕</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
