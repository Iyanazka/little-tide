// Parametric fish sprites (32x16, facing right) + silhouettes for the encyclopedia.
import { makeCanvas, Pix, ramp, mix, shade, outline, addImage, rng, hashStr } from './painter.js';

const cache = {};

export function drawFish(art, seed = 1) {
  const [c, g] = makeCanvas(32, 16);
  const p = new Pix(g);
  const r = rng(seed);
  const len = art.len || 20, h = art.h || 8;
  const cx = 17, cy = 8, rx = len / 2, ry = h / 2;
  const bodyR = ramp(art.body), belly = art.belly || shade(art.body, 0.5), fin = art.fin || shade(art.body, -0.2);
  const finR = ramp(fin);
  const x0 = Math.round(cx - rx);
  // tail
  const tail = art.tail || 'fork';
  if (!art.eel) {
    for (let i = 0; i < 6; i++) {
      const spread = tail === 'round' ? Math.min(i, 3) + 1 : tail === 'fan' ? i + 1 : (i < 2 ? i + 1 : i + 1);
      for (let y = -spread; y <= spread; y++) {
        if (tail === 'fork' && i > 3 && Math.abs(y) < spread - 1) continue;
        p.px(x0 - i + 1, cy + y, Math.abs(y) > spread - 1 ? finR[1] : finR[2]);
      }
    }
  }
  // dorsal fin
  if (!art.eel) {
    const dh = art.dorsal || 3;
    for (let i = 0; i < Math.round(len * 0.45); i++) {
      const x = Math.round(cx - rx * 0.4 + i), hh = Math.round(dh * Math.sin((i / (len * 0.45)) * Math.PI));
      for (let y = 0; y < hh; y++) p.px(x, Math.round(cy - ry) - y, y === hh - 1 ? finR[3] : finR[2]);
    }
    // ventral fin
    for (let i = 0; i < 4; i++) p.px(cx + i - 2, Math.round(cy + ry) + (i < 2 ? 1 : 0), finR[1]);
  }
  // body
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      // tapered snout shape
      const taper = dx > 0.4 ? 1 + (dx - 0.4) * (art.pointy ? 1.4 : 0.6) : 1;
      if (dx * dx + (dy * taper) * (dy * taper) > 1) continue;
      const t = (dy + 1) / 2;
      let col = t < 0.22 ? bodyR[1] : t < 0.55 ? bodyR[2] : t < 0.72 ? mix(art.body, belly, 0.5) : belly;
      if (t < 0.1) col = bodyR[0];
      if (art.pattern === 'stripes' && Math.floor((x + 40) / 3) % 2 === 0 && t < 0.7) col = art.mark || bodyR[0];
      if (art.pattern === 'bands' && Math.floor((x + 40) / 5) % 2 === 0 && t < 0.8) col = art.mark || bodyR[0];
      if (art.pattern === 'line' && Math.abs(dy) < 0.18) col = art.mark || bodyR[4];
      if (art.pattern === 'scales' && (x + y) % 3 === 0 && t < 0.6) col = bodyR[3];
      if (art.pattern === 'gradient') col = mix(art.body, art.mark || belly, Math.max(0, Math.min(1, (dx + 1) / 2)));
      p.px(x, y, col);
    }
  }
  if (art.pattern === 'spots') for (let i = 0; i < Math.round(len / 3); i++) {
    const x = cx - rx * 0.6 + r() * rx * 1.3, y = cy - ry * 0.6 + r() * ry * 0.9;
    p.px(x, y, art.mark || bodyR[4]);
  }
  // highlight
  p.hline(Math.round(cx - rx * 0.3), Math.round(cy - ry + 1), Math.max(2, Math.round(rx * 0.6)), bodyR[4]);
  // eye
  const ex = Math.round(cx + rx * 0.58), ey = Math.round(cy - ry * 0.25);
  p.px(ex, ey, '#ffffff'); p.px(ex + 1, ey, '#1d1530'); p.px(ex, ey + 1, '#1d1530');
  // gill
  p.vline(Math.round(cx + rx * 0.35), Math.round(cy - ry * 0.3), Math.max(2, Math.round(ry * 0.9)), bodyR[1]);
  if (art.whiskers) { p.line(ex + 2, ey + 2, ex + 5, ey + 5, '#5a4a3a'); p.line(ex + 2, ey + 3, ex + 4, ey + 7, '#5a4a3a'); }
  if (art.sword) p.line(Math.round(cx + rx), cy, 31, cy - 1, '#c9d0d8');
  if (art.eel) { for (let x = Math.floor(cx - rx); x < cx + rx * 0.4; x++) p.px(x, Math.round(cy - ry) - 1, finR[2]); }
  outline(g, 0, 0, 32, 16, art.glow ? shade(art.glow, -0.3) : '#22192c');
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
    const [c, g] = makeCanvas(32, 16);
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#3a3048'; g.fillRect(0, 0, 32, 16);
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
  for (const f of fishList) {
    if (!scene.textures.exists('fish_' + f.id)) addImage(scene, 'fish_' + f.id, fishCanvas(f));
  }
}
