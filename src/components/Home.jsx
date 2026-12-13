import { useCallback, useEffect, useMemo, useState } from 'react';
import Carousel from './Carousel';
import NewBoardSheet from './NewBoardSheet';
import Icon from './Icon';
import { listBoards, deleteBoard } from '../lib/store';
import { periodLabel } from '../data/sizes';

const EMPTY_LABELS = ['Next month’s dream', 'Your year ahead', 'A travel wish', 'Glow-up goals', 'Money moves', 'Love & friends'];

export default function Home({ onOpen, lastSaved }) {
  const [boards, setBoards] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sheet, setSheet] = useState(false);
  const [front, setFront] = useState(null);
  const [confirmDel, setConfirmDel] = useState(false);

  const refresh = useCallback(() => listBoards().then(setBoards).catch(() => setBoards([])), []);
  useEffect(() => { refresh(); }, [refresh]);

  const shown = useMemo(() => (boards || []).filter((b) => filter === 'all' || b.kind === filter), [boards, filter]);
  const seats = useMemo(() => {
    const s = shown.map((board) => ({ board }));
    let i = 0;
    while (s.length < 6) s.push({ label: EMPTY_LABELS[i++ % EMPTY_LABELS.length] });
    return s;
  }, [shown]);

  const counts = useMemo(() => ({
    all: boards?.length || 0,
    monthly: boards?.filter((b) => b.kind === 'monthly').length || 0,
    yearly: boards?.filter((b) => b.kind === 'yearly').length || 0,
  }), [boards]);

  const onFrontChange = useCallback((seat) => { setFront(seat || null); setConfirmDel(false); }, []);
  const fb = front?.board;

  return (
    <div className="home">
      <header className="topbar">
        <a className="brand" href="#/">Dreamboard</a>
        <button className="btn btn--ghost" onClick={() => setSheet(true)}><Icon name="plus" /> New board</button>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <h1 id="hero-title">Spin up the life you’re dreaming of.</h1>
            <p>Make monthly and yearly vision boards with photos, stickers, angel numbers and affirmations. Every board you save takes a seat on your carousel.</p>
            <div className="hero__actions">
              <button className="btn btn--primary btn--big" onClick={() => setSheet(true)}>Make a new board</button>
              <div className="segmented" role="tablist" aria-label="Show boards">
                {[['all', 'All'], ['monthly', 'Monthly'], ['yearly', 'Yearly']].map(([k, t]) => (
                  <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>
                    {t} <span className="count">{counts[k]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {boards ? (
            <Carousel
              key={filter}
              seats={seats}
              focusId={lastSaved}
              onOpenBoard={(id) => onOpen(id)}
              onEmptySeat={() => setSheet(true)}
              onFrontChange={onFrontChange}
            />
          ) : (
            <div className="carousel carousel--loading" role="status">Opening the fairground…</div>
          )}

          <div className="front-card" aria-live="polite">
            {fb ? (
              <>
                <div className="front-card__info">
                  <span className={`tag tag--${fb.kind}`}>{fb.kind === 'monthly' ? 'Monthly' : 'Yearly'} · {periodLabel(fb)}</span>
                  <h2>{fb.title}</h2>
                </div>
                {confirmDel ? (
                  <div className="front-card__actions">
                    <span className="confirm-text">Delete this board for good?</span>
                    <button className="btn btn--danger" onClick={async () => { await deleteBoard(fb.id); setConfirmDel(false); refresh(); }}>Delete</button>
                    <button className="btn btn--ghost" onClick={() => setConfirmDel(false)}>Keep it</button>
                  </div>
                ) : (
                  <div className="front-card__actions">
                    <button className="btn btn--primary" onClick={() => onOpen(fb.id)}><Icon name="edit" size={18} /> Open board</button>
                    <button className="btn btn--ghost" onClick={() => onOpen(fb.id, true)}><Icon name="download" size={18} /> Download sizes</button>
                    <button className="icon-btn" onClick={() => setConfirmDel(true)} aria-label="Delete board"><Icon name="trash" /></button>
                  </div>
                )}
              </>
            ) : boards && boards.length === 0 ? (
              <p className="front-card__empty">Your carousel is waiting for its first rider. Tap an empty frame or <button className="link" onClick={() => setSheet(true)}>start a board</button>.</p>
            ) : boards ? (
              <p className="front-card__empty">An empty seat. Tap it to start a new board, or drag to spin.</p>
            ) : null}
          </div>
        </section>
      </main>

      <footer className="foot">Boards are saved privately in this browser. Download them to keep a copy anywhere.</footer>

      <NewBoardSheet open={sheet} onClose={() => setSheet(false)} onCreated={(id) => { setSheet(false); onOpen(id); }} />
    </div>
  );
}
