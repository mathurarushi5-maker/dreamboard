// Text sticker styles. Rendered with Konva so web fonts render on the board and in exports.
export const TEXT_STYLES = {
  pill: { label: 'Candy pill', font: 'Fredoka', size: 40, weight: '600', fill: '#4a1942', bg: '#ffc2e2', shape: 'pill', pad: 22 },
  bubble: { label: 'Bubble', font: 'Shrikhand', size: 58, fill: '#ffffff', stroke: '#ff5fa8', strokeWidth: 9, shape: 'none', pad: 6 },
  script: { label: 'Script', font: 'Sacramento', size: 84, fill: '#4a1942', shape: 'none', pad: 6 },
  note: { label: 'Paper note', font: 'Caveat', size: 46, weight: '700', fill: '#4a1942', bg: '#fffdf4', shape: 'note', pad: 26 },
  ticket: { label: 'Ticket', font: 'Fredoka', size: 34, weight: '600', fill: '#ffffff', bg: '#8f6bff', shape: 'ticket', pad: 24, upper: true },
  sky: { label: 'Sky label', font: 'Fredoka', size: 38, weight: '600', fill: '#1f3d6b', bg: '#bfe3ff', shape: 'pill', pad: 22 },
  serif: { label: 'Editorial', font: 'Gloock', size: 56, fill: '#4a1942', shape: 'none', pad: 6 },
};

export const BADGE_STYLES = {
  bubblegum: { bg: '#ff7ab8', ring: '#ffffff', fill: '#ffffff', sub: '#4a1942' },
  lilac: { bg: '#c7b2ff', ring: '#ffffff', fill: '#ffffff', sub: '#3a1f6e' },
  sky: { bg: '#9fd0ff', ring: '#ffffff', fill: '#ffffff', sub: '#1f3d6b' },
  gold: { bg: '#ffd36e', ring: '#ffffff', fill: '#7a4a00', sub: '#7a4a00' },
  midnight: { bg: '#2b1b4f', ring: '#ffd36e', fill: '#ffd36e', sub: '#ffe6f2' },
};

export const ANGEL_NUMBERS = [
  ['000', 'infinite potential', 'midnight'],
  ['111', 'new beginnings', 'bubblegum'],
  ['222', 'alignment', 'lilac'],
  ['333', 'guided & supported', 'sky'],
  ['444', 'protected', 'lilac'],
  ['555', 'big change', 'bubblegum'],
  ['666', 'balance', 'sky'],
  ['777', 'luck & miracles', 'gold'],
  ['888', 'abundance', 'gold'],
  ['999', 'new chapter', 'midnight'],
  ['1111', 'make a wish', 'bubblegum'],
  ['1212', 'stay positive', 'sky'],
].map(([number, meaning, style]) => ({ number, meaning, style }));

export const WORD_CATEGORIES = [
  {
    name: 'Manifestation',
    items: [
      ['It’s already mine', 'bubble'],
      ['I am a magnet for miracles', 'pill'],
      ['Abundance flows to me', 'script'],
      ['Main character energy', 'ticket'],
      ['Soft life era', 'bubble'],
      ['Thank you, universe', 'script'],
      ['Manifesting…', 'pill'],
      ['Trust the timing', 'note'],
      ['Booked & blessed', 'ticket'],
      ['Glow up loading', 'sky'],
      ['Her era', 'bubble'],
      ['Rich in love', 'script'],
      ['I am so lucky', 'pill'],
      ['Everything is working out for me', 'note'],
    ],
  },
  {
    name: 'Quotes',
    items: [
      ['What you seek is seeking you. — Rumi', 'note'],
      ['Dream it. Wish it. Do it.', 'serif'],
      ['The best is yet to come', 'script'],
      ['Little by little, a little becomes a lot', 'note'],
      ['Bloom where you are planted', 'serif'],
      ['She believed she could, so she did', 'note'],
      ['Protect your peace', 'sky'],
      ['Say yes to new adventures', 'pill'],
      ['Healing, not hiding', 'serif'],
      ['Be the energy you want to attract', 'note'],
    ],
  },
  {
    name: 'Headings',
    items: [
      ['Goals', 'bubble'],
      ['Travel', 'ticket'],
      ['Love', 'script'],
      ['Health', 'sky'],
      ['Money', 'ticket'],
      ['Career', 'pill'],
      ['Self-care', 'script'],
      ['Friends', 'bubble'],
      ['Home', 'serif'],
    ],
  },
].map((c) => ({ ...c, items: c.items.map(([text, style]) => ({ text, style })) }));

export const CANVAS_FONTS = ['Fredoka', 'Shrikhand', 'Sacramento', 'Caveat', 'Gloock', 'Nunito'];
