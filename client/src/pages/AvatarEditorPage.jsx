import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarEditor from '../components/avatar/AvatarEditor.jsx';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import styles from './AvatarEditorPage.module.css';

export default function AvatarEditorPage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(avatarConfig) {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.patch(`/users/${user.id}`, { avatar_config: avatarConfig });
      updateUser(data);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button onClick={() => navigate(-1)} className={styles.backBtn}>← Back</button>
        <h1 className={styles.title}>Customize Avatar</h1>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.editorWrap}>
        <AvatarEditor
          initialConfig={user?.avatar_config || {}}
          onSave={handleSave}
          saving={saving}
        />
      </div>
    </div>
  );
}
