import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ROOM_THEMES } from '../../../shared/constants.js';
import styles from './CreateRoomPage.module.css';

const THEMES = [
  { value: ROOM_THEMES.STUDIO, label: 'Studio', desc: 'Dark and focused' },
  { value: ROOM_THEMES.NEON,   label: 'Neon',   desc: 'Purple & electric' },
  { value: ROOM_THEMES.CRATE,  label: 'Crate',  desc: 'Warm vinyl vibes' },
  { value: ROOM_THEMES.CLOUD,  label: 'Cloud',  desc: 'Dreamy blue-grey' },
];

export default function CreateRoomPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', theme: ROOM_THEMES.STUDIO, max_capacity: 20, is_public: true });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/rooms', form);
      navigate(`/rooms/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create room');
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Open a room</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>
          Room name
          <input
            required maxLength={100} autoFocus
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className={styles.input}
            placeholder="Late Night Session"
          />
        </label>

        <div className={styles.label}>
          Theme
          <div className={styles.themeGrid}>
            {THEMES.map(t => (
              <button
                key={t.value} type="button"
                onClick={() => setForm(f => ({ ...f, theme: t.value }))}
                className={`${styles.themeBtn} ${t.value} ${form.theme === t.value ? styles.selected : ''}`}
              >
                <span className={styles.themeLabel}>{t.label}</span>
                <span className={styles.themeDesc}>{t.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <label className={styles.label}>
          Max listeners
          <input
            type="number" min={2} max={100}
            value={form.max_capacity}
            onChange={e => setForm(f => ({ ...f, max_capacity: parseInt(e.target.value) }))}
            className={styles.input}
          />
        </label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={form.is_public}
            onChange={e => setForm(f => ({ ...f, is_public: e.target.checked }))}
          />
          Public room (appears in room browser)
        </label>

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.btn} disabled={loading}>
          {loading ? 'Opening…' : 'Open room'}
        </button>
      </form>
    </div>
  );
}
