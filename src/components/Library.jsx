import { useEffect, useRef, useState } from 'react';
import { createStore, get, set } from 'idb-keyval';
import Icon from './Icon';
import { PHOTO_CATEGORIES } from '../data/photos';
import { STICKER_CATEGORIES, svgUrl } from '../data/stickers';
import { WORD_CATEGORIES, ANGEL_NUMBERS, TEXT_STYLES, BADGE_STYLES } from '../data/words';
import { BACKGROUNDS } from '../data/backgrounds';
import { readFileAsDataURL } from '../lib/store';

const libStore = createStore('dreamboard-library', 'uploads');

export const TABS = [
  ['photos', 'Photos', 'photo'],
  ['stickers', 'Stickers', 'star'],
  ['words', 'Words', 'text'],
  ['angel', 'Angel #', 'angel'],
  ['backdrop', 'Backdrop', 'palette'],
  ['custom', 'Custom', 'wand'],
];

function Chips({ list, value, onChange }) {
  return (
    <div className="lib-chips" role="tablist">
      {list.map((n) => (
        <button key={n} role="tab" aria-selected={value === n} className={`chip ${value === n ? 'is-on' : ''}`} onClick={() => onChange(n)}>{n}</button>
      ))}
    </div>
  );
}

export function TextPreview({ text, style }) {
  const st = TEXT_STYLES[style];
  return (
    <span className={`tp tp--${st.shape}`} style={{
      fontFamily: st.font, fontWeight: st.weight || 400, color: st.fill, background: st.shape !== 'none' ? st.bg : 'transparent',
      WebkitTextStroke: st.stroke ? `${st.strokeWidth / 7}px ${st.stroke}` : undefined, paintOrder: 'stroke fill',
      textTransform: st.upper ? 'uppercase' : undefined,
    }}>{text}</span>
  );
}

export function BadgePreview({ number, meaning, style, size = 74 }) {
  const st = BADGE_STYLES[style];
  return (
    <span className="badge-prev" style={{ '--bg': st.bg, '--ring': st.ring, '--fill': st.fill, '--sub': st.sub, '--s': `${size}px` }}>
      <b>{number}</b>
      <small>{meaning}</small>
    </span>
  );
}

