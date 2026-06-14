import { PARTS_REGISTRY, LAYER_ORDER, DEFAULT_AVATAR_CONFIG, getSkinColor, getHairColor } from './avatarParts.jsx';
import styles from './AvatarRenderer.module.css';

// Renders a layered SVG avatar from a config object.
// Props:
//   config   — avatar_config JSON from the DB (partial OK — defaults fill gaps)
//   size     — height in px (width is auto from 100:220 aspect ratio)
//   animation — CSS animation class name (idle | dance-bounce | dance-sway | dance-jump)
//   showName — username to display below avatar (optional)
//   isHost   — shows crown indicator (optional)
export default function AvatarRenderer({ config = {}, size = 180, animation = 'idle', showName, isHost }) {
  const merged = { ...DEFAULT_AVATAR_CONFIG, ...config };
  const skinColor = getSkinColor(merged.body_base);
  const hairColor = getHairColor(merged.hair_color);
  const width = Math.round(size * (100 / 220));

  return (
    <div className={`${styles.wrapper} ${styles[animation] || ''}`} style={{ width, height: size }}>
      <svg
        viewBox="0 0 100 220"
        width={width}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        overflow="visible"
      >
        {LAYER_ORDER.map(layer => {
          const partId = layer === 'head' ? merged.body_base : merged[layer];
          if (!partId) return null;
          const parts = PARTS_REGISTRY[layer];
          if (!parts) return null;
          const part = parts.find(p => p.id === partId);
          if (!part || !part.render) return null;
          const el = part.render(skinColor, hairColor);
          if (!el) return null;
          return <g key={layer}>{el}</g>;
        })}
      </svg>

      {isHost && (
        <div className={styles.hostCrown} title="Host">👑</div>
      )}

      {showName && (
        <div className={styles.nameTag}>{showName}</div>
      )}
    </div>
  );
}
