import { useEffect, useMemo, useRef } from 'react';

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// One cumulus = a cauliflower crown of puffs sitting on a flat base.
function cloudShape(r, w, h) {
  const base = h * 0.8;
  const n = 6 + Math.floor(r() * 4);
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const hump = Math.pow(Math.sin(0.12 + t * (Math.PI - 0.24)), 0.9);
    const rad = h * (0.16 + hump * (0.2 + r() * 0.1));
    puffs.push({ cx: w * (0.1 + t * 0.8) + (r() - 0.5) * w * 0.04, cy: base - rad * (0.55 + r() * 0.2), r: rad });
  }
  // crown: a couple of taller billows near the middle
  const crown = 1 + Math.floor(r() * 2);
  for (let i = 0; i < crown; i++) {
    const rad = h * (0.24 + r() * 0.1);
    puffs.push({ cx: w * (0.36 + r() * 0.3), cy: base - rad - h * (0.12 + r() * 0.1), r: rad });
  }
  const highlights = puffs
    .filter((p) => p.cy - p.r < base - h * 0.5)
    .map((p) => ({ cx: p.cx - p.r * 0.18, cy: p.cy - p.r * 0.45, rx: p.r * 0.55, ry: p.r * 0.32 }));
  return { base, puffs, highlights };
}

const BANDS = [
  { key: 'far', seed: 7, count: 5, y: [0.5, 0.62], w: [200, 320], h: [80, 120], lit: '#fbf0ff', shade: '#d8c4fb', opacity: 0.7, drift: 260, depth: 6, haze: 2.2, wisps: true },
  { key: 'mid', seed: 23, count: 4, y: [0.72, 0.86], w: [300, 460], h: [130, 180], lit: '#fff7fb', shade: '#f4bcdc', opacity: 0.88, drift: 170, depth: 16, haze: 1.2 },
  { key: 'near', seed: 41, count: 4, y: [0.96, 1.08], w: [460, 660], h: [180, 240], lit: '#ffffff', shade: '#f6c3e0', opacity: 0.86, drift: 115, depth: 32, haze: 0.8 },
];
const TILE = 1600;
const PAD = 40;

function CloudDefs() {
  return (
    <svg className="sky__defs" width="0" height="0" aria-hidden="true">
      <defs>
        {BANDS.map((b) => (
          <filter key={b.key} id={`fluff-${b.key}`} x="-15%" y="-25%" width="130%" height="150%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={b.key === 'far' ? 0.03 : 0.022} numOctaves="4" seed={b.seed} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={b.key === 'near' ? 22 : 16} xChannelSelector="R" yChannelSelector="G" result="fluffed" />
            <feGaussianBlur in="fluffed" stdDeviation={b.haze} />
          </filter>
        ))}
        <filter id="cloud-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="cloud-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="cloud-wisp" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
    </svg>
  );
}

