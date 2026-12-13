import { createStore, get, set, del, values } from 'idb-keyval';

const store = createStore('dreamboard', 'boards');

export async function listBoards() {
  const all = await values(store);
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export const getBoard = (id) => get(id, store);
export const saveBoard = (board) => set(board.id, { ...board, updatedAt: Date.now() }, store);
export const deleteBoard = (id) => del(id, store);

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const cache = new Map();
export function loadImage(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        if (!src.startsWith('data:')) img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          cache.delete(src);
          reject(new Error(`Could not load image`));
        };
        img.src = src;
      })
    );
  }
  return cache.get(src);
}

export function readFileAsDataURL(file, maxSide = 1600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That file isn’t an image we can use'));
      img.onload = () => {
        const k = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const isPng = file.type === 'image/png';
        resolve(c.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.88));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
