import { useState, useCallback } from 'react';
import { FURNITURE_CATALOG, FURNITURE_BY_ID } from './furnitureCatalog.jsx';
import styles from './RoomBuilder.module.css';

// Host-only panel for placing and editing furniture in the room.
// Furniture items now use tile_x / tile_y instead of x_percent / y_percent.
export default function RoomBuilder({ furniture, onUpdate, onSave, saving }) {
  const [activeCategory, setActiveCategory] = useState(Object.keys(FURNITURE_CATALOG)[0]);
  const [selectedId, setSelectedId] = useState(null);

  const selectedItem = furniture.find(f => f.id === selectedId);

  const addItem = useCallback((def) => {
    const newItem = {
      id: Date.now(),
      item_type: def.id,
      tile_x: 3,
      tile_y: 3,
      tile_width: 1,
      tile_height: 1,
      z_index: furniture.length + 1,
    };
    onUpdate([...furniture, newItem]);
    setSelectedId(newItem.id);
  }, [furniture, onUpdate]);

  const updateSelected = useCallback((changes) => {
    onUpdate(furniture.map(f => f.id === selectedId ? { ...f, ...changes } : f));
  }, [furniture, selectedId, onUpdate]);

  const deleteSelected = useCallback(() => {
    onUpdate(furniture.filter(f => f.id !== selectedId));
    setSelectedId(null);
  }, [furniture, selectedId, onUpdate]);

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>Room Builder</h3>
        <button className={styles.saveBtn} onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save Layout'}
        </button>
      </div>

      {selectedItem && (
        <div className={styles.controls}>
          <p className={styles.controlsTitle}>{FURNITURE_BY_ID[selectedItem.item_type]?.label}</p>
          <div className={styles.controlRow}>
            <label className={styles.controlLabel}>Tile X</label>
            <input
              type="range" min="0" max="14" step="1"
              value={selectedItem.tile_x ?? 3}
              onChange={e => updateSelected({ tile_x: parseInt(e.target.value) })}
              className={styles.slider}
            />
            <span className={styles.controlValue}>{selectedItem.tile_x ?? 3}</span>
          </div>
          <div className={styles.controlRow}>
            <label className={styles.controlLabel}>Tile Y</label>
            <input
              type="range" min="0" max="10" step="1"
              value={selectedItem.tile_y ?? 3}
              onChange={e => updateSelected({ tile_y: parseInt(e.target.value) })}
              className={styles.slider}
            />
            <span className={styles.controlValue}>{selectedItem.tile_y ?? 3}</span>
          </div>
          <div className={styles.controlRow}>
            <button className={styles.deleteBtn} onClick={deleteSelected}>✕ Remove</button>
          </div>
        </div>
      )}

      <div className={styles.catalogTabs}>
        {Object.keys(FURNITURE_CATALOG).map(cat => (
          <button
            key={cat}
            className={`${styles.catTab} ${activeCategory === cat ? styles.activeCat : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={styles.catalogGrid}>
        {FURNITURE_CATALOG[activeCategory].map(def => {
          const { Component } = def;
          return (
            <button key={def.id} className={styles.catalogItem} onClick={() => addItem(def)}>
              <div className={styles.itemPreview}>
                <Component/>
              </div>
              <span className={styles.itemLabel}>{def.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