function Cloud({ c, band, id }) {
  const vw = c.w + PAD * 2, vh = c.h + PAD * 2;
  return (
    <svg className="cloud" viewBox={`${-PAD} ${-PAD} ${vw} ${vh}`}
      style={{ left: `${(c.x / TILE) * 100}%`, top: `calc(${c.y * 100}% - ${vh}px * var(--cs))`, width: `calc(${vw}px * var(--cs))`, height: `calc(${vh}px * var(--cs))` }}>
      <defs>
        <clipPath id={`${id}-body`}>
          {c.puffs.map((p, j) => <circle key={j} cx={p.cx} cy={p.cy} r={p.r} />)}
        </clipPath>
        <clipPath id={`${id}-base`}><rect x={-PAD} y={-PAD} width={vw} height={c.base + PAD} /></clipPath>
      </defs>
      <g filter={`url(#fluff-${band.key})`}>
        <g clipPath={`url(#${id}-base)`}>
          <g clipPath={`url(#${id}-body)`}>
            <rect x={-PAD} y={-PAD} width={vw} height={vh} fill={band.shade} />
            <g filter="url(#cloud-soft)" fill={band.lit}>
              {c.puffs.map((p, j) => <circle key={j} cx={p.cx - p.r * 0.1} cy={p.cy - p.r * 0.28} r={p.r * 0.86} />)}
            </g>
            <g filter="url(#cloud-glow)" fill="#fff" opacity="0.85">
              {c.highlights.map((p, j) => <ellipse key={j} {...p} />)}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

function CloudBand({ band, soft }) {
  const { clouds, wisps } = useMemo(() => {
    const r = rng(band.seed);
    const clouds = Array.from({ length: band.count }, (_, i) => {
      const w = band.w[0] + r() * (band.w[1] - band.w[0]);
      const h = band.h[0] + r() * (band.h[1] - band.h[0]);
      const x = (i / band.count) * TILE + r() * (TILE / band.count - w * 0.5);
      const y = band.y[0] + r() * (band.y[1] - band.y[0]);
      return { x, y, w, h, ...cloudShape(r, w, h) };
    });
    const wisps = band.wisps
      ? Array.from({ length: 4 }, () => ({ x: r() * 90, y: 0.4 + r() * 0.16, w: 260 + r() * 300, h: 10 + r() * 10 }))
      : [];
    return { clouds, wisps };
  }, [band]);

  return (
    <div className={`sky__band sky__band--${band.key}`} style={{ '--depth': band.depth, '--drift': `${band.drift}s`, opacity: band.opacity * (soft ? 0.7 : 1) }}>
      <div className="sky__drift">
        {[0, 1].map((k) => (
          <div key={k} className="sky__tile">
            {wisps.map((wp, i) => (
              <svg key={`w${i}`} className="wisp" viewBox="0 0 100 20" preserveAspectRatio="none"
                style={{ left: `${wp.x}%`, top: `${wp.y * 100}%`, width: `calc(${wp.w}px * var(--cs))`, height: `${wp.h * 3}px` }}>
                <ellipse cx="50" cy="10" rx="44" ry="3.2" fill="#fff" opacity="0.75" filter="url(#cloud-wisp)" />
              </svg>
            ))}
            {clouds.map((c, i) => <Cloud key={i} c={c} band={band} id={`c-${band.key}-${k}-${i}`} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

const GLYPHS = {
  star: 'M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z',
  heart: 'M12 21 C5 15 1 11.5 1 7.5 C1 4 3.8 1.5 7 1.5 C9.2 1.5 11 2.7 12 4.5 C13 2.7 14.8 1.5 17 1.5 C20.2 1.5 23 4 23 7.5 C23 11.5 19 15 12 21 Z',
  dot: 'M12 6 a6 6 0 1 0 0.01 0 Z',
};
const FLOAT_LAYERS = [
  { key: 'far', seed: 3, count: 12, size: [6, 10], dur: [34, 48], depth: 10, opacity: 0.5 },
  { key: 'mid', seed: 11, count: 9, size: [10, 15], dur: [26, 36], depth: 22, opacity: 0.7 },
  { key: 'near', seed: 19, count: 6, size: [15, 22], dur: [18, 26], depth: 40, opacity: 0.85 },
];
const TINTS = ['#ffffff', '#ffd36e', '#ff9ccc', '#c7b2ff', '#ffffff'];

function FloatLayer({ layer }) {
  const items = useMemo(() => {
    const r = rng(layer.seed);
    return Array.from({ length: layer.count }, () => {
      const kind = r() < 0.5 ? 'star' : r() < 0.6 ? 'heart' : 'dot';
      const dur = layer.dur[0] + r() * (layer.dur[1] - layer.dur[0]);
      return {
        kind,
        left: r() * 100,
        size: layer.size[0] + r() * (layer.size[1] - layer.size[0]),
        dur,
        delay: -r() * dur,
        sway: 10 + r() * 24,
        tint: TINTS[Math.floor(r() * TINTS.length)],
      };
    });
  }, [layer]);

  return (
    <div className={`sky__floats sky__floats--${layer.key}`} style={{ '--depth': layer.depth, opacity: layer.opacity }}>
      {items.map((it, i) => (
        <span key={i} className="floaty" style={{ left: `${it.left}%`, width: it.size, height: it.size, '--dur': `${it.dur}s`, '--delay': `${it.delay}s`, '--sway': `${it.sway}px` }}>
          <svg viewBox="0 0 24 24"><path d={GLYPHS[it.kind]} fill={it.tint} /></svg>
        </span>
      ))}
    </div>
  );
}

export default function Sky({ soft = false }) {
  const ref = useRef();
  const stars = useMemo(() => {
    const r = rng(97);
    return Array.from({ length: 20 }, () => ({ x: r() * 100, y: 3 + r() * 40, s: 6 + r() * 10, d: r() * 4, t: 2.4 + r() * 2.4 }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty('--px', x.toFixed(4));
      el.style.setProperty('--py', y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e) => {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => { removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={ref} className={`sky ${soft ? 'sky--soft' : ''}`} aria-hidden="true">
      <CloudDefs />
      <div className="sky__glow" />
      <div className="sky__stars">
        {stars.map((s, i) => (
          <svg key={i} viewBox="0 0 24 24" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s`, animationDuration: `${s.t}s` }}>
            <path d={GLYPHS.star} />
          </svg>
        ))}
      </div>
      {BANDS.map((b) => <CloudBand key={b.key} band={b} soft={soft} />)}
      {!soft && FLOAT_LAYERS.map((l) => <FloatLayer key={l.key} layer={l} />)}
      <div className="sky__grain" />
    </div>
  );
}
