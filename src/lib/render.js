import Konva from 'konva';
import { backgroundConfigs } from '../components/BoardScene';
import { BOARD_SHAPES } from '../data/sizes';
import { loadImage } from './store';

// Renders the board's content into any output size.
// fit: everything visible, background extends to fill. fill: covers the frame, edges may crop.
export async function renderBoard(contentNode, board, W, H, mode = 'fit', mime = 'image/png') {
  const shape = BOARD_SHAPES[board.shape];
  const bw = shape.w, bh = shape.h;
  const s = mode === 'fill' ? Math.max(W / bw, H / bh) : Math.min(W / bw, H / bh);
  const sw = W / s, sh = H / s;

  const container = document.createElement('div');
  const stage = new Konva.Stage({ container, width: sw, height: sh });
  const layer = new Konva.Layer();
  stage.add(layer);

  const bgImage = board.bg?.image ? await loadImage(board.bg.image).catch(() => null) : null;
  for (const c of backgroundConfigs(board.bg, sw, sh, bgImage)) {
    const { kind, ...cfg } = c;
    layer.add(kind === 'image' ? new Konva.Image(cfg) : new Konva.Rect(cfg));
  }
  const content = contentNode.clone({ x: (sw - bw) / 2, y: (sh - bh) / 2, scaleX: 1, scaleY: 1 });
  layer.add(content);
  layer.draw();
  const url = stage.toDataURL({ pixelRatio: s, mimeType: mime, quality: 0.9 });
  stage.destroy();
  return url;
}

export function download(url, name) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
