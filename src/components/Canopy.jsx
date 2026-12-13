const CX = 450;
const R = 355;
const TOP = 196;
const BOT = 252;
const SAG = 16;
const rad = (d) => (d * Math.PI) / 180;

const PANELS = Array.from({ length: 9 }, (_, i) => {
  const c = -80 + i * 20;
  const x0 = CX + R * Math.sin(rad(c - 10));
  const x1 = CX + R * Math.sin(rad(c + 10));
  const sag = SAG * Math.cos(rad(c));
  return { x0, x1, w: x1 - x0, xc: (x0 + x1) / 2, t: TOP + sag, b: BOT + sag, front: Math.cos(rad(c)) };
});

const SCALLOPS = Array.from({ length: 27 }, (_, i) => {
  const a = -84 + i * (168 / 26);
  const x = CX + R * Math.sin(rad(a));
  const c = Math.cos(rad(a));
  return { x, y: BOT + SAG * c, r: 4 + 9 * c };
});

export default function Canopy() {
  return (
    <svg className="canopy" viewBox="0 0 900 320" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0c0" /><stop offset="0.5" stopColor="#e7bb5e" /><stop offset="1" stopColor="#b8842b" />
        </linearGradient>
        <radialGradient id="gold-ball" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#fff6d6" /><stop offset="0.45" stopColor="#ecc366" /><stop offset="1" stopColor="#a87322" />
        </radialGradient>
        <radialGradient id="dome-shade" cx="0.42" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#b56a86" stopOpacity="0.28" />
        </radialGradient>
        <linearGradient id="cyl-shade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a8607a" stopOpacity="0.32" /><stop offset="0.3" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.35" /><stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#a8607a" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="under" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d98eaa" /><stop offset="1" stopColor="#f4c9d8" />
        </linearGradient>
        <clipPath id="dome">
          <path d={`M450 60 C 482 104 622 164 805 ${TOP} A${R} ${SAG} 0 0 1 95 ${TOP} C 278 164 418 104 450 60 Z`} />
        </clipPath>
      </defs>

      {/* underside of the canopy */}
      <ellipse cx={CX} cy={BOT + 4} rx={R - 6} ry={32} fill="url(#under)" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = rad(-75 + i * 15);
        return <line key={i} x1={CX} y1={BOT + 4} x2={CX + (R - 10) * Math.sin(a)} y2={BOT + 4 + 30 * Math.cos(a)} stroke="#e7bb5e" strokeOpacity="0.5" strokeWidth="1.5" />;
      })}

      {/* domed roof */}
      <g clipPath="url(#dome)">
        <rect x="0" y="40" width="900" height="200" fill="#fff6f1" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M450 60 L${30 + i * 48} 230 L${54 + i * 48} 230 Z`} fill="#f7cadb" />
        ))}
        <rect x="0" y="40" width="900" height="200" fill="url(#dome-shade)" />
      </g>
      <path d={`M805 ${TOP} A${R} ${SAG} 0 0 1 95 ${TOP}`} fill="none" stroke="url(#gold)" strokeWidth="5" />

      {/* finial */}
      <ellipse cx={CX} cy="62" rx="20" ry="6" fill="url(#gold)" />
      <circle cx={CX} cy="47" r="11" fill="url(#gold-ball)" />
      <circle cx={CX} cy="29" r="7.5" fill="url(#gold-ball)" />
      <path d="M446 22 L450 4 L454 22 Z" fill="url(#gold)" />

      {/* crown band */}
      <path d={`M95 ${TOP} A${R} ${SAG} 0 0 0 805 ${TOP} L805 ${BOT} A${R} ${SAG} 0 0 1 95 ${BOT} Z`} fill="#fff8f3" />
      {PANELS.map((p, i) => {
        const iw = p.w * 0.76;
        const ix = p.xc - iw / 2;
        const crest = 12 + 24 * p.front;
        const a = p.x0 + p.w * 0.08;
        const b = p.x1 - p.w * 0.08;
        return (
          <g key={i}>
            <path d={`M${a} ${p.t + 1} C ${a} ${p.t - crest * 0.5}, ${p.xc - p.w * 0.1} ${p.t - crest * 0.4}, ${p.xc} ${p.t - crest} C ${p.xc + p.w * 0.1} ${p.t - crest * 0.4}, ${b} ${p.t - crest * 0.5}, ${b} ${p.t + 1} Z`}
              fill="#fff8f3" stroke="url(#gold)" strokeWidth={1 + p.front * 1.5} />
            <circle cx={p.xc} cy={p.t - crest - 3} r={2 + p.front * 3} fill="url(#gold-ball)" />
            <rect x={ix} y={p.t + 9} width={iw} height={p.b - p.t - 18} rx={Math.min(14, iw * 0.2)} fill="#fff0f4" stroke="url(#gold)" strokeWidth={1 + p.front * 2} />
            <ellipse cx={p.xc} cy={(p.t + p.b) / 2} rx={iw * 0.3} ry={9} fill="#f7cadb" stroke="#e7bb5e" strokeWidth={0.6 + p.front} />
            <line x1={p.x0} y1={p.t - 2} x2={p.x0} y2={p.b + 2} stroke="url(#gold)" strokeWidth={2 + p.front * 2} />
          </g>
        );
      })}
      <line x1={PANELS[8].x1} y1={PANELS[8].t - 2} x2={PANELS[8].x1} y2={PANELS[8].b + 2} stroke="url(#gold)" strokeWidth="2" />
      <path d={`M95 ${TOP} A${R} ${SAG} 0 0 0 805 ${TOP} L805 ${BOT} A${R} ${SAG} 0 0 1 95 ${BOT} Z`} fill="url(#cyl-shade)" />
      <path d={`M95 ${BOT} A${R} ${SAG} 0 0 0 805 ${BOT}`} fill="none" stroke="url(#gold)" strokeWidth="4" />

      {/* lace fringe with bulbs */}
      {SCALLOPS.map((s, i) => (
        <g key={i}>
          <path d={`M${s.x - s.r} ${s.y + 1} a${s.r} ${s.r} 0 0 0 ${s.r * 2} 0 Z`} fill="#f6c6d6" stroke="#e7bb5e" strokeWidth="1" />
          <circle className="bulb" style={{ animationDelay: `${(i % 5) * 0.35}s` }} cx={s.x} cy={s.y + 1} r={1.2 + s.r * 0.28} />
        </g>
      ))}
    </svg>
  );
}
