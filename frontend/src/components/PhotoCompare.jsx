import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Upload, Image, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'rclinic_compare_pairs';

function loadPairs(clientId) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return all[clientId] || [];
  } catch { return []; }
}

function savePairs(clientId, pairs) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    all[clientId] = pairs;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {}
}

export default function PhotoCompare({ photos, clientId, onUpload }) {
  const [pairs, setPairs] = useState(() => loadPairs(clientId));
  const [picking, setPicking] = useState(null); // { pairIndex, type: 'before'|'after' }
  const [activePair, setActivePair] = useState(null); // index of pair being viewed
  const [showAfter, setShowAfter] = useState(false);
  const [addingNew, setAddingNew] = useState(false);

  useEffect(() => { savePairs(clientId, pairs); }, [clientId, pairs]);

  // Clean up pairs that reference deleted photos
  useEffect(() => {
    const ids = new Set(photos.map(p => p.id));
    const cleaned = pairs.map(pair => ({
      before: pair.before && ids.has(pair.before.id) ? pair.before : null,
      after: pair.after && ids.has(pair.after.id) ? pair.after : null,
    })).filter(p => p.before || p.after);
    if (JSON.stringify(cleaned) !== JSON.stringify(pairs)) setPairs(cleaned);
  }, [photos]);

  const addPair = () => {
    setPairs([...pairs, { before: null, after: null }]);
    setAddingNew(false);
  };

  const removePair = (idx) => {
    setPairs(pairs.filter((_, i) => i !== idx));
    if (activePair === idx) setActivePair(null);
  };

  const selectPhoto = (photo) => {
    if (!picking) return;
    const updated = [...pairs];
    updated[picking.pairIndex] = { ...updated[picking.pairIndex], [picking.type]: { id: photo.id, filename: photo.filename } };
    setPairs(updated);
    setPicking(null);
  };

  const handleUpload = async (e, type) => {
    if (onUpload) await onUpload(e, type);
    setPicking(null);
  };

  const viewPair = (idx) => { setActivePair(idx); setShowAfter(false); };

  return (
    <div className="cmp-wrap">
      {/* Pairs list */}
      <div className="cmp-pairs">
        {pairs.map((pair, idx) => {
          const complete = pair.before && pair.after;
          return (
            <div key={idx} className={`cmp-pair-card ${activePair === idx ? 'active' : ''}`}>
              <div className="cmp-pair-slots">
                <div className={`cmp-slot ${picking?.pairIndex === idx && picking?.type === 'before' ? 'picking' : ''}`}
                  onClick={() => setPicking({ pairIndex: idx, type: 'before' })}>
                  {pair.before
                    ? <img src={`/uploads/${pair.before.filename}`} alt="לפני" />
                    : <span className="cmp-slot-label">לפני</span>}
                </div>
                <div className={`cmp-slot ${picking?.pairIndex === idx && picking?.type === 'after' ? 'picking' : ''}`}
                  onClick={() => setPicking({ pairIndex: idx, type: 'after' })}>
                  {pair.after
                    ? <img src={`/uploads/${pair.after.filename}`} alt="אחרי" />
                    : <span className="cmp-slot-label">אחרי</span>}
                </div>
              </div>
              <div className="cmp-pair-actions">
                {complete && <button className="cmp-view-btn" onClick={() => viewPair(idx)}>צפייה</button>}
                <button className="btn-icon danger" style={{ padding: 2 }} onClick={() => removePair(idx)}><Trash2 size={12} /></button>
              </div>
            </div>
          );
        })}
        <button className="cmp-add-btn" onClick={addPair}><Plus size={14} /> זוג חדש</button>
      </div>

      {/* Picker */}
      {picking && (
        <div className="cmp-picker card">
          <div className="cmp-picker-head">
            <span>בחרי תמונה ל{picking.type === 'before' ? '"לפני"' : '"אחרי"'}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {onUpload && (
                <label className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                  <Upload size={12} /> העלאה
                  <input type="file" accept="image/*" hidden onChange={e => handleUpload(e, picking.type)} />
                </label>
              )}
              <button className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '3px 8px' }} onClick={() => setPicking(null)}>ביטול</button>
            </div>
          </div>
          {photos.length > 0 ? (
            <div className="cmp-picker-grid">
              {photos.map(p => (
                <div key={p.id} className="cmp-picker-item" onClick={() => selectPhoto(p)}>
                  <img src={`/uploads/${p.filename}`} alt="" />
                </div>
              ))}
            </div>
          ) : (
            <p className="empty" style={{ padding: 12, fontSize: '0.78rem' }}>אין תמונות. העלי תמונה חדשה.</p>
          )}
        </div>
      )}

      {/* Viewer */}
      {activePair !== null && pairs[activePair]?.before && pairs[activePair]?.after && (
        <div className="cmp-viewer">
          <div className="cmp-viewer-img-wrap">
            <img src={`/uploads/${pairs[activePair].before.filename}`} alt="לפני" className={`cmp-viewer-img ${!showAfter ? 'vis' : ''}`} />
            <img src={`/uploads/${pairs[activePair].after.filename}`} alt="אחרי" className={`cmp-viewer-img ${showAfter ? 'vis' : ''}`} />
          </div>
          <div className="cmp-viewer-btns">
            <button className={`cmp-toggle ${!showAfter ? 'on' : ''}`} onClick={() => setShowAfter(false)}>לפני</button>
            <button className={`cmp-toggle ${showAfter ? 'on' : ''}`} onClick={() => setShowAfter(true)}>אחרי</button>
          </div>
        </div>
      )}
    </div>
  );
}
