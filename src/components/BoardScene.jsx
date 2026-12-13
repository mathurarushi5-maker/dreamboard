import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Group, Rect, Image as KImage, Text, Circle, Shape, Star } from 'react-konva';
import { loadImage } from '../lib/store';
import { BG_BY_ID, patternTile } from '../data/backgrounds';
import { STICKERS_BY_ID, svgUrl } from '../data/stickers';
import { TEXT_STYLES, BADGE_STYLES } from '../data/words';

export function useLoadedImage(src) {
  const [img, setImg] = useState(null);
  useEffect(() => {
    let live = true;
    if (!src) return;
    loadImage(src).then((i) => live && setImg(i)).catch(() => live && setImg(null));
    return () => { live = false; };
  }, [src]);
  return img;
}

// Pure description of a background so it can also be rebuilt imperatively for exports.
export function backgroundConfigs(bg, w, h, image) {
  if (bg?.image) {
    if (!image) return [{ kind: 'rect', width: w, height: h, fill: '#fff8fc' }];
    const crop = coverCrop(image.width, image.height, w, h);
    return [{ kind: 'image', image, width: w, height: h, crop }];
  }
  if (bg?.color) return [{ kind: 'rect', width: w, height: h, fill: bg.color }];
  const def = BG_BY_ID[bg?.id] || BG_BY_ID.floss;
  const stops = def.stops.flatMap((c, i) => [i / Math.max(1, def.stops.length - 1), c]);
  const out = [{
    kind: 'rect', width: w, height: h,
    fillLinearGradientStartPoint: { x: 0, y: 0 },
    fillLinearGradientEndPoint: { x: w * 0.35, y: h },
    fillLinearGradientColorStops: stops,
  }];
  if (def.pattern) {
    out.push({ kind: 'rect', width: w, height: h, fillPatternImage: patternTile(def), fillPatternRepeat: 'repeat', listening: false });
  }
  return out;
}

export function coverCrop(iw, ih, w, h) {
  const k = Math.max(w / iw, h / ih);
  const cw = w / k, ch = h / k;
  return { x: (iw - cw) / 2, y: (ih - ch) / 2, width: cw, height: ch };
}

export function BoardBackground({ bg, w, h, onClick }) {
  const image = useLoadedImage(bg?.image);
  return (
    <Group name="background" onMouseDown={onClick} onTouchStart={onClick}>
      {backgroundConfigs(bg, w, h, image).map((c, i) =>
        c.kind === 'image' ? <KImage key={i} {...c} /> : <Rect key={i} {...c} />
      )}
    </Group>
  );
}

const shadow = { shadowColor: '#7a3d6e', shadowOpacity: 0.22, shadowBlur: 18, shadowOffsetY: 8 };

function heartPath(ctx, w, h) {
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.92);
  ctx.bezierCurveTo(w * 0.1, h * 0.66, 0, h * 0.42, w * 0.02, h * 0.28);
  ctx.bezierCurveTo(w * 0.05, h * 0.06, w * 0.38, -h * 0.02, w / 2, h * 0.2);
  ctx.bezierCurveTo(w * 0.62, -h * 0.02, w * 0.95, h * 0.06, w * 0.98, h * 0.28);
  ctx.bezierCurveTo(w, h * 0.42, w * 0.9, h * 0.66, w / 2, h * 0.92);
  ctx.closePath();
}

