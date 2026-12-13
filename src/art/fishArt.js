// Parametric fish sprites (32x24, facing right) with distinct body shapes + silhouettes.
// Shapes: normal, long, eel, round, tall, ray, shark, seahorse, angler
import { makeCanvas, Pix, ramp, mix, shade, outline, addImage, rng, hashStr } from './painter.js';

export const FW = 32, FH = 24;
const cache = {};

function bodyFill(p, cx, cy, rx, ry, art, test) {
  const bodyR = ramp(art.body), belly = art.belly || shade(art.body, 0.5);
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (!test(dx, dy)) continue;
      const t = (dy + 1) / 2;
      let col = t < 0.12 ? bodyR[0] : t < 0.25 ? bodyR[1] : t < 0.55 ? bodyR[2] : t < 0.72 ? mix(art.body, belly, 0.5) : belly;
      if (art.pattern === 'stripes' && Math.floor((x + 40) / 3) % 2 === 0 && t < 0.7) col = art.mark || bodyR[0];
      if (art.pattern === 'bands' && Math.floor((x + 40) / 5) % 2 === 0 && t < 0.85) col = art.mark || bodyR[0];
      if (art.pattern === 'clown' && [cx - rx * 0.5, cx + rx * 0.25].some((bx) => Math.abs(x - bx) < 1.6)) col = '#ffffff';
      if (art.pattern === 'line' && Math.abs(dy) < 0.16) col = art.mark || bodyR[4];
      if (art.pattern === 'scales' && (x + y * 2) % 4 === 0 && t < 0.62) col = bodyR[3];
      if (art.pattern === 'gradient') col = mix(art.body, art.mark || belly, Math.max(0, Math.min(1, (dx + 1) / 2)));
      if (art.pattern === 'spots' && ((x * 7 + y * 13) % 11 === 0) && t < 0.7) col = art.mark || bodyR[4];
      if (art.pattern === 'mottled' && ((x * 5 + y * 3) % 7 < 2) && t < 0.75) col = art.mark || bodyR[1];
      p.px(x, y, col);
    }
  }
  return bodyR;
}

function eyeAt(p, x, y, big) {
  p.px(x, y, '#ffffff'); p.px(x + 1, y, '#1d1530'); p.px(x, y + 1, '#1d1530'); p.px(x + 1, y + 1, '#1d1530');
  if (big) { p.px(x - 1, y, '#ffffff'); p.px(x - 1, y + 1, '#ffffff'); p.px(x, y - 1, '#ffffff'); }
}

