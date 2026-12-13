import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { BOARD_SHAPES, MONTHS } from '../data/sizes';
import { BACKGROUNDS } from '../data/backgrounds';
import { saveBoard, uid } from '../lib/store';

function starterItems(kind, month, year, intention, shape) {
  const { w, h } = BOARD_SHAPES[shape];
  const top = Math.min(h * 0.12, 150);
  const items = [];
  if (kind === 'monthly') {
    items.push({ id: uid(), type: 'text', text: MONTHS[month], style: 'script', x: w / 2, y: top, rotation: -4 });
    items.push({ id: uid(), type: 'text', text: String(year), style: 'ticket', x: w / 2 + Math.min(w * 0.22, 220), y: top + 70, rotation: 6, scaleX: 0.8, scaleY: 0.8 });
  } else {
    items.push({ id: uid(), type: 'text', text: String(year), style: 'bubble', x: w / 2, y: top, rotation: -3, scaleX: 1.6, scaleY: 1.6 });
  }
  if (intention.trim()) {
    items.push({ id: uid(), type: 'text', text: intention.trim(), style: 'pill', x: w / 2, y: h - Math.min(h * 0.1, 120), rotation: 2 });
  }
  return items;
}

export default function NewBoardSheet({ open, onClose, onCreated }) {
  const now = new Date();
  const nextMonth = (now.getMonth() + (now.getDate() > 20 ? 1 : 0)) % 12;
  const [kind, setKind] = useState('monthly');
  const [month, setMonth] = useState(nextMonth);
  const [year, setYear] = useState(now.getFullYear() + (now.getMonth() === 11 && now.getDate() > 20 ? 1 : 0));
  const [shape, setShape] = useState('tall');
  const [bg, setBg] = useState('floss');
  const [intention, setIntention] = useState('');
  const [busy, setBusy] = useState(false);
  const firstRef = useRef();

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    const board = {
      id: uid(),
      kind,
      month: kind === 'monthly' ? month : null,
      year,
      title: intention.trim() || (kind === 'monthly' ? `${MONTHS[month]} dreams` : `${year} vision`),
      intention: intention.trim(),
      shape,
      bg: { id: bg },
      items: starterItems(kind, month, year, intention, shape),
      createdAt: Date.now(),
    };
    await saveBoard(board);
    setBusy(false);
    setIntention('');
    onCreated(board.id);
  };

  return (
    <div className={`sheet-wrap ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="sheet-scrim" onClick={onClose} />
      <form className="sheet" role="dialog" aria-modal="true" aria-labelledby="new-title" onSubmit={create} inert={!open}>
        <div className="sheet__head">
          <h2 id="new-title">Start a new board</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>

        <fieldset className="field">
          <legend>What are you dreaming up?</legend>
          <div className="ticket-pair">
            {[
              ['monthly', 'This month', 'Small wins, moods and plans for one month'],
              ['yearly', 'This year', 'The big picture for the whole year'],
            ].map(([k, t, d]) => (
              <label key={k} className={`ticket-opt ${kind === k ? 'is-on' : ''}`}>
                <input ref={k === kind ? firstRef : undefined} type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
                <strong>{t}</strong>
                <span>{d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>{kind === 'monthly' ? 'Which month?' : 'Which year?'}</legend>
          <div className="year-step">
            <button type="button" className="icon-btn" onClick={() => setYear(year - 1)} aria-label="Previous year"><Icon name="left" /></button>
            <output aria-live="polite">{year}</output>
            <button type="button" className="icon-btn" onClick={() => setYear(year + 1)} aria-label="Next year"><Icon name="right" /></button>
          </div>
          {kind === 'monthly' && (
            <div className="month-grid">
              {MONTHS.map((m, i) => (
                <label key={m} className={`chip ${month === i ? 'is-on' : ''}`}>
                  <input type="radio" name="month" checked={month === i} onChange={() => setMonth(i)} />
                  {m.slice(0, 3)}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="field">
          <legend>Board shape</legend>
          <p className="field__hint">You can download it in every size later. This is just the shape you design on.</p>
          <div className="shape-row">
            {Object.entries(BOARD_SHAPES).map(([k, s]) => (
              <label key={k} className={`shape-opt ${shape === k ? 'is-on' : ''}`}>
                <input type="radio" name="shape" checked={shape === k} onChange={() => setShape(k)} />
                <span className="shape-opt__pic" style={{ aspectRatio: `${s.w} / ${s.h}` }} />
                <strong>{s.label}</strong>
                <span>{s.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Backdrop</legend>
          <div className="swatches">
            {BACKGROUNDS.map((b) => (
              <label key={b.id} className={`swatch ${bg === b.id ? 'is-on' : ''}`} title={b.name}>
                <input type="radio" name="bg" checked={bg === b.id} onChange={() => setBg(b.id)} aria-label={b.name} />
                <span style={{ background: b.css }} />
              </label>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span className="legend">Word of the {kind === 'monthly' ? 'month' : 'year'} <em>(optional)</em></span>
          <input className="text-input" value={intention} onChange={(e) => setIntention(e.target.value)} maxLength={40} placeholder="Bloom, Abundance, Soft life…" />
        </label>

        <button className="btn btn--primary btn--big" disabled={busy}>
          {busy ? 'Setting up…' : 'Start dreaming'}
        </button>
      </form>
    </div>
  );
}
