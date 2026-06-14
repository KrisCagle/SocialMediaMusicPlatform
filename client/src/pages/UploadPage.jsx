import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import styles from './UploadPage.module.css';

const GENRES = ['Hip-Hop', 'Electronic', 'R&B', 'Pop', 'Rock', 'Jazz', 'Classical', 'Lo-fi', 'Ambient', 'Other'];

export default function UploadPage() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ title: '', artist_name: '', genre: '', is_public: true });
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    if (!form.title) setForm(prev => ({ ...prev, title: f.name.replace(/\.[^.]+$/, '') }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return setError('Please select an audio file');
    setUploading(true);
    setError('');

    const data = new FormData();
    data.append('track', file);
    Object.entries(form).forEach(([k, v]) => data.append(k, v));

    try {
      await api.post('/tracks', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: e => setProgress(Math.round((e.loaded / e.total) * 100)),
      });
      navigate('/library');
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Upload a track</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Drop zone */}
        <div
          className={`${styles.dropZone} ${file ? styles.hasFile : ''}`}
          onClick={() => fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); }}
          onDrop={e => { e.preventDefault(); setFile(e.dataTransfer.files[0]); }}
        >
          <input ref={fileRef} type="file" accept="audio/*" onChange={handleFile} className={styles.hiddenInput} />
          {file ? (
            <>
              <div className={styles.fileIcon}>♪</div>
              <p className={styles.fileName}>{file.name}</p>
              <p className={styles.fileSize}>{(file.size / 1024 / 1024).toFixed(1)} MB</p>
            </>
          ) : (
            <>
              <div className={styles.uploadIcon}>↑</div>
              <p className={styles.dropLabel}>Drop an audio file or click to browse</p>
              <p className={styles.dropSub}>MP3, WAV, FLAC, OGG — up to 50MB</p>
            </>
          )}
        </div>

        <label className={styles.label}>
          Title *
          <input
            required value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className={styles.input} placeholder="Track title"
          />
        </label>

        <label className={styles.label}>
          Artist name
          <input
            value={form.artist_name}
            onChange={e => setForm(f => ({ ...f, artist_name: e.target.value }))}
            className={styles.input} placeholder="Defaults to your username"
          />
        </label>

        <label className={styles.label}>
          Genre
          <select
            value={form.genre}
            onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}
            className={styles.input}
          >
            <option value="">Select a genre</option>
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox" checked={form.is_public}
            onChange={e => setForm(f => ({ ...f, is_public: e.target.checked }))}
          />
          Make this track public
        </label>

        {uploading && (
          <div className={styles.progressWrap}>
            <div className={styles.progressBar} style={{ width: `${progress}%` }} />
            <span className={styles.progressLabel}>{progress}%</span>
          </div>
        )}

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.btn} disabled={uploading || !file}>
          {uploading ? `Uploading… ${progress}%` : 'Upload track'}
        </button>
      </form>
    </div>
  );
}
