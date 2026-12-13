import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Canopy from './Canopy';
import { periodLabel } from '../data/sizes';

const CARD_W = 168;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Platform({ id, className }) {
  return (
    <svg className={className} viewBox="0 0 900 130">
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff0c0" /><stop offset="0.5" stopColor="#e7bb5e" /><stop offset="1" stopColor="#b8842b" /></linearGradient>
        <linearGradient id={`${id}-side`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e7a8c0" /><stop offset="0.4" stopColor="#fbd9e5" /><stop offset="0.55" stopColor="#fde6ee" /><stop offset="1" stopColor="#e3a2bb" />
        </linearGradient>
        <linearGradient id={`${id}-lip`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ecdcd4" /><stop offset="0.45" stopColor="#fffaf5" /><stop offset="1" stopColor="#e8d6ce" />
        </linearGradient>
        <radialGradient id={`${id}-top`} cx="0.5" cy="0.35" r="0.6"><stop offset="0" stopColor="#fffdfa" /><stop offset="1" stopColor="#f6e6e2" /></radialGradient>
      </defs>
      <path d="M30 92 A420 34 0 0 0 870 92 L870 104 A420 34 0 0 1 30 104 Z" fill={`url(#${id}-lip)`} />
      <path d="M30 104 A420 34 0 0 0 870 104" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="2" />
      <path d="M40 40 A410 34 0 0 0 860 40 L860 92 A410 34 0 0 1 40 92 Z" fill={`url(#${id}-side)`} />
      <path d="M40 50 A410 34 0 0 0 860 50" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3" />
      <path d="M40 86 A410 34 0 0 0 860 86" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3" />
      {Array.from({ length: 23 }, (_, i) => {
        const a = ((-80 + i * (160 / 22)) * Math.PI) / 180;
        const c = Math.cos(a);
        return <circle key={i} cx={450 + 410 * Math.sin(a)} cy={68 + 34 * c} r={1.5 + 3 * c} fill="#e7bb5e" />;
      })}
      <ellipse cx="450" cy="40" rx="410" ry="34" fill={`url(#${id}-top)`} stroke={`url(#${id}-gold)`} strokeWidth="5" />
      <ellipse cx="450" cy="40" rx="380" ry="27" fill="none" stroke="#e7bb5e" strokeOpacity="0.45" strokeWidth="1.5" />
    </svg>
  );
}

export default function Carousel({ seats, focusId, onOpenBoard, onEmptySeat, onFrontChange }) {
  const n = seats.length;
  const step = 360 / n;
  const rootRef = useRef();
  const [fitR, setFitR] = useState(Infinity);
  // On narrow screens keep the ring inside the canopy instead of spilling off the edges.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const k = parseFloat(getComputedStyle(el).getPropertyValue('--k')) || 1;
      setFitR(w < 700 ? (w * 0.38) / k : Infinity);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const radius = Math.min(fitR, Math.max(300, (n * (CARD_W + 70)) / (2 * Math.PI)));
  const ringRef = useRef();
  const seatRefs = useRef([]);
  const st = useRef({ angle: 0, vel: 0, target: null, dragging: false, lastX: 0, moved: 0, idleAt: 0 });
  const [front, setFront] = useState(0);
  const frontRef = useRef(0);

  const rotateTo = (i) => {
    const s = st.current;
    const base = -i * step;
    const k = Math.round((s.angle - base) / 360);
    s.target = base + k * 360;
    s.vel = 0;
  };

  useEffect(() => {
    if (!focusId) return;
    const i = seats.findIndex((x) => x.board?.id === focusId);
    if (i >= 0) {
      st.current.angle = -i * step + 160;
      rotateTo(i);
    }
  }, [focusId, n]);

  useEffect(() => {
    let raf;
    const tick = () => {
      const s = st.current;
      const now = performance.now();
      if (!s.dragging) {
        if (s.target != null) {
          const d = s.target - s.angle;
          s.angle += d * 0.08;
          if (Math.abs(d) < 0.05) { s.angle = s.target; s.target = null; s.idleAt = now; }
        } else if (Math.abs(s.vel) > 0.02) {
          s.angle += s.vel;
          s.vel *= 0.94;
          if (Math.abs(s.vel) <= 0.02) rotateTo(frontRef.current);
        } else if (!reduceMotion() && now - s.idleAt > 4000) {
          s.angle -= 0.06;
        }
      }
      if (ringRef.current) ringRef.current.style.transform = `rotateY(${s.angle}deg)`;
      let best = 0, bestCos = -2;
      seatRefs.current.forEach((el, i) => {
        if (!el) return;
        const a = ((i * step + s.angle) * Math.PI) / 180;
        const c = Math.cos(a);
        if (c > bestCos) { bestCos = c; best = i; }
        el.style.setProperty('--depth', ((c + 1) / 2).toFixed(3));
        el.style.setProperty('--face', `${(-(i * step + s.angle)).toFixed(2)}deg`);
        el.style.zIndex = Math.round(c * 100) + 100;
      });
      if (best !== frontRef.current) { frontRef.current = best; setFront(best); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  useEffect(() => { onFrontChange?.(seats[front]); }, [front, seats]);

  const onPointerDown = (e) => {
    const s = st.current;
    s.dragging = true; s.lastX = e.clientX; s.moved = 0; s.target = null; s.vel = 0;
  };
  const onPointerMove = (e) => {
    const s = st.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.moved += Math.abs(dx);
    if (s.moved > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    s.angle += dx * 0.3;
    s.vel = dx * 0.3;
  };
  const onPointerUp = () => {
    const s = st.current;
    if (!s.dragging) return;
    s.dragging = false;
    s.idleAt = performance.now();
    if (Math.abs(s.vel) < 0.5) rotateTo(frontRef.current);
  };

  const clickSeat = (i) => {
    if (st.current.moved > 6) return;
    const seat = seats[i];
    if (i === frontRef.current) {
      if (seat.board) onOpenBoard(seat.board.id);
      else onEmptySeat();
    } else rotateTo(i);
  };

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); rotateTo((frontRef.current - 1 + n) % n); }
    if (e.key === 'ArrowRight') { e.preventDefault(); rotateTo((frontRef.current + 1) % n); }
  };

  return (
    <div className="carousel" ref={rootRef} onKeyDown={onKey}>
      <Canopy />

      <div
        className="stage"
        role="listbox"
        aria-label="Your saved boards. Use arrow keys to spin."
        tabIndex={0}
        aria-activedescendant={`seat-${front}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter') clickSeat(frontRef.current);
        }}
      >
        <div className="scene" style={{ '--r': `${radius}px` }}>
          <div className="center-pole" />
          <div className="ring" ref={ringRef}>
            {seats.map((seat, i) => (
              <div
                key={seat.board?.id || `empty-${i}`}
                className="seat"
                ref={(el) => (seatRefs.current[i] = el)}
                style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
              >
                <div className="pole" />
                <div className="bob" style={{ animationDelay: `${-i * 0.7}s` }}>
                  <div
                    id={`seat-${i}`}
                    role="option"
                    aria-selected={i === front}
                    className={`frame ${seat.board ? '' : 'frame--empty'} ${seat.board?.id === focusId ? 'frame--arrived' : ''}`}
                    onClick={() => clickSeat(i)}
                    aria-label={seat.board ? `${seat.board.title}, ${periodLabel(seat.board)}` : 'Empty seat: make a new board'}
                  >
                    {seat.board ? (
                      seat.board.thumb ? <img src={seat.board.thumb} alt="" draggable="false" /> : <span className="frame__blank">{seat.board.title}</span>
                    ) : (
                      <span className="frame__empty">
                        <Icon name="plus" size={26} />
                        <span>{seat.label}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="base" aria-hidden="true">
        <div className="floor" />
        <div className="floor__shadow" />
        <Platform id="pf" className="platform" />
        <Platform id="pfr" className="platform platform--reflect" />
      </div>

      <div className="spin-controls">
        <button className="icon-btn" onClick={() => rotateTo((frontRef.current - 1 + n) % n)} aria-label="Spin left"><Icon name="left" /></button>
        <button className="icon-btn" onClick={() => rotateTo((frontRef.current + 1) % n)} aria-label="Spin right"><Icon name="right" /></button>
      </div>
    </div>
  );
}
