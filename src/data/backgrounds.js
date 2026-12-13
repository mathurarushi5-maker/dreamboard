// Board backgrounds: gradients plus generated pattern tiles. `css` is used for swatches in the UI.
export const BACKGROUNDS = [
  { id: 'floss', name: 'Cotton candy', stops: ['#ffc2e2', '#e6d4ff', '#bfe3ff'], css: 'linear-gradient(160deg,#ffc2e2,#e6d4ff 55%,#bfe3ff)' },
  { id: 'strawberry-milk', name: 'Strawberry milk', stops: ['#fff1f7', '#ffc9e1'], css: 'linear-gradient(180deg,#fff1f7,#ffc9e1)' },
  { id: 'blue-raspberry', name: 'Blue raspberry', stops: ['#e8f5ff', '#a9d6ff'], css: 'linear-gradient(180deg,#e8f5ff,#a9d6ff)' },
  { id: 'lavender-haze', name: 'Lavender haze', stops: ['#f4edff', '#cdb8ff'], css: 'linear-gradient(180deg,#f4edff,#cdb8ff)' },
  { id: 'peach-fizz', name: 'Peach fizz', stops: ['#fff4e3', '#ffc7b8', '#ffb3d9'], css: 'linear-gradient(170deg,#fff4e3,#ffc7b8 55%,#ffb3d9)' },
  { id: 'sugar-dots', name: 'Sugar dots', stops: ['#fff8fc', '#fff8fc'], pattern: 'dots', ink: '#ffb3d9', css: 'radial-gradient(#ffb3d9 2.5px,transparent 3px) 0 0/22px 22px,#fff8fc' },
  { id: 'gingham', name: 'Picnic gingham', stops: ['#ffffff', '#ffffff'], pattern: 'gingham', ink: '#ffb3d9', css: 'repeating-linear-gradient(0deg,#ffb3d980 0 10px,transparent 10px 20px),repeating-linear-gradient(90deg,#ffb3d980 0 10px,transparent 10px 20px),#fff' },
  { id: 'grid', name: 'Dream journal', stops: ['#fbfaff', '#fbfaff'], pattern: 'grid', ink: '#cfc2ff', css: 'linear-gradient(#cfc2ff 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,#cfc2ff 1px,transparent 1px) 0 0/18px 18px,#fbfaff' },
  { id: 'midnight-wish', name: 'Midnight wish', stops: ['#2b1b4f', '#5b3b8c', '#d986c0'], pattern: 'stars', ink: '#fff5d6', css: 'radial-gradient(#fff5d6 1px,transparent 1.5px) 0 0/26px 30px,linear-gradient(180deg,#2b1b4f,#5b3b8c 60%,#d986c0)' },
];

export const BG_BY_ID = Object.fromEntries(BACKGROUNDS.map((b) => [b.id, b]));

const tiles = {};
export function patternTile(bg) {
  const key = `${bg.pattern}-${bg.ink}`;
  if (tiles[key]) return tiles[key];
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (bg.pattern === 'dots') {
    c.width = c.height = 44;
    ctx.fillStyle = bg.ink;
    ctx.beginPath(); ctx.arc(11, 11, 4.5, 0, Math.PI * 2); ctx.arc(33, 33, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (bg.pattern === 'gingham') {
    c.width = c.height = 60;
    ctx.globalAlpha = 0.45; ctx.fillStyle = bg.ink;
    ctx.fillRect(0, 0, 30, 60); ctx.fillRect(0, 0, 60, 30);
  } else if (bg.pattern === 'grid') {
    c.width = c.height = 40;
    ctx.strokeStyle = bg.ink; ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, 40, 40);
  } else if (bg.pattern === 'stars') {
    c.width = c.height = 220;
    ctx.fillStyle = bg.ink;
    let s = 7;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * 220, y = rnd() * 220, r = rnd() * 1.8 + 0.6;
      ctx.globalAlpha = 0.5 + rnd() * 0.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    [[50, 60], [170, 150]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x, y - 9); ctx.quadraticCurveTo(x, y, x + 9, y); ctx.quadraticCurveTo(x, y, x, y + 9);
      ctx.quadraticCurveTo(x, y, x - 9, y); ctx.quadraticCurveTo(x, y, x, y - 9); ctx.fill();
    });
  }
  tiles[key] = c;
  return c;
}