function PhotoBody({ item, img }) {
  const { w, h, frame = 'polaroid' } = item;
  if (!img) return <Rect width={w} height={h} fill="#ffe3f1" cornerRadius={8} />;
  if (frame === 'polaroid') {
    const pad = w * 0.06, bottom = w * 0.2;
    return (
      <>
        <Rect width={w + pad * 2} height={h + pad + bottom} fill="#fffefc" cornerRadius={3} {...shadow} />
        <KImage image={img} x={pad} y={pad} width={w} height={h} crop={coverCrop(img.width, img.height, w, h)} />
        {item.caption ? (
          <Text text={item.caption} x={pad} y={h + pad + bottom * 0.18} width={w} align="center"
            fontFamily="Caveat" fontStyle="700" fontSize={bottom * 0.52} fill="#4a1942" />
        ) : null}
      </>
    );
  }
  if (frame === 'plain') {
    return <KImage image={img} width={w} height={h} crop={coverCrop(img.width, img.height, w, h)} {...shadow} />;
  }
  const s = frame === 'rounded' ? null : Math.min(w, h);
  const cw = s ?? w, ch = s ?? h;
  const clip = (ctx) => {
    if (frame === 'circle') { ctx.beginPath(); ctx.arc(cw / 2, ch / 2, cw / 2, 0, Math.PI * 2); ctx.closePath(); }
    else if (frame === 'heart') heartPath(ctx, cw, ch);
    else { ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, Math.min(cw, ch) * 0.1); ctx.closePath(); }
  };
  return (
    <>
      <Shape width={cw} height={ch} sceneFunc={(ctx, shape) => { clip(ctx._context); ctx.fillStrokeShape(shape); }}
        fill="#ffffff" stroke="#ffffff" strokeWidth={Math.max(8, cw * 0.035)} {...shadow} />
      <Group clipFunc={(ctx) => clip(ctx._context)}>
        <KImage image={img} width={cw} height={ch} crop={coverCrop(img.width, img.height, cw, ch)} />
      </Group>
    </>
  );
}

export function itemSize(item) {
  if (item.type === 'photo') {
    const { w, h, frame = 'polaroid' } = item;
    if (frame === 'polaroid') return { w: w * 1.12, h: h + w * 0.26 };
    if (frame === 'circle' || frame === 'heart') { const s = Math.min(w, h); return { w: s, h: s }; }
    return { w, h };
  }
  if (item.type === 'badge') return { w: 200, h: 200 };
  return { w: item.w, h: item.h };
}

function TextBody({ item, onMeasure }) {
  const st = TEXT_STYLES[item.style] || TEXT_STYLES.pill;
  const ref = useRef();
  const [dims, setDims] = useState({ w: 10, h: 10 });
  const text = st.upper ? item.text.toUpperCase() : item.text;
  const fontSize = st.size;
  const wrapW = item.text.length > 22 ? fontSize * (st.font === 'Sacramento' ? 7 : 9.5) : undefined;
  useLayoutEffect(() => {
    const n = ref.current;
    if (!n) return;
    const d = { w: n.width(), h: n.height() };
    setDims(d);
    onMeasure?.(d.w + st.pad * 2, d.h + st.pad * 2);
  }, [text, item.style, wrapW, item.color]);
  const W = dims.w + st.pad * 2, H = dims.h + st.pad * 2;
  const bg = item.bg || st.bg;
  return (
    <>
      {st.shape === 'pill' && <Rect width={W} height={H} cornerRadius={Math.min(H / 2, 60)} fill={bg} {...shadow} shadowOpacity={0.16} />}
      {st.shape === 'note' && (
        <>
          <Rect width={W} height={H} fill={bg} cornerRadius={4} {...shadow} shadowOpacity={0.16} />
          <Rect x={W / 2 - 50} y={-14} width={100} height={28} fill="#ffb3d9" opacity={0.75} rotation={-3} />
        </>
      )}
      {st.shape === 'ticket' && (
        <Shape width={W} height={H} fill={bg} {...shadow} shadowOpacity={0.16}
          sceneFunc={(ctx, shape) => {
            const r = Math.min(14, H * 0.22);
            ctx.beginPath();
            ctx.moveTo(8, 0); ctx.lineTo(W - 8, 0); ctx.quadraticCurveTo(W, 0, W, 8);
            ctx.lineTo(W, H / 2 - r); ctx.arc(W, H / 2, r, -Math.PI / 2, Math.PI / 2, true);
            ctx.lineTo(W, H - 8); ctx.quadraticCurveTo(W, H, W - 8, H);
            ctx.lineTo(8, H); ctx.quadraticCurveTo(0, H, 0, H - 8);
            ctx.lineTo(0, H / 2 + r); ctx.arc(0, H / 2, r, Math.PI / 2, -Math.PI / 2, true);
            ctx.lineTo(0, 8); ctx.quadraticCurveTo(0, 0, 8, 0);
            ctx.closePath(); ctx.fillStrokeShape(shape);
          }} />
      )}
      {st.shape === 'ticket' && (
        <Rect x={st.pad * 0.45} y={st.pad * 0.45} width={W - st.pad * 0.9} height={H - st.pad * 0.9}
          stroke="#ffffff" opacity={0.55} strokeWidth={2} dash={[6, 6]} cornerRadius={6} />
      )}
      <Text ref={ref} text={text} x={st.pad} y={st.pad} width={wrapW} align="center" lineHeight={1.15}
        fontFamily={st.font} fontStyle={st.weight || 'normal'} fontSize={fontSize}
        fill={item.color || st.fill} stroke={st.stroke} strokeWidth={st.strokeWidth || 0}
        fillAfterStrokeEnabled letterSpacing={st.upper ? 2 : 0} lineJoin="round"
        shadowColor={st.stroke ? '#7a3d6e' : undefined} shadowOpacity={st.stroke ? 0.2 : 0} shadowBlur={8} shadowOffsetY={4} />
    </>
  );
}

