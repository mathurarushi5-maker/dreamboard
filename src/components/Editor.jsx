import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Stage, Layer, Group, Transformer } from 'react-konva';
import Icon from './Icon';
import Library, { TABS, BadgePreview } from './Library';
import ExportPanel from './ExportPanel';
import { BoardBackground, BoardItem } from './BoardScene';
import { BOARD_SHAPES, periodLabel } from '../data/sizes';
import { TEXT_STYLES, BADGE_STYLES } from '../data/words';
import { getBoard, saveBoard, uid, loadImage } from '../lib/store';
import { renderBoard } from '../lib/render';

const FRAMES = [['polaroid', 'Polaroid'], ['plain', 'Plain'], ['rounded', 'Rounded'], ['circle', 'Circle'], ['heart', 'Heart']];
const INKS = ['#4a1942', '#ffffff', '#ff5fa8', '#8f6bff', '#1f3d6b', '#d99a2b'];
const isMobile = () => window.matchMedia('(max-width: 760px)').matches;
// Matches the carousel frame's photo window (3:4-ish), at 2x for crisp retina thumbs
const THUMB_W = 296;
const THUMB_H = 376;

export default function Editor({ boardId, startWithExport, onExit }) {
  const [hist, setHist] = useState({ past: [], present: null, future: [] });
  const board = hist.present;
  const { past, future } = hist;
  const setBoard = useCallback((b) => setHist((h) => ({ ...h, present: typeof b === 'function' ? b(h.present) : b })), []);
  const [missing, setMissing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('photos');
  const [panelOpen, setPanelOpen] = useState(() => !isMobile());
  const [exportOpen, setExportOpen] = useState(!!startWithExport);
  const [view, setView] = useState({ w: 0, h: 0 });
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const wrapRef = useRef();
  const contentRef = useRef();
  const trRef = useRef();
  const stageRef = useRef();

  useEffect(() => {
    getBoard(boardId).then((b) => (b ? setBoard(b) : setMissing(true)));
  }, [boardId]);

  useLayoutEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(([e]) => setView({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [board === null]);

  // Autosave (with a fresh carousel thumbnail), flushed if the editor closes mid-wait
  const latest = useRef({ board: null, dirty: false, thumb: undefined });
  const makeThumb = useCallback(async (b) => {
    try {
      return await renderBoard(contentRef.current, b, THUMB_W, THUMB_H, 'fit', 'image/jpeg');
    } catch {
      return b.thumb;
    }
  }, []);
  useEffect(() => {
    if (!board) return;
    const l = latest.current;
    if (l.board && l.board !== board) l.dirty = true;
    l.board = board;
    if (!l.dirty) return;
    const t = setTimeout(async () => {
      const thumb = await makeThumb(board);
      l.thumb = thumb;
      l.dirty = false;
      saveBoard({ ...board, thumb });
    }, 800);
    return () => clearTimeout(t);
  }, [board, makeThumb]);
  useEffect(() => () => {
    const l = latest.current;
    if (l.dirty && l.board) saveBoard({ ...l.board, thumb: l.thumb ?? l.board.thumb });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const commit = useCallback((fn) => {
    setHist((h) => {
      const next = fn(h.present);
      if (next === h.present) return h;
      return { past: [...h.past.slice(-60), h.present], present: next, future: [] };
    });
  }, []);
  const undo = useCallback(() => setHist((h) => (h.past.length
    ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] } : h)), []);
  const redo = useCallback(() => setHist((h) => (h.future.length
    ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) } : h)), []);

  const patchItem = useCallback((id, patch) => commit((b) => ({ ...b, items: b.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) })), [commit]);
  const removeItem = useCallback((id) => { commit((b) => ({ ...b, items: b.items.filter((it) => it.id !== id) })); setSelected(null); }, [commit]);
  const duplicate = useCallback((id) => {
    const nid = uid();
    commit((b) => {
      const it = b.items.find((i) => i.id === id);
      return it ? { ...b, items: [...b.items, { ...it, id: nid, x: it.x + 40, y: it.y + 40, locked: false }] } : b;
    });
    setSelected(nid);
  }, [commit]);
  const reorder = (id, dir) => commit((b) => {
    const i = b.items.findIndex((it) => it.id === id);
    const j = dir === 'up' ? i + 1 : i - 1;
    if (i < 0 || j < 0 || j >= b.items.length) return b;
    const items = [...b.items];
    [items[i], items[j]] = [items[j], items[i]];
    return { ...b, items };
  });

  const addItem = useCallback(async (spec) => {
    const shape = BOARD_SHAPES[board.shape];
    const k = Math.min(shape.w, shape.h) / 1000;
    const jitter = () => (Math.random() - 0.5) * Math.min(shape.w, shape.h) * 0.16;
    const base = { id: uid(), x: shape.w / 2 + jitter(), y: shape.h / 2 + jitter(), rotation: Math.round((Math.random() - 0.5) * 10), scaleX: 1, scaleY: 1, opacity: 1, locked: false };
    let item;
    try {
      if (spec.type === 'photo') {
        const img = await loadImage(spec.src);
        const w = shape.w * (shape.w > shape.h ? 0.26 : 0.42);
        item = { ...base, type: 'photo', src: spec.src, w, h: w * (img.height / img.width), frame: 'polaroid', caption: '' };
      } else if (spec.type === 'art' && spec.src) {
        const img = await loadImage(spec.src);
        const s = (320 * k) / Math.max(img.width, img.height);
        item = { ...base, type: 'art', src: spec.src, w: img.width * s, h: img.height * s };
      } else if (spec.type === 'art') {
        item = { ...base, type: 'art', sticker: spec.sticker, w: spec.w * k, h: spec.h * k };
      } else if (spec.type === 'text') {
        item = { ...base, rotation: base.rotation / 2, type: 'text', text: spec.text, style: spec.style, scaleX: k, scaleY: k };
      } else {
        item = { ...base, type: 'badge', number: spec.number, meaning: spec.meaning, style: spec.style || 'bubblegum', scaleX: k * 1.1, scaleY: k * 1.1 };
      }
    } catch {
      setToast('That image wouldn’t load. Try another one.');
      return;
    }
    commit((b) => ({ ...b, items: [...b.items, item] }));
    setSelected(item.id);
    if (isMobile()) setPanelOpen(false);
  }, [board, commit]);

  // Keep the transformer on the selected node
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selected && stageRef.current?.findOne('#' + selected);
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selected, board]);
  useEffect(() => {
    const id = requestAnimationFrame(() => { trRef.current?.forceUpdate(); trRef.current?.getLayer()?.batchDraw(); });
    return () => cancelAnimationFrame(id);
  });

  const sel = board?.items.find((i) => i.id === selected);

  const finish = useCallback(async (goHomeWith) => {
    if (!board) return;
    setSaving(true);
    setSelected(null);
    const thumb = await makeThumb(board);
    await saveBoard({ ...board, thumb });
    latest.current.dirty = false;
    onExit(goHomeWith ? board.id : null);
  }, [board, onExit, makeThumb]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
      else if (mod && e.key.toLowerCase() === 'd' && selected) { e.preventDefault(); duplicate(selected); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) { e.preventDefault(); removeItem(selected); }
      else if (e.key === 'Escape' && !exportOpen) setSelected(null);
      else if (selected && e.key.startsWith('Arrow') && sel && !sel.locked) {
        e.preventDefault();
        const d = e.shiftKey ? 40 : 8;
        const dx = e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0;
        const dy = e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0;
        patchItem(selected, { x: sel.x + dx, y: sel.y + dy });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, sel, undo, redo, duplicate, removeItem, patchItem, exportOpen]);

  const getContent = useCallback(() => contentRef.current, []);

  if (missing) {
    return (
      <div className="loading">
        <p>We couldn’t find that board. It may have been deleted.</p>
        <button className="btn btn--primary" onClick={() => onExit(null)}>Back to the carousel</button>
      </div>
    );
  }
  if (!board) return <div className="loading" role="status">Spinning up your board…</div>;

  const shape = BOARD_SHAPES[board.shape];
  const pad = view.w < 600 ? 16 : 40;
  const scale = view.w ? Math.max(0.05, Math.min((view.w - pad * 2) / shape.w, (view.h - pad * 2) / shape.h)) : 0;
  const ox = (view.w - shape.w * scale) / 2;
  const oy = (view.h - shape.h * scale) / 2;

  const chooseTab = (id) => {
    if (id === tab && panelOpen) setPanelOpen(false);
    else { setTab(id); setPanelOpen(true); }
  };

  return (
    <div className={`editor ${panelOpen ? 'has-panel' : ''}`}>
      <header className="editor-bar">
        <button className="icon-btn" onClick={() => finish(false)} aria-label="Back to carousel" title="Back to carousel"><Icon name="back" /></button>
        <div className="editor-bar__title">
          <input className="title-input" value={board.title} onChange={(e) => setBoard({ ...board, title: e.target.value.slice(0, 60) })} aria-label="Board title" placeholder="Name this board" />
          <span className={`tag tag--${board.kind}`}>{periodLabel(board)}</span>
        </div>
        <div className="editor-bar__actions">
          <button className="icon-btn" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (⌘Z)"><Icon name="undo" /></button>
          <button className="icon-btn" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (⇧⌘Z)"><Icon name="redo" /></button>
          <button className="btn btn--ghost hide-sm" onClick={() => { setSelected(null); setExportOpen(true); }}><Icon name="download" size={18} /> Download</button>
          <button className="icon-btn show-sm" onClick={() => { setSelected(null); setExportOpen(true); }} aria-label="Download"><Icon name="download" /></button>
          <button className="btn btn--primary" onClick={() => finish(true)} disabled={saving}>{saving ? 'Saving…' : <span>Save<span className="hide-sm"> to carousel</span></span>}</button>
        </div>
      </header>

      <nav className="rail" aria-label="Add to board">
        {TABS.map(([id, label, icon]) => (
          <button key={id} className={`rail__tab ${tab === id && panelOpen ? 'is-on' : ''}`} onClick={() => chooseTab(id)} aria-pressed={tab === id && panelOpen}>
            <Icon name={icon} size={22} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <aside className="panel" aria-label={TABS.find((t) => t[0] === tab)[1]} hidden={!panelOpen}>
        <div className="panel__head">
          <h2>{TABS.find((t) => t[0] === tab)[1]}</h2>
          <button className="icon-btn show-sm" onClick={() => setPanelOpen(false)} aria-label="Close panel"><Icon name="x" /></button>
        </div>
        <Library tab={tab} board={board} onAdd={addItem} onError={setToast}
          onBackground={(bg) => commit((b) => ({ ...b, bg }))} />
      </aside>

      <main className="canvas-wrap" ref={wrapRef}>
        {scale > 0 && (
          <Stage ref={stageRef} width={view.w} height={view.h}
            onMouseDown={(e) => e.target === e.target.getStage() && setSelected(null)}
            onTouchStart={(e) => e.target === e.target.getStage() && setSelected(null)}>
            <Layer>
              <Group x={ox} y={oy} scaleX={scale} scaleY={scale} clipX={0} clipY={0} clipWidth={shape.w} clipHeight={shape.h}>
                <BoardBackground bg={board.bg} w={shape.w} h={shape.h} onClick={() => setSelected(null)} />
                <Group ref={contentRef}>
                  {board.items.map((it) => (
                    <BoardItem key={it.id} item={it} interactive onSelect={setSelected} onChange={patchItem} />
                  ))}
                </Group>
              </Group>
            </Layer>
            <Layer>
              <Transformer ref={trRef} rotateEnabled keepRatio
                enabledAnchors={sel?.locked ? [] : ['top-left', 'top-right', 'bottom-left', 'bottom-right']}
                resizeEnabled={!sel?.locked} rotationSnaps={[0, 90, 180, 270]}
                anchorFill="#ffffff" anchorStroke="#ff5fa8" anchorSize={14} anchorCornerRadius={7}
                borderStroke="#ff5fa8" borderStrokeWidth={2} borderDash={[6, 4]}
                rotateAnchorOffset={28} padding={6}
                boundBoxFunc={(o, n) => (n.width < 24 || n.height < 24 ? o : n)} />
            </Layer>
          </Stage>
        )}
        {board.items.length === 0 && (
          <p className="canvas-hint">Start with a photo of the life you’re calling in. Pick one from the left.</p>
        )}
      </main>

      {sel && (
        <Inspector key={`${sel.id}:${sel.text ?? ''}`} item={sel} onPatch={(p) => patchItem(sel.id, p)}
          onUp={() => reorder(sel.id, 'up')} onDown={() => reorder(sel.id, 'down')}
          onDuplicate={() => duplicate(sel.id)} onDelete={() => removeItem(sel.id)} onClose={() => setSelected(null)} />
      )}

      <div className="toast" role="status" aria-live="polite">{toast}</div>

      <ExportPanel open={exportOpen} onClose={() => setExportOpen(false)} board={board} getContent={getContent} />
    </div>
  );
}

function Inspector({ item, onPatch, onUp, onDown, onDuplicate, onDelete, onClose }) {
  const [draft, setDraft] = useState(item.text || '');

  return (
    <div className="inspector" role="toolbar" aria-label="Selected item">
      <div className="inspector__group">
        {item.type === 'photo' && (
          <>
            <div className="seg-mini" role="radiogroup" aria-label="Frame">
              {FRAMES.map(([k, l]) => (
                <button key={k} role="radio" aria-checked={(item.frame || 'polaroid') === k} className={(item.frame || 'polaroid') === k ? 'is-on' : ''} onClick={() => onPatch({ frame: k })}>{l}</button>
              ))}
            </div>
            {(item.frame || 'polaroid') === 'polaroid' && (
              <input className="text-input text-input--sm" value={item.caption || ''} maxLength={40} placeholder="Write a caption"
                onChange={(e) => onPatch({ caption: e.target.value })} aria-label="Caption" />
            )}
          </>
        )}
        {item.type === 'text' && (
          <>
            <input className="text-input text-input--sm" value={draft} maxLength={80}
              onChange={(e) => setDraft(e.target.value)} onBlur={() => draft.trim() && draft !== item.text && onPatch({ text: draft.trim() })}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} aria-label="Words" />
            <select className="select" value={item.style} onChange={(e) => onPatch({ style: e.target.value, color: undefined })} aria-label="Style">
              {Object.entries(TEXT_STYLES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
            <div className="dot-pick" role="radiogroup" aria-label="Ink colour">
              {INKS.map((c) => (
                <button key={c} role="radio" aria-checked={item.color === c} aria-label={c} className={item.color === c ? 'is-on' : ''} style={{ background: c }} onClick={() => onPatch({ color: c })} />
              ))}
            </div>
          </>
        )}
        {item.type === 'badge' && (
          <>
            <BadgePreview number={item.number} meaning={item.meaning} style={item.style} size={40} />
            <div className="dot-pick" role="radiogroup" aria-label="Badge colour">
              {Object.entries(BADGE_STYLES).map(([k, s]) => (
                <button key={k} role="radio" aria-checked={item.style === k} aria-label={k} className={item.style === k ? 'is-on' : ''} style={{ background: s.bg }} onClick={() => onPatch({ style: k })} />
              ))}
            </div>
          </>
        )}
        <label className="opacity">
          <span>Fade</span>
          <input type="range" min="0.2" max="1" step="0.05" value={item.opacity ?? 1} onChange={(e) => onPatch({ opacity: +e.target.value })} aria-label="Opacity" />
        </label>
      </div>
      <div className="inspector__group inspector__group--tools">
        <button className="icon-btn" onClick={onUp} aria-label="Bring forward" title="Bring forward"><Icon name="up" /></button>
        <button className="icon-btn" onClick={onDown} aria-label="Send backward" title="Send backward"><Icon name="down" /></button>
        <button className="icon-btn" onClick={() => onPatch({ scaleX: -(item.scaleX || 1) })} aria-label="Flip" title="Flip"><Icon name="flip" /></button>
        <button className="icon-btn" onClick={onDuplicate} aria-label="Duplicate" title="Duplicate (⌘D)"><Icon name="copy" /></button>
        <button className={`icon-btn ${item.locked ? 'is-on' : ''}`} onClick={() => onPatch({ locked: !item.locked })} aria-pressed={!!item.locked} aria-label={item.locked ? 'Unlock' : 'Lock'} title={item.locked ? 'Unlock' : 'Lock in place'}><Icon name={item.locked ? 'lock' : 'unlock'} /></button>
        <button className="icon-btn icon-btn--danger" onClick={onDelete} aria-label="Delete" title="Delete"><Icon name="trash" /></button>
        <button className="icon-btn" onClick={onClose} aria-label="Done" title="Done"><Icon name="x" /></button>
      </div>
    </div>
  );
}
