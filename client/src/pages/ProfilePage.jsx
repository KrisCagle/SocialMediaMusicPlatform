import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AvatarRenderer from '../components/avatar/AvatarRenderer.jsx';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const profileId = id || user?.id;
  const isOwn = profileId === user?.id;

  const [profile, setProfile] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [followed, setFollowed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profileId) return;
    Promise.all([
      api.get(`/users/${profileId}`),
      api.get(`/tracks/user/${profileId}`),
    ]).then(([u, t]) => {
      setProfile(u.data);
      setTracks(t.data);
    }).catch(() => {});
  }, [profileId]);

  function startEdit() {
    setEditForm({ username: profile.username, bio: profile.bio || '' });
    setEditing(true);
  }

  async function saveEdit() {
    setSaving(true);
    try {
      const { data } = await api.patch(`/users/${user.id}`, editForm);
      setProfile(p => ({ ...p, ...data }));
      updateUser(data);
      setEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function toggleFollow() {
    if (followed) {
      await api.delete(`/users/${profileId}/follow`);
      setFollowed(false);
      setProfile(p => ({ ...p, follower_count: p.follower_count - 1 }));
    } else {
      await api.post(`/users/${profileId}/follow`);
      setFollowed(true);
      setProfile(p => ({ ...p, follower_count: p.follower_count + 1 }));
    }
  }

  if (!profile) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.avatar}>
          <AvatarRenderer config={profile.avatar_config || {}} size={120} animation="idle" />
        </div>

        <div className={styles.heroInfo}>
          {editing ? (
            <div className={styles.editFields}>
              <input
                value={editForm.username}
                onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))}
                className={styles.editInput} placeholder="Username"
              />
              <textarea
                value={editForm.bio}
                onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                className={styles.editTextarea}
                placeholder="Tell people about yourself…"
                rows={3}
              />
              <div className={styles.editActions}>
                <button onClick={saveEdit} className={styles.saveBtn} disabled={saving}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button onClick={() => setEditing(false)} className={styles.cancelBtn}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <h1 className={styles.username}>{profile.username}</h1>
              {profile.bio && <p className={styles.bio}>{profile.bio}</p>}
              <div className={styles.stats}>
                <span><strong>{profile.follower_count}</strong> followers</span>
                <span><strong>{profile.following_count}</strong> following</span>
                <span><strong>{tracks.length}</strong> tracks</span>
              </div>
            </>
          )}
        </div>

        <div className={styles.profileActions}>
          {isOwn ? (
            <>
              <button onClick={startEdit} className={styles.editBtn}>Edit profile</button>
              <Link to="/avatar/edit" className={styles.avatarBtn}>Edit avatar</Link>
              <button onClick={() => { logout(); navigate('/login'); }} className={styles.logoutBtn}>Sign out</button>
            </>
          ) : (
            <button onClick={toggleFollow} className={`${styles.followBtn} ${followed ? styles.following : ''}`}>
              {followed ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      <div className={styles.trackSection}>
        <h2 className={styles.sectionTitle}>Tracks</h2>
        {tracks.length === 0 && <p className={styles.empty}>No tracks yet.</p>}
        <div className={styles.trackList}>
          {tracks.map(t => (
            <div key={t.id} className={styles.trackRow}>
              <div className={styles.trackArt}>
                {t.cover_art_url ? <img src={t.cover_art_url} alt="" /> : <div className={styles.artPlaceholder} />}
              </div>
              <div>
                <p className={styles.trackTitle}>{t.title}</p>
                <p className={styles.trackMeta}>{t.genre || '—'} · {t.play_count} plays</p>
              </div>
              {!t.is_public && <span className={styles.privateBadge}>Private</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