export default function Library({ tab, onAdd, board, onBackground, onError }) {
  const [photoCat, setPhotoCat] = useState(PHOTO_CATEGORIES[0].name);
  const [stickerCat, setStickerCat] = useState(STICKER_CATEGORIES[0].name);
  const [wordCat, setWordCat] = useState(WORD_CATEGORIES[0].name);
  const [uploads, setUploads] = useState([]);
  const [customText, setCustomText] = useState('');
  const [customStyle, setCustomStyle] = useState('bubble');
  const [angel, setAngel] = useState({ number: '', meaning: '', style: 'bubblegum' });
  const photoInput = useRef();
  const stickerInput = useRef();
  const bgInput = useRef();
  const [busy, setBusy] = useState(false);

  useEffect(() => { get('list', libStore).then((l) => setUploads(l || [])); }, []);

  const handleFiles = async (files, kind) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const added = [];
      for (const f of files) {
        const src = await readFileAsDataURL(f, kind === 'sticker' ? 900 : 1600);
        added.push({ src, kind });
        onAdd(kind === 'sticker' ? { type: 'art', src } : { type: 'photo', src });
      }
      const next = [...added, ...uploads].slice(0, 40);
      setUploads(next);
      await set('list', next, libStore);
    } catch (e) {
      onError(e.message || 'That upload didn’t work. Try a JPG or PNG.');
    } finally {
      setBusy(false);
    }
  };

  if (tab === 'photos') {
    const cat = PHOTO_CATEGORIES.find((c) => c.name === photoCat);
    return (
      <div className="lib">
        <Chips list={PHOTO_CATEGORIES.map((c) => c.name)} value={photoCat} onChange={setPhotoCat} />
        <div className="lib-grid lib-grid--photos">
          {cat.photos.map((p) => (
            <button key={p.id} className="lib-photo" onClick={() => onAdd({ type: 'photo', src: p.src })} aria-label={`Add photo: ${p.alt}`}>
              <img src={p.thumb} alt="" loading="lazy" />
              <span>{p.alt}</span>
            </button>
          ))}
        </div>
        <p className="lib-note">Photos from Unsplash. Add your own in <strong>Custom</strong>.</p>
      </div>
    );
  }

  if (tab === 'stickers') {
    const cat = STICKER_CATEGORIES.find((c) => c.name === stickerCat);
    return (
      <div className="lib">
        <Chips list={STICKER_CATEGORIES.map((c) => c.name)} value={stickerCat} onChange={setStickerCat} />
        <div className={`lib-grid ${stickerCat === 'Washi tape' ? 'lib-grid--tape' : 'lib-grid--stickers'}`}>
          {cat.stickers.map((s) => (
            <button key={s.id} className="lib-sticker" onClick={() => onAdd({ type: 'art', sticker: s.id, w: s.w, h: s.h })} aria-label={`Add sticker: ${s.name}`} title={s.name}>
              <img src={svgUrl(s.svg)} alt="" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'words') {
    const cat = WORD_CATEGORIES.find((c) => c.name === wordCat);
    return (
      <div className="lib">
        <Chips list={WORD_CATEGORIES.map((c) => c.name)} value={wordCat} onChange={setWordCat} />
        <div className="lib-words">
          {cat.items.map((w) => (
            <button key={w.text} className="lib-word" onClick={() => onAdd({ type: 'text', text: w.text, style: w.style })}>
              <TextPreview text={w.text} style={w.style} />
            </button>
          ))}
        </div>
        <p className="lib-note">Want your own words? Make a sticker in <strong>Custom</strong>.</p>
      </div>
    );
  }

  if (tab === 'angel') {
    return (
      <div className="lib">
        <p className="lib-lead">Tap a number you keep seeing.</p>
        <div className="lib-grid lib-grid--angel">
          {ANGEL_NUMBERS.map((a) => (
            <button key={a.number} className="lib-angel" onClick={() => onAdd({ type: 'badge', ...a })} aria-label={`Add ${a.number}, ${a.meaning}`}>
              <BadgePreview {...a} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'backdrop') {
    const current = board.bg || {};
    return (
      <div className="lib">
        <p className="lib-lead">Pick the paper your dreams sit on.</p>
        <div className="bg-grid">
          {BACKGROUNDS.map((b) => (
            <button key={b.id} className={`bg-opt ${current.id === b.id ? 'is-on' : ''}`} onClick={() => onBackground({ id: b.id })} aria-pressed={current.id === b.id}>
              <span style={{ background: b.css }} />
              {b.name}
            </button>
          ))}
        </div>
        <div className="lib-row">
          <label className="color-pick">
            <input type="color" value={current.color || '#ffd6ea'} onChange={(e) => onBackground({ color: e.target.value })} />
            Any colour
          </label>
          <button className="btn btn--ghost" onClick={() => bgInput.current.click()}><Icon name="upload" size={18} /> Use a photo</button>
          <input ref={bgInput} type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            try { onBackground({ image: await readFileAsDataURL(f, 2400) }); } catch (err) { onError(err.message); }
          }} />
        </div>
      </div>
    );
  }

  // custom
  return (
    <div className="lib lib--custom">
      <section>
        <h3>Your photos</h3>
        <div className="lib-row">
          <button className="btn btn--primary" onClick={() => photoInput.current.click()} disabled={busy}><Icon name="upload" size={18} /> {busy ? 'Adding…' : 'Upload photos'}</button>
          <button className="btn btn--ghost" onClick={() => stickerInput.current.click()} disabled={busy}>Upload a sticker (PNG)</button>
        </div>
        <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={(e) => { handleFiles([...e.target.files], 'photo'); e.target.value = ''; }} />
        <input ref={stickerInput} type="file" accept="image/png,image/webp,image/svg+xml" multiple hidden onChange={(e) => { handleFiles([...e.target.files], 'sticker'); e.target.value = ''; }} />
        {uploads.length > 0 && (
          <div className="lib-grid lib-grid--uploads">
            {uploads.map((u, i) => (
              <button key={i} className="lib-photo" onClick={() => onAdd(u.kind === 'sticker' ? { type: 'art', src: u.src } : { type: 'photo', src: u.src })} aria-label="Add this upload again">
                <img src={u.src} alt="" />
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3>Make a word sticker</h3>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (customText.trim()) { onAdd({ type: 'text', text: customText.trim(), style: customStyle }); setCustomText(''); } }}>
          <input className="text-input" value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder="I am becoming her…" maxLength={80} aria-label="Sticker words" />
          <div className="style-pick" role="radiogroup" aria-label="Sticker style">
            {Object.entries(TEXT_STYLES).map(([k, s]) => (
              <button type="button" key={k} role="radio" aria-checked={customStyle === k} className={`style-opt ${customStyle === k ? 'is-on' : ''}`} onClick={() => setCustomStyle(k)}>
                <TextPreview text={s.label} style={k} />
              </button>
            ))}
          </div>
          <button className="btn btn--primary" disabled={!customText.trim()}>Add to board</button>
        </form>
      </section>

      <section>
        <h3>Your own angel number</h3>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (angel.number.trim()) onAdd({ type: 'badge', number: angel.number.trim(), meaning: angel.meaning.trim(), style: angel.style }); }}>
          <div className="lib-row lib-row--angel">
            <BadgePreview number={angel.number || '717'} meaning={angel.meaning || 'your meaning'} style={angel.style} size={86} />
            <div className="stack">
              <input className="text-input" inputMode="numeric" value={angel.number} onChange={(e) => setAngel({ ...angel, number: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="717" aria-label="Number" />
              <input className="text-input" value={angel.meaning} onChange={(e) => setAngel({ ...angel, meaning: e.target.value.slice(0, 22) })} placeholder="What it means to you" aria-label="Meaning" />
            </div>
          </div>
          <div className="dot-pick" role="radiogroup" aria-label="Colour">
            {Object.entries(BADGE_STYLES).map(([k, s]) => (
              <button type="button" key={k} role="radio" aria-checked={angel.style === k} aria-label={k} className={angel.style === k ? 'is-on' : ''} style={{ background: s.bg }} onClick={() => setAngel({ ...angel, style: k })} />
            ))}
          </div>
          <button className="btn btn--primary" disabled={!angel.number.trim()}>Add to board</button>
        </form>
      </section>
    </div>
  );
}
