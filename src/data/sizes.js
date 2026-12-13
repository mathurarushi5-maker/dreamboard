export const BOARD_SHAPES = {
  tall: { label: 'Tall', hint: 'Phone & stories', w: 900, h: 1600 },
  wide: { label: 'Wide', hint: 'Desktop', w: 1600, h: 900 },
  square: { label: 'Square', hint: 'Instagram post', w: 1200, h: 1200 },
  a4: { label: 'A4', hint: 'Print', w: 1000, h: 1414 },
  poster: { label: 'Poster', hint: '2 : 3 print', w: 1000, h: 1500 },
};

export const EXPORT_SIZES = [
  { id: 'phone', label: 'Phone wallpaper', ratio: '9:16', w: 1080, h: 1920 },
  { id: 'desktop', label: 'Desktop wallpaper', ratio: '16:9', w: 1920, h: 1080 },
  { id: 'igpost', label: 'Instagram post', ratio: '1:1', w: 1080, h: 1080 },
  { id: 'igstory', label: 'Instagram story', ratio: '9:16', w: 1080, h: 1920 },
  { id: 'a4', label: 'A4 print', ratio: '300 dpi', w: 2480, h: 3508 },
  { id: 'poster', label: 'Poster', ratio: '2:3', w: 2400, h: 3600 },
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function periodLabel(board) {
  if (board.kind === 'yearly') return `${board.year}`;
  return `${MONTHS[board.month]} ${board.year}`;
}