function BadgeBody({ item }) {
  const st = BADGE_STYLES[item.style] || BADGE_STYLES.bubblegum;
  const n = String(item.number);
  const size = n.length >= 4 ? 58 : 72;
  return (
    <>
      <Circle x={100} y={100} radius={92} fill={st.bg} stroke={st.ring} strokeWidth={9} {...shadow} />
      <Circle x={100} y={100} radius={76} stroke={st.ring} opacity={0.6} strokeWidth={2} dash={[3, 7]} />
      <Star x={100} y={32} numPoints={4} innerRadius={4} outerRadius={12} fill={st.ring} />
      <Text text={n} width={200} y={100 - size * 0.62} align="center" fontFamily="Shrikhand" fontSize={size} fill={st.fill} />
      <Text text={(item.meaning || '').toUpperCase()} width={150} x={25} y={130} align="center"
        fontFamily="Fredoka" fontStyle="600" fontSize={15} letterSpacing={1.5} fill={st.sub} />
    </>
  );
}

function ArtBody({ item }) {
  const src = item.src || (STICKERS_BY_ID[item.sticker] ? svgUrl(STICKERS_BY_ID[item.sticker].svg) : null);
  const img = useLoadedImage(src);
  return img ? <KImage image={img} width={item.w} height={item.h} /> : null;
}

function PhotoItemBody({ item }) {
  const img = useLoadedImage(item.src);
  return <PhotoBody item={item} img={img} />;
}

export function BoardItem({ item, interactive, onSelect, onChange }) {
  const [measured, setMeasured] = useState(null);
  const size = item.type === 'text' ? measured || { w: 0, h: 0 } : itemSize(item);
  const handlers = interactive
    ? {
        draggable: !item.locked,
        onMouseDown: () => onSelect(item.id),
        onTouchStart: () => onSelect(item.id),
        onDragEnd: (e) => onChange(item.id, { x: e.target.x(), y: e.target.y() }),
        onTransformEnd: (e) => {
          const n = e.target;
          onChange(item.id, { x: n.x(), y: n.y(), rotation: n.rotation(), scaleX: n.scaleX(), scaleY: n.scaleY() });
        },
      }
    : {};
  return (
    <Group
      id={item.id}
      name="item"
      x={item.x}
      y={item.y}
      rotation={item.rotation || 0}
      scaleX={item.scaleX || 1}
      scaleY={item.scaleY || 1}
      offsetX={size.w / 2}
      offsetY={size.h / 2}
      opacity={item.opacity ?? 1}
      {...handlers}
    >
      {item.type === 'photo' && <PhotoItemBody item={item} />}
      {item.type === 'art' && <ArtBody item={item} />}
      {item.type === 'badge' && <BadgeBody item={item} />}
      {item.type === 'text' && <TextBody item={item} onMeasure={(w, h) => setMeasured({ w, h })} />}
    </Group>
  );
}
