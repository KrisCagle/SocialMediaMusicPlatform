import { useEffect, useState } from 'react';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import styles from './ExplorePage.module.css';

const GENRES = ['', 'Hip-Hop', 'Electronic', 'R&B', 'Pop', 'Rock', 'Jazz', 'Lo-fi', 'Ambient'];

export default function ExplorePage() {
  const [tracks, setTracks] = useState([]);
  const [genre, setGenre] = useState('');
  const [loading, setLoading] = useState(true);
  const { loadTrack, play, pause, track: currentTrack, isPlaying } = usePlayer();

  useEffect(() => {
    setLoading(true);
    api.get(`/tracks/explore?limit=40${genre ? `&genre=${genre}` : ''}`)
      .then(r => setTracks(r.data))
      .finally(() => setLoading(false));
  }, [genre]);

  function handlePlay(track) {
    if (currentTrack?.id === track.id) {
      isPlaying ? pause() : play();
    } else {
      loadTrack(track);
      play();
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Explore</h1>

      <div className={styles.filters}>
        {GENRES.map(g => (
          <button
            key={g || 'all'}
            onClick={() => setGenre(g)}
            className={`${styles.filterBtn} ${genre === g ? styles.active : ''}`}
          >
            {g || 'All'}
          </button>
        ))}
      </div>

      {loading && <p className={styles.loading}>Loading…</p>}

      <div className={styles.grid}>
        {tracks.map(track => {
          const active = currentTrack?.id === track.id;
          return (
            <div key={track.id} className={`${styles.card} ${active ? styles.active : ''}`}>
              <div className={styles.art} onClick={() => handlePlay(track)}>
                {track.cover_art_url
                  ? <img src={track.cover_art_url} alt="" />
                  : <div className={styles.artPlaceholder} />}
                <div className={styles.overlay}>
                  {active && isPlaying ? '⏸' : '▶'}
                </div>
              </div>
              <div className={styles.info}>
                <p className={styles.trackTitle}>{track.title}</p>
                <p className={styles.trackArtist}>{track.username}</p>
                {track.genre && <span className={styles.genre}>{track.genre}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {!loading && tracks.length === 0 && (
        <p className={styles.empty}>No tracks found{genre ? ` for ${genre}` : ''}.</p>
      )}
    </div>
  );
}
