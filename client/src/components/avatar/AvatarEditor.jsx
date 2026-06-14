import { useState } from 'react';
import AvatarRenderer from './AvatarRenderer.jsx';
import { PARTS_REGISTRY, SKIN_TONES, HAIR_COLORS, DEFAULT_AVATAR_CONFIG } from './avatarParts.jsx';
import styles from './AvatarEditor.module.css';

const CATEGORIES = [
  { key: 'hair_back',       label: 'Hair' },
  { key: 'hair_front',      label: 'Bangs' },
  { key: 'eyes',            label: 'Eyes' },
  { key: 'eyebrows',        label: 'Brows' },
  { key: 'mouth',           label: 'Mouth' },
  { key: 'body_outfit',     label: 'Top' },
  { key: 'legs',            label: 'Bottom' },
  { key: 'shoes',           label: 'Shoes' },
  { key: 'hat',             label: 'Hat' },
  { key: 'accessory_face',  label: 'Glasses' },
  { key: 'accessory_hand',  label: 'Hand' },
];

export default function AvatarEditor({ initialConfig = {}, onSave, saving }) {
  const [config, setConfig] = useState({ ...DEFAULT_AVATAR_CONFIG, ...initialConfig });
  const [activeCategory, setActiveCategory] = useState('hair_back');

  function selectOption(key, id) {
    setConfig(c => ({ ...c, [key]: id }));
  }

  const activeParts = PARTS_REGISTRY[activeCategory] || [];

  return (
    <div className={styles.editor}>
      {/* Live preview */}
      <div className={styles.preview}>
        <AvatarRenderer config={config} size={220} animation="idle"/>
      </div>

      {/* Skin tone quick-picker */}
      <div className={styles.swatchSection}>
        <span className={styles.swatchLabel}>Skin</span>
        <div className={styles.swatchRow}>
          {Object.entries(SKIN_TONES).map(([id, color]) => (
            <button
              key={id}
              className={`${styles.swatch} ${config.body_base === id ? styles.swatchSelected : ''}`}
              style={{ background: color }}
              onClick={() => selectOption('body_base', id)}
              title={id.replace('_', ' ')}
            />
          ))}
        </div>
      </div>

      {/* Hair color quick-picker */}
      <div className={styles.swatchSection}>
        <span className={styles.swatchLabel}>Hair color</span>
        <div className={styles.swatchRow}>
          {Object.entries(HAIR_COLORS).map(([id, color]) => (
            <button
              key={id}
              className={`${styles.swatch} ${config.hair_color === id ? styles.swatchSelected : ''}`}
              style={{ background: color, border: color === '#E8E8E8' || color === '#E8E0D0' ? '1px solid #555' : undefined }}
              onClick={() => selectOption('hair_color', id)}
              title={id.replace('_', ' ')}
            />
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div className={styles.tabs}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            className={`${styles.tab} ${activeCategory === cat.key ? styles.activeTab : ''}`}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Options grid */}
      <div className={styles.optionsGrid}>
        {activeParts.map(part => (
          <button
            key={part.id}
            className={`${styles.option} ${config[activeCategory] === part.id ? styles.selectedOption : ''}`}
            onClick={() => selectOption(activeCategory, part.id)}
          >
            <div className={styles.optionPreview}>
              <AvatarRenderer
                config={{ ...config, [activeCategory]: part.id }}
                size={72}
              />
            </div>
            <span className={styles.optionLabel}>{part.label}</span>
          </button>
        ))}
      </div>

      <button className={styles.saveBtn} onClick={() => onSave(config)} disabled={saving}>
        {saving ? 'Saving…' : 'Save avatar'}
      </button>
    </div>
  );
}