export function drawFish(art, seed = 1) {
  const [c, g] = makeCanvas(FW, FH);
  const p = new Pix(g);
  const r = rng(seed);
  const shape = art.shape || (art.eel ? 'eel' : art.pointy ? 'long' : 'normal');
  const fin = art.fin || shade(art.body, -0.2), finR = ramp(fin);
  const len = art.len || 20, h = art.h || 8;
  const cx = 17, cy = 12;

  if (shape === 'round') {
    const R = Math.min(9, h / 2 + 1);
    for (let i = 0; i < 4; i++) for (let y = -i - 1; y <= i + 1; y++) p.px(cx - R - 1 - i, cy + y, finR[2]);
    p.rect(cx - 2, cy - R - 2, 4, 2, finR[2]);
    bodyFill(p, cx, cy, R, R, art, (dx, dy) => dx * dx + dy * dy <= 1);
    if (art.spikes) for (let a = 0; a < 14; a++) { const an = a / 14 * Math.PI * 2; p.px(cx + Math.cos(an) * (R + 1), cy + Math.sin(an) * (R + 1), shade(art.body, -0.35)); }
    eyeAt(p, cx + Math.round(R * 0.45), cy - Math.round(R * 0.35), true);
    p.px(cx + R, cy + 1, shade(art.body, -0.5));
    p.hline(cx - 3, cy - R + 1, 4, shade(art.body, 0.5));
  } else if (shape === 'tall') {
    const rx = len / 2, ry = Math.min(10, h / 2);
    for (let i = 0; i < 9; i++) { const y0 = cy - ry - 4 + Math.round(i * 0.4); p.vline(cx - 2 - i, y0, Math.max(1, Math.round(ry * 0.9 - i * 0.7)), finR[2 + (i % 2)]); p.vline(cx - 2 - i, cy + Math.round(ry * 0.2), Math.max(1, Math.round(ry * 0.9 - i * 0.6) + 3), finR[1 + (i % 2)]); }
    for (let i = 0; i < 4; i++) p.vline(cx - rx - i, cy - 2 - i, 5 + i * 2, finR[2]);
    bodyFill(p, cx, cy, rx, ry, art, (dx, dy) => dx * dx + dy * dy <= 1);
    eyeAt(p, Math.round(cx + rx * 0.5), cy - 2);
    p.px(Math.round(cx + rx), cy + 1, shade(art.body, -0.5));
  } else if (shape === 'ray') {
    const rx = 12, ry = Math.min(10, h / 2 + 2);
    for (let i = 0; i < 12; i++) p.px(cx - rx - i, cy + Math.round(i * 0.15), finR[1]);
    bodyFill(p, cx, cy, rx, ry, art, (dx, dy) => Math.abs(dx) * 0.9 + Math.abs(dy) <= 1);
    for (let y = -ry + 2; y < ry - 1; y++) p.px(cx - Math.round(rx * 0.3), cy + y, shade(art.body, -0.2));
    eyeAt(p, cx + 5, cy - 3); eyeAt(p, cx + 5, cy + 2);
    if (art.mark) for (let i = 0; i < 7; i++) p.px(cx - 6 + r() * 12, cy - 5 + r() * 10, art.mark);
  } else if (shape === 'shark') {
    const rx = 13, ry = h / 2;
    p.line(cx - rx, cy, cx - rx - 4, cy - 6, finR[2]); p.line(cx - rx + 1, cy, cx - rx - 5, cy - 6, finR[2]); p.line(cx - rx, cy, cx - rx - 3, cy + 4, finR[1]);
    for (let i = 0; i < 6; i++) p.hline(cx - 3 + Math.round(i * 0.5), cy - ry - 6 + i, 6 - i, finR[2 - (i % 2)]);
    p.line(cx + 2, cy + ry - 1, cx - 2, cy + ry + 3, finR[1]);
    bodyFill(p, cx, cy, rx, ry, art, (dx, dy) => { const tp = dx > 0.2 ? 1 + (dx - 0.2) * 1.8 : dx < -0.5 ? 1 + (-dx - 0.5) * 2.2 : 1; return dx * dx + (dy * tp) ** 2 <= 1; });
    eyeAt(p, cx + 8, cy - 2);
    for (let i = 0; i < 3; i++) p.vline(cx + 4 - i * 2, cy - 1, 3, shade(art.body, -0.45));
  } else if (shape === 'seahorse') {
    const col = ramp(art.body);
    for (let y = 0; y < 16; y++) {
      const w = y < 4 ? 3 : y < 11 ? 4 - (y > 8 ? 1 : 0) : 2;
      const x = cx - 2 + Math.round(Math.sin(y / 5) * 2);
      p.rect(x, 3 + y, w, 1, y % 3 === 0 ? col[1] : col[2]); p.px(x, 3 + y, col[3]);
    }
    p.ellipse(cx - 4, 21, 2.5, 2, col[1]); p.px(cx - 4, 21, 'rgba(0,0,0,0)');
    p.rect(cx + 1, 4, 5, 2, col[2]); p.px(cx + 6, 5, col[1]);
    p.rect(cx - 1, 1, 3, 2, col[3]);
    p.rect(cx - 5, 8, 2, 5, finR[3]);
    eyeAt(p, cx, 4);
  } else if (shape === 'duck') {
    p.ellipse(cx - 1, cy + 3, 8, 5, art.body); p.ellipse(cx - 2, cy + 4, 6, 3, art.belly || art.body);
    p.ellipse(cx + 5, cy - 3, 4, 4, art.body); p.rect(cx + 8, cy - 3, 4, 2, art.fin); p.px(cx + 6, cy - 4, '#1d1530');
    p.line(cx - 9, cy + 1, cx - 6, cy - 2, art.body); p.hline(cx - 4, cy + 2, 5, shade(art.body, -0.2));
  } else if (shape === 'angler') {
    const R = 8;
    for (let i = 0; i < 4; i++) p.vline(cx - R - 1 - i, cy - 2 - i, 5 + 2 * i, finR[2]);
    bodyFill(p, cx, cy + 1, R + 1, R, art, (dx, dy) => dx * dx + dy * dy <= 1);
    p.hline(cx + 2, cy + 4, 7, '#1d1530'); for (let x = cx + 3; x < cx + 9; x += 2) { p.px(x, cy + 3, '#ffffff'); p.px(x + 1, cy + 5, '#ffffff'); }
    p.line(cx + 2, cy - R + 1, cx + 6, cy - R - 3, shade(art.body, -0.3)); p.line(cx + 6, cy - R - 3, cx + 9, cy - R - 1, shade(art.body, -0.3));
    p.ellipse(cx + 10, cy - R, 1.6, 1.6, art.glow || '#fff2a0'); p.px(cx + 10, cy - R - 1, '#ffffff');
    eyeAt(p, cx + 3, cy - 3, true);
  } else {
    // normal / long / eel
    const eel = shape === 'eel', pointy = shape === 'long';
    const rx = len / 2, ry = h / 2;
    const x0 = Math.round(cx - rx);
    if (!eel) {
      const tail = art.tail || 'fork';
      for (let i = 0; i < 6; i++) {
        const spread = tail === 'round' ? Math.min(i, 3) + 1 : i + 1;
        for (let y = -spread; y <= spread; y++) {
          if (tail === 'fork' && i > 3 && Math.abs(y) < spread - 1) continue;
          p.px(x0 - i + 1, cy + y, Math.abs(y) > spread - 1 ? finR[1] : finR[2]);
        }
      }
      const dh = art.dorsal || 3;
      for (let i = 0; i < Math.round(len * 0.45); i++) {
        const x = Math.round(cx - rx * 0.4 + i), hh = Math.round(dh * Math.sin((i / (len * 0.45)) * Math.PI));
        for (let y = 0; y < hh; y++) p.px(x, Math.round(cy - ry) - y, y === hh - 1 ? finR[3] : finR[2]);
      }
      for (let i = 0; i < 4; i++) p.px(cx + i - 2, Math.round(cy + ry) + (i < 2 ? 1 : 0), finR[1]);
    }
    bodyFill(p, cx, cy, rx, ry, art, (dx, dy) => { const taper = dx > 0.4 ? 1 + (dx - 0.4) * (pointy ? 1.4 : 0.6) : (eel && dx < -0.3 ? 1 + (-dx - 0.3) * 1.2 : 1); return dx * dx + (dy * taper) ** 2 <= 1; });
    const bodyR = ramp(art.body);
    p.hline(Math.round(cx - rx * 0.3), Math.round(cy - ry + 1), Math.max(2, Math.round(rx * 0.6)), bodyR[4]);
    const ex = Math.round(cx + rx * 0.58), ey = Math.round(cy - ry * 0.25);
    eyeAt(p, ex, ey);
    p.vline(Math.round(cx + rx * 0.35), Math.round(cy - ry * 0.3), Math.max(2, Math.round(ry * 0.9)), bodyR[1]);
    if (art.whiskers) { p.line(ex + 2, ey + 2, ex + 5, ey + 5, '#5a4a3a'); p.line(ex + 2, ey + 3, ex + 4, ey + 7, '#5a4a3a'); }
    if (art.sword) p.line(Math.round(cx + rx), cy, 31, cy - 1, '#c9d0d8');
    if (eel) for (let x = Math.floor(cx - rx); x < cx + rx * 0.4; x++) p.px(x, Math.round(cy - ry) - 1, finR[2]);
  }
  outline(g, 0, 0, FW, FH, art.glow ? shade(art.glow, -0.35) : '#22192c');
  return c;
}

export function fishCanvas(fish) {
  if (!cache[fish.id]) cache[fish.id] = drawFish(fish.art, hashStr(fish.id));
  return cache[fish.id];
}
export function fishSilhouette(fish) {
  const k = 'sil_' + fish.id;
  if (!cache[k]) {
    const src = fishCanvas(fish);
    const [c, g] = makeCanvas(FW, FH);
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#3a3048'; g.fillRect(0, 0, FW, FH);
    cache[k] = c;
  }
  return cache[k];
}
const urlCache = {};
export function fishURL(fish, sil = false) {
  const k = (sil ? 's_' : '') + fish.id;
  if (!urlCache[k]) urlCache[k] = (sil ? fishSilhouette(fish) : fishCanvas(fish)).toDataURL();
  return urlCache[k];
}
export function registerFishTextures(scene, fishList) {
  for (const f of fishList) if (!scene.textures.exists('fish_' + f.id)) addImage(scene, 'fish_' + f.id, fishCanvas(f));
}
