import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import styles from './HomePage.module.css';

export default function HomePage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [tracks, setTracks] = useState([]);

  useEffect(() => {
    api.get('/rooms').then(r => setRooms(r.data.slice(0, 4))).catch(() => {});
    api.get('/tracks/explore?limit=6').then(r => setTracks(r.data)).catch(() => {});
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.heroTitle}>
          Good evening, <span className={styles.accent}>{user?.username}</span>
        </h1>
        <p className={styles.heroSub}>What are you listening to tonight?</p>
        <div className={styles.heroCta}>
          <Link to="/rooms/new" className={styles.btnPrimary}>Open a room</Link>
          <Link to="/library/upload" className={styles.btnSecondary}>Upload a track</Link>
        </div>
      </header>

      {rooms.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Live rooms</h2>
            <Link to="/rooms" className={styles.seeAll}>See all</Link>
          </div>
          <div className={styles.roomGrid}>
            {rooms.map(room => (
              <Link to={`/rooms/${room.id}`} key={room.id} className={styles.roomCard}>
                <div className={`${styles.roomThumb} ${room.theme}`}>
                  {room.is_active && <span className={styles.liveDot} />}
                </div>
                <p className={styles.roomName}>{room.name}</p>
                <p className={styles.roomMeta}>
                  {room.listener_count} listening · hosted by {room.host_username}
                </p>
                {room.current_track && (
                  <p className={styles.nowPlaying}>♪ {room.current_track.title}</p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {tracks.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Fresh uploads</h2>
            <Link to="/explore" className={styles.seeAll}>Explore</Link>
          </div>
          <div className={styles.trackList}>
            {tracks.map((track, i) => (
              <div key={track.id} className={styles.trackRow}>
                <span className={styles.trackNum}>{i + 1}</span>
                <div className={styles.trackCover}>
                  {track.cover_art_url
                    ? <img src={track.cover_art_url} alt="" />
                    : <div className={styles.trackCoverPlaceholder} />}
                </div>
                <div className={styles.trackInfo}>
                  <p className={styles.trackTitle}>{track.title}</p>
                  <p className={styles.trackArtist}>{track.username}</p>
                </div>
                <p className={styles.trackPlays}>{track.play_count} plays</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {rooms.length === 0 && tracks.length === 0 && (
        <div className={styles.empty}>
          <p>No activity yet — be the first to open a room or upload a track.</p>
          <Link to="/library/upload" className={styles.btnPrimary}>Upload your first track</Link>
        </div>
      )}
    </div>
  );
}
