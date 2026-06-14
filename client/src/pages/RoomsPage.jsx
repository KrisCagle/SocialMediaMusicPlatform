import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import styles from './RoomsPage.module.css';

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/rooms')
      .then(r => setRooms(r.data))
      .finally(() => setLoading(false));

    // Refresh every 10s so listener counts stay current
    const id = setInterval(() => api.get('/rooms').then(r => setRooms(r.data)).catch(() => {}), 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Live Rooms</h1>
        <Link to="/rooms/new" className={styles.createBtn}>+ New room</Link>
      </div>

      {loading && <p className={styles.loading}>Finding rooms…</p>}

      {!loading && rooms.length === 0 && (
        <div className={styles.empty}>
          <p>No rooms open right now.</p>
          <Link to="/rooms/new" className={styles.createBtn}>Be the first to open one</Link>
        </div>
      )}

      <div className={styles.grid}>
        {rooms.map(room => (
          <div key={room.id} className={`${styles.card} ${room.theme}`} onClick={() => navigate(`/rooms/${room.id}`)}>
            <div className={styles.cardHeader}>
              <div className={styles.cardMeta}>
                {room.is_active && <span className={styles.liveChip}>LIVE</span>}
                <span className={styles.listenerCount}>{room.listener_count} listening</span>
              </div>
            </div>
            <h2 className={styles.roomName}>{room.name}</h2>
            <p className={styles.host}>hosted by {room.host_username}</p>
            {room.current_track && (
              <p className={styles.nowPlaying}>♪ {room.current_track.title}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
