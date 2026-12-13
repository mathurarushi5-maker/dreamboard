import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { EXPORT_SIZES } from '../data/sizes';
import { renderBoard, download } from '../lib/render';

const slug = (s) => (s || 'board').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'board';

export default function ExportPanel({ open, onClose: close, board, getContent }) {
  const [mode, setMode] = useState('fit');
  const [previews, setPreviews] = useState({});
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const closeRef = useRef();
  const onClose = useCallback(() => { setError(''); close(); }, [close]);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    const node = getContent();
    if (!node) return;
    (async () => {
      const out = {};
      for (const s of EXPORT_SIZES) {
        const k = 180 / Math.max(s.w, s.h);
        try { out[s.id] = await renderBoard(node, board, Math.round(s.w * k), Math.round(s.h * k), mode, 'image/jpeg'); } catch { /* preview only */ }
        if (!alive) return;
        setPreviews({ ...out });
      }
    })();
    return () => { alive = false; };
  }, [open, mode, board, getContent]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const save = async (s) => {
    setBusy(s.id);
    setError('');
    try {
      const url = await renderBoard(getContent(), board, s.w, s.h, mode);
      download(url, `dreamboard-${slug(board.title)}-${s.id}.png`);
    } catch {
      setError('That download didn’t work. A photo may be blocking it. Try removing it, or try a smaller size.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={`sheet-wrap ${open ? 'is-open' : ''}`}>
      <div className="sheet-scrim" onClick={onClose} />
      <section className="sheet sheet--export" role="dialog" aria-modal="true" aria-labelledby="export-title" inert={!open}>
        <header className="sheet__head">
          <h2 id="export-title">Take it with you</h2>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </header>
        <div className="field">
          <span className="legend">When the shape doesn’t match</span>
          <div className="segmented" role="radiogroup" aria-label="Framing">
            <button role="radio" aria-checked={mode === 'fit'} className={mode === 'fit' ? 'is-on' : ''} onClick={() => setMode('fit')}>Show everything</button>
            <button role="radio" aria-checked={mode === 'fill'} className={mode === 'fill' ? 'is-on' : ''} onClick={() => setMode('fill')}>Fill the frame</button>
          </div>
          <p className="field__hint">{mode === 'fit' ? 'Your backdrop stretches to fill the extra space.' : 'Edges are trimmed so the board fills edge to edge.'}</p>
        </div>
        {error && <p className="field__error" role="alert">{error}</p>}
        <ul className="export-list">
          {EXPORT_SIZES.map((s) => (
            <li key={s.id} className="export-row">
              <div className="export-thumb" style={{ aspectRatio: `${s.w} / ${s.h}` }}>
                {previews[s.id] ? <img src={previews[s.id]} alt="" /> : <span className="export-thumb__wait" />}
              </div>
              <div className="export-meta">
                <strong>{s.label}</strong>
                <span>{s.ratio} · {s.w}×{s.h}</span>
              </div>
              <button className="btn btn--primary" onClick={() => save(s)} disabled={busy === s.id}>
                <Icon name="download" size={18} /> {busy === s.id ? 'Saving…' : 'PNG'}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
