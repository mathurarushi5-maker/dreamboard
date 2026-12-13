// Hand-authored die-cut sticker art. Each sticker is an SVG string rendered as an image.

const outline = `<filter id="o" x="-25%" y="-25%" width="150%" height="150%">
<feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="d"/>
<feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/>
<feOffset in="d" dx="0" dy="2" result="sd"/><feFlood flood-color="#7a3d6e" flood-opacity=".18"/><feComposite in2="sd" operator="in" result="s"/>
<feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

const wrap = (body, vb = '0 0 100 100') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${outline}</defs><g filter="url(#o)">${body}</g></svg>`;

const shine = (cx, cy, rx = 7, ry = 4, rot = -30) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".7" transform="rotate(${rot} ${cx} ${cy})"/>`;

const art = {
  heart: (c = '#ff7ab8') =>
    `<path d="M50 86C20 66 9 50 9 34 9 20 19 11 31 11c9 0 15 5 19 12 4-7 10-12 19-12 12 0 22 9 22 23 0 16-11 32-41 52z" fill="${c}"/>${shine(28, 28)}`,
  star: (c = '#ffd36e') =>
    `<polygon points="50,8 61,37 93,38 68,58 77,90 50,72 23,90 32,58 7,38 39,37" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>${shine(42, 30, 5, 3)}`,
  sparkle: (c = '#c7b2ff') =>
    `<path d="M50 6C54 36 64 46 94 50 64 54 54 64 50 94 46 64 36 54 6 50 36 46 46 36 50 6z" fill="${c}"/><path d="M50 30c1.5 12 6 17 18 20-12 2-16.5 7-18 20-1.5-13-6-18-18-20 12-3 16.5-8 18-20z" fill="#fff" opacity=".55"/>`,
  moon: (c = '#ffe08a') =>
    `<path d="M60 9A41 41 0 1 0 91 64 33 33 0 1 1 60 9z" fill="${c}"/><circle cx="34" cy="58" r="4" fill="#000" opacity=".08"/><circle cx="44" cy="76" r="3" fill="#000" opacity=".08"/>${shine(30, 34, 6, 3, -60)}`,
  cloud: () =>
    `<path d="M28 74C14 74 8 64 10 56c2-9 10-13 17-12 1-12 11-20 23-19 11 1 18 8 20 17 10-2 20 5 20 16 0 10-8 16-18 16z" fill="#eaf6ff" stroke="#9ccbf2" stroke-width="2.5"/><path d="M22 64c3 3 8 4 12 2" stroke="#9ccbf2" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  butterfly: (c = '#b9a3ff', c2 = '#ff9ccc') =>
    `<path d="M50 50C40 18 9 14 12 35c2 14 19 19 38 15z" fill="${c}"/><path d="M50 50C60 18 91 14 88 35c-2 14-19 19-38 15z" fill="${c}"/><path d="M50 52c-14 4-28 18-20 30 8 8 18-10 20-30z" fill="${c2}"/><path d="M50 52c14 4 28 18 20 30-8 8-18-10-20-30z" fill="${c2}"/><rect x="47" y="34" width="6" height="40" rx="3" fill="#5a2a52"/><path d="M48 35c-4-9-9-13-14-14M52 35c4-9 9-13 14-14" stroke="#5a2a52" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="26" cy="32" r="5" fill="#fff" opacity=".6"/><circle cx="74" cy="32" r="5" fill="#fff" opacity=".6"/>`,
  bow: (c = '#ff8fc4') =>
    `<path d="M46 52 31 88l11-6 7 8 2-36z" fill="${c}" opacity=".85"/><path d="M54 52l15 36-11-6-7 8-2-36z" fill="${c}" opacity=".85"/><path d="M50 46C36 28 12 26 12 44s24 16 38 6z" fill="${c}"/><path d="M50 46c14-18 38-20 38-2S64 60 50 50z" fill="${c}"/><circle cx="50" cy="48" r="9" fill="${c}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>${shine(24, 40, 6, 3)}${shine(70, 40, 6, 3)}`,
  cherry: () =>
    `<path d="M34 64C40 40 52 24 70 14M66 66C64 44 66 28 70 14" stroke="#5c8a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M70 14c10-6 20-4 22 2-8 6-18 6-22-2z" fill="#7cc36a"/><circle cx="32" cy="72" r="16" fill="#ff4f7b"/><circle cx="66" cy="74" r="16" fill="#ff4f7b"/>${shine(26, 66, 5, 3)}${shine(60, 68, 5, 3)}`,
  strawberry: () =>
    `<path d="M50 92C26 80 16 58 20 42c4-12 20-14 30-10 10-4 26-2 30 10 4 16-6 38-30 50z" fill="#ff5f86"/><path d="M28 34c6-10 16-12 22-6 6-6 16-4 22 6-8 2-14 2-22-2-8 4-14 4-22 2z" fill="#6cc46a"/><g fill="#ffe6a8">${[
      [36, 48], [50, 46], [64, 48], [42, 60], [58, 60], [50, 72], [34, 62], [66, 62],
    ].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="3"/>`).join('')}</g>`,
  daisy: (c = '#ffffff') =>
    `${Array.from({ length: 10 }, (_, i) => `<ellipse cx="50" cy="24" rx="9" ry="20" fill="${c}" stroke="#ffc0dd" stroke-width="2" transform="rotate(${i * 36} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="13" fill="#ffd36e"/>`,
  rainbow: () =>
    `<path d="M12 74a38 38 0 0 1 76 0" stroke="#ff9ccc" stroke-width="9" fill="none"/><path d="M21 74a29 29 0 0 1 58 0" stroke="#ffd98a" stroke-width="9" fill="none"/><path d="M30 74a20 20 0 0 1 40 0" stroke="#9fe0c8" stroke-width="9" fill="none"/><path d="M39 74a11 11 0 0 1 22 0" stroke="#a9cfff" stroke-width="9" fill="none"/><ellipse cx="16" cy="78" rx="13" ry="8" fill="#fff" stroke="#d7e9f7" stroke-width="2"/><ellipse cx="84" cy="78" rx="13" ry="8" fill="#fff" stroke="#d7e9f7" stroke-width="2"/>`,
  sun: () =>
    `${Array.from({ length: 12 }, (_, i) => `<polygon points="50,4 55,18 45,18" fill="#ffb347" transform="rotate(${i * 30} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="26" fill="#ffd36e"/><circle cx="41" cy="47" r="2.5" fill="#7a3d2a"/><circle cx="59" cy="47" r="2.5" fill="#7a3d2a"/><path d="M42 57c4 5 12 5 16 0" stroke="#7a3d2a" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="36" cy="55" r="4" fill="#ff8fa8" opacity=".6"/><circle cx="64" cy="55" r="4" fill="#ff8fa8" opacity=".6"/>`,
  shootingStar: () =>
    `<path d="M12 84 52 48M8 70 44 40M24 92 58 58" stroke="#ffb3d9" stroke-width="5" stroke-linecap="round"/><polygon points="68,10 75,28 94,29 79,41 84,60 68,49 52,60 57,41 42,29 61,28" fill="#ffd36e" stroke="#ffd36e" stroke-width="4" stroke-linejoin="round"/>`,
  planet: () =>
    `<circle cx="50" cy="50" r="24" fill="#c7b2ff"/><path d="M30 42c10 4 30 4 40 0M28 54c12 4 32 4 44 0" stroke="#a88df0" stroke-width="3" fill="none"/><ellipse cx="50" cy="52" rx="44" ry="12" fill="none" stroke="#ff9ccc" stroke-width="5" transform="rotate(-14 50 52)"/>${shine(40, 36, 6, 3)}`,
  clover: () =>
    `${[0, 90, 180, 270].map((r) => `<path d="M50 50C36 46 26 36 30 26c3-8 13-8 20 0 7-8 17-8 20 0 4 10-6 20-20 24z" fill="#7cd49a" transform="rotate(${r} 50 50) translate(0 -2)"/>`).join('')}<path d="M52 54c6 14 14 24 24 30" stroke="#4fa56c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  coin: () =>
    `<circle cx="50" cy="50" r="38" fill="#ffd36e"/><circle cx="50" cy="50" r="30" fill="none" stroke="#f0b23c" stroke-width="3"/><path d="M60 36c-3-4-8-6-12-6-7 0-12 4-12 9 0 12 25 7 25 20 0 6-6 10-13 10-5 0-10-2-13-6M49 24v52" stroke="#c78a1c" stroke-width="5" fill="none" stroke-linecap="round"/>${shine(32, 30, 7, 3)}`,
  crown: () =>
    `<path d="M14 74 10 30l22 18 18-28 18 28 22-18-4 44z" fill="#ffd36e" stroke="#ffd36e" stroke-width="4" stroke-linejoin="round"/><rect x="14" y="72" width="72" height="12" rx="3" fill="#f0b23c"/><circle cx="50" cy="60" r="6" fill="#ff7ab8"/><circle cx="30" cy="62" r="4.5" fill="#a9cfff"/><circle cx="70" cy="62" r="4.5" fill="#a9cfff"/>`,
  crystal: () =>
    `<polygon points="50,8 78,32 64,92 36,92 22,32" fill="#d9c8ff"/><polygon points="50,8 62,32 50,92 38,32" fill="#c0a8ff"/><path d="M22 32h56" stroke="#fff" stroke-width="2" opacity=".7"/><polygon points="50,8 38,32 22,32" fill="#efe6ff"/>`,
  evilEye: () =>
    `<circle cx="50" cy="50" r="40" fill="#2f6fd6"/><circle cx="50" cy="50" r="29" fill="#fff"/><circle cx="50" cy="50" r="19" fill="#7cc4ff"/><circle cx="50" cy="50" r="9" fill="#1b2140"/>${shine(42, 42, 4, 2.5)}`,
  ring: () =>
    `<circle cx="50" cy="62" r="26" fill="none" stroke="#ffd36e" stroke-width="7"/><polygon points="50,14 64,26 50,42 36,26" fill="#dff1ff" stroke="#9ccbf2" stroke-width="2"/><path d="M36 26h28M50 14v28" stroke="#9ccbf2" stroke-width="1.5"/>`,
  house: () =>
    `<path d="M14 48 50 16l36 32" fill="#ff8fc4" stroke="#ff8fc4" stroke-width="6" stroke-linejoin="round"/><rect x="22" y="44" width="56" height="42" rx="3" fill="#fff4f9"/><rect x="44" y="60" width="13" height="26" rx="2" fill="#c7b2ff"/><rect x="28" y="54" width="11" height="11" rx="2" fill="#a9cfff"/><rect x="62" y="54" width="11" height="11" rx="2" fill="#a9cfff"/><path d="M42 38c0-5 8-5 8 0 0-5 8-5 8 0 0 5-8 9-8 9s-8-4-8-9z" fill="#ff4f7b"/>`,
  plane: () =>
    `<polygon points="8,48 92,14 64,88 48,60" fill="#fff" stroke="#9ccbf2" stroke-width="3" stroke-linejoin="round"/><polygon points="48,60 92,14 56,74" fill="#dbeeff"/><path d="M6 80c8-4 14-10 20-8" stroke="#ff9ccc" stroke-width="3" fill="none" stroke-dasharray="4 5" stroke-linecap="round"/>`,
  lips: () =>
    `<path d="M10 50c12-14 24-22 32-16 4 3 6 3 8 0 2 3 4 3 8 0 8-6 20 2 32 16-14 20-30 28-40 28S24 70 10 50z" fill="#ff4f7b"/><path d="M14 50c20 6 52 6 72 0" stroke="#c42e58" stroke-width="2.5" fill="none"/>${shine(36, 62, 7, 2.5, 0)}`,
};

const tape = (fill, pattern) => {
  const steps = 11;
  const left = Array.from({ length: steps + 1 }, (_, i) => `${i % 2 ? 2 : 7} ${(i * 44) / steps}`);
  const right = Array.from({ length: steps + 1 }, (_, i) => `${i % 2 ? 168 : 163} ${44 - (i * 44) / steps}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 44"><defs>${pattern}</defs><path d="M${left.join(' L')} L${right.join(' L')} Z" fill="${fill}" opacity=".9"/></svg>`;
};

const tapes = {
  tapePink: tape('url(#p)', '<pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#ffc2e2"/><rect width="6" height="14" fill="#ffe3f1"/></pattern>'),
  tapeBlue: tape('url(#p)', '<pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#bfe3ff"/><circle cx="6" cy="6" r="2.2" fill="#fff"/></pattern>'),
  tapeGingham: tape('url(#p)', '<pattern id="p" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><rect width="8" height="16" fill="#ffb3d9" opacity=".55"/><rect width="16" height="8" fill="#ffb3d9" opacity=".55"/></pattern>'),
  tapeLilac: tape('url(#p)', '<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#e2d6ff"/><path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z" fill="#fff"/></pattern>'),
};

const S = (id, name, svg, w = 160, h = 160) => ({ id, name, svg, w, h });

export const STICKER_CATEGORIES = [
  {
    name: 'Sweet',
    stickers: [
      S('heart-pink', 'Pink heart', wrap(art.heart('#ff7ab8'))),
      S('heart-red', 'Red heart', wrap(art.heart('#ff4f7b'))),
      S('heart-lilac', 'Lilac heart', wrap(art.heart('#c7b2ff'))),
      S('bow', 'Bow', wrap(art.bow('#ff8fc4'))),
      S('bow-blue', 'Blue bow', wrap(art.bow('#8fc8ff'))),
      S('cherry', 'Cherries', wrap(art.cherry())),
      S('strawberry', 'Strawberry', wrap(art.strawberry())),
      S('daisy', 'Daisy', wrap(art.daisy())),
      S('butterfly', 'Butterfly', wrap(art.butterfly())),
      S('butterfly-blue', 'Blue butterfly', wrap(art.butterfly('#9fd0ff', '#c7b2ff'))),
      S('cloud', 'Cloud', wrap(art.cloud())),
      S('rainbow', 'Rainbow', wrap(art.rainbow())),
      S('lips', 'Kiss', wrap(art.lips())),
    ],
  },
  {
    name: 'Celestial',
    stickers: [
      S('star-gold', 'Gold star', wrap(art.star('#ffd36e'))),
      S('star-pink', 'Pink star', wrap(art.star('#ff9ccc'))),
      S('sparkle-lilac', 'Sparkle', wrap(art.sparkle('#c7b2ff'))),
      S('sparkle-pink', 'Pink sparkle', wrap(art.sparkle('#ff9ccc'))),
      S('sparkle-blue', 'Blue sparkle', wrap(art.sparkle('#9fd0ff'))),
      S('moon', 'Moon', wrap(art.moon())),
      S('sun', 'Sunshine', wrap(art.sun())),
      S('shooting-star', 'Shooting star', wrap(art.shootingStar())),
      S('planet', 'Planet', wrap(art.planet())),
    ],
  },
  {
    name: 'Luck & Abundance',
    stickers: [
      S('clover', 'Four-leaf clover', wrap(art.clover())),
      S('coin', 'Money', wrap(art.coin())),
      S('crown', 'Crown', wrap(art.crown())),
      S('crystal', 'Crystal', wrap(art.crystal())),
      S('evil-eye', 'Evil eye', wrap(art.evilEye())),
      S('ring', 'Ring', wrap(art.ring())),
      S('house', 'Dream home', wrap(art.house())),
      S('plane', 'Travel', wrap(art.plane())),
    ],
  },
  {
    name: 'Washi tape',
    stickers: Object.entries(tapes).map(([id, svg]) =>
      S(id, id.replace('tape', '') + ' tape', svg, 220, 57)
    ),
  },
];

export const STICKERS_BY_ID = Object.fromEntries(
  STICKER_CATEGORIES.flatMap((c) => c.stickers).map((s) => [s.id, s])
);

export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
