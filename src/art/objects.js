// Procedural environment props. Each object type declares size, frames, blocking footprint
// (in tiles around its anchor tile) and optional light sources. Generated per map + season.
import { makeCanvas, Pix, rng, ramp, shade, mix, outline, groundShadow, addSheet, hashStr } from './painter.js';
import { biome } from './palettes.js';
import { FURNITURE } from '../data/items.js';

const OL = '#22192c';

function sway(src, w, h, frames, rows) {
  // Build N-frame sheet where the top `rows` pixels shift by 1px on alternate frames.
  const [c, g] = makeCanvas(w * frames, h);
  for (let f = 0; f < frames; f++) {
    const dx = f % 2 === 1 ? 1 : 0;
    g.drawImage(src, 0, rows, w, h - rows, f * w, rows, w, h - rows);
    g.drawImage(src, 0, 0, w, rows, f * w + dx, 0, w, rows);
  }
  return c;
}

function leafRamp(b, r) {
  if (b.season === 2 && b.autumnLeaves) return ramp(b.autumnLeaves[(r() * b.autumnLeaves.length) | 0]);
  return ramp(r() < 0.5 ? b.leafS : b.leaf2S);
}

function trunk(p, x, y, w, h, col) {
  const rm = ramp(col);
  p.rect(x, y, w, h, rm[2]);
  p.vline(x, y, h, rm[3]); p.vline(x + w - 1, y, h, rm[1]);
  p.px(x - 1, y + h - 1, rm[1]); p.px(x + w, y + h - 1, rm[1]);
  for (let i = 2; i < h; i += 4) p.px(x + 1 + (i % 3), y + i, rm[1]);
}

const DRAW = {
  oak(g, p, b, r) {
    const bare = b.season === 3;
    trunk(p, 13, 30, 6, 16, b.trunk);
    p.line(12, 45, 10, 46, b.trunk); p.line(19, 45, 21, 46, b.trunk);
    if (bare) {
      const tc = shade(b.trunk, -0.1);
      p.line(16, 32, 8, 16, tc); p.line(16, 30, 24, 14, tc); p.line(16, 30, 16, 8, tc);
      p.line(10, 20, 5, 15, tc); p.line(22, 18, 27, 12, tc); p.line(16, 14, 12, 6, tc);
      for (let i = 0; i < 14; i++) p.px(6 + r() * 20, 6 + r() * 20, '#f2f6fa');
      return;
    }
    const rm = leafRamp(b, r);
    for (const [x, y, rx, ry] of [[16, 23, 12, 9], [8, 24, 7, 6], [24, 24, 7, 6], [16, 14, 10, 8], [10, 16, 6, 6], [22, 16, 6, 6], [16, 7, 7, 5]]) p.blob(x, y, rx, ry, rm, r, { noise: 0.55 });
    // leaf clusters: small highlight arcs and shadow pockets
    for (let i = 0; i < 16; i++) { const x = 6 + r() * 20, y = 4 + r() * 22; p.px(x, y, rm[4]); p.px(x + 1, y, rm[3]); p.px(x, y + 1, rm[3]); }
    for (let i = 0; i < 10; i++) { const x = 6 + r() * 20, y = 16 + r() * 12; p.px(x, y, rm[0]); }
    if (b.season === 1 && r() < 0.5) for (let i = 0; i < 6; i++) { const x = 7 + r() * 18, y = 12 + r() * 14; p.px(x, y, '#e0453a'); p.px(x, y - 1, '#ff8a7a'); }
    if (b.season === 0 && r() < 0.6) for (let i = 0; i < 8; i++) p.px(7 + r() * 18, 6 + r() * 18, '#ffd2e6');
  },
  pine(g, p, b, r) {
    trunk(p, 14, 38, 4, 9, b.trunk);
    const rm = ramp(mix(b.leaf2, '#1f5a44', 0.3));
    const tiers = [[16, 38, 13], [16, 29, 11], [16, 20, 9], [16, 12, 6]];
    for (const [cx, by, hw] of tiers) {
      for (let y = 0; y < 13; y++) {
        const w = Math.round(hw * (y / 12));
        for (let x = -w; x <= w; x++) {
          const t = (x + w) / (2 * w + 1);
          const c = t < 0.3 ? rm[3] : t < 0.7 ? rm[2] : rm[1];
          p.px(cx + x, by - 12 + y, y === 12 ? rm[0] : c);
        }
      }
      if (b.season === 3) for (let x = -3; x <= 3; x++) p.px(cx + x, by - 12 + Math.abs(x) + 1, '#f4f8fc');
    }
    p.px(16, 1, rm[4]);
  },
  palm(g, p, b, r) {
    const tc = ramp(b.trunk);
    for (let i = 0; i < 26; i++) {
      const x = 15 + Math.round(Math.sin(i / 9) * 3), y = 46 - i;
      p.rect(x, y, 4, 1, i % 3 === 0 ? tc[1] : tc[2]); p.px(x, y, tc[3]);
    }
    const lr = ramp(b.leafS);
    const fr = [[-14, 2], [14, 3], [-10, 10], [11, 9], [-3, -6], [6, -5]];
    for (const [dx, dy] of fr) {
      for (let s = 0; s <= 12; s++) {
        const t = s / 12, x = 18 + dx * t, y = 18 + dy * t + Math.sin(t * Math.PI) * -3 + t * t * 4;
        p.px(x, y, lr[2]); p.px(x, y + 1, lr[1]);
        if (s % 2 === 0) { p.px(x, y + 2, lr[1]); p.px(x + (dx > 0 ? -1 : 1), y - 1, lr[3]); }
      }
    }
    p.ellipse(17, 20, 2, 2, '#6a4a2a'); p.ellipse(20, 21, 2, 2, '#7a5a32'); p.px(16, 19, '#a07a4a');
  },
  birch(g, p, b, r) {
    const tc = '#efe9dc';
    p.rect(14, 26, 4, 21, tc); p.vline(17, 26, 21, '#c9c0b0');
    for (let y = 28; y < 46; y += 3) p.rect(14 + (y % 2), y, 2, 1, '#3a3438');
    if (b.season === 3) { p.line(16, 28, 10, 14, '#c9c0b0'); p.line(16, 26, 22, 12, '#c9c0b0'); return; }
    const rm = leafRamp(b, r);
    p.blob(16, 18, 9, 11, rm, r, { noise: 0.6 });
    p.blob(11, 22, 5, 6, rm, r, { noise: 0.6 });
    p.blob(21, 21, 5, 6, rm, r, { noise: 0.6 });
  },
  bush(g, p, b, r) {
    const rm = b.season === 3 ? ramp('#cfd9df') : leafRamp(b, r);
    p.blob(8, 9, 7, 5, rm, r, { noise: 0.5 });
    p.blob(5, 9, 4, 4, rm, r); p.blob(11, 9, 4, 4, rm, r);
    if (b.season < 2) for (let i = 0; i < 3; i++) p.px(3 + r() * 10, 6 + r() * 6, b.flowers[(r() * b.flowers.length) | 0]);
  },
  rock(g, p, b, r) {
    const rm = ramp(b.stone);
    p.blob(8, 8, 7, 5, rm, r, { noise: 0.3 });
    p.px(5, 6, rm[4]);
    if (b.season === 3) p.rect(4, 4, 8, 2, '#f2f6fa');
    else if (r() < 0.5) { p.px(10, 5, b.darkS); p.px(11, 5, b.grassS); }
  },
  boulder(g, p, b, r) {
    const rm = ramp(b.stone);
    p.blob(16, 14, 14, 9, rm, r, { noise: 0.3 });
    p.blob(10, 15, 7, 6, rm, r);
    p.line(18, 8, 21, 15, rm[1]);
    if (b.season === 3) { p.rect(8, 6, 16, 2, '#f2f6fa'); p.rect(10, 5, 10, 1, '#ffffff'); }
    else { p.rect(6, 9, 4, 2, b.darkS); p.px(7, 8, b.grassS); }
  },
  flowers(g, p, b, r, f) {
    if (b.season === 3) { p.rect(5, 12, 6, 2, '#e8eef4'); p.px(7, 11, '#c9d3dc'); return; }
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 3 + (r() * 2 | 0), h = 4 + (r() * 4 | 0), c = b.flowers[(r() * b.flowers.length) | 0];
      const sx = f === 1 ? 1 : 0;
      p.vline(x, 15 - h, h, shade(b.leafS, -0.2));
      p.px(x + sx, 14 - h, c); p.px(x + sx - 1, 14 - h, c); p.px(x + sx + 1, 14 - h, c); p.px(x + sx, 13 - h, c);
      p.px(x + sx, 14 - h, '#fff6c0');
    }
  },
  tallgrass(g, p, b, r, f) {
    const rm = ramp(b.season === 3 ? '#b9c4b6' : b.grassS);
    for (let i = 0; i < 7; i++) {
      const x = 1 + i * 2, h = 6 + (r() * 6 | 0), lean = f === 1 ? 1 : 0;
      for (let y = 0; y < h; y++) p.px(x + (y > h / 2 ? lean : 0), 15 - y, y > h - 3 ? rm[3] : i % 2 ? rm[1] : rm[2]);
    }
  },
  reeds(g, p, b, r, f) {
    const rm = ramp(b.season === 2 ? '#b0a050' : '#6a9a4a');
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 3, h = 10 + (r() * 7 | 0), lean = f === 1 && i % 2 ? 1 : 0;
      for (let y = 0; y < h; y++) p.px(x + (y > h * 0.6 ? lean : 0), 19 - y, rm[1 + (i % 2)]);
      if (i % 2 === 0) p.rect(x - 1 + lean, 19 - h, 2, 4, '#6a4028');
    }
  },
  mushroom(g, p, b, r) {
    const glow = b.glowShroom;
    const cap = glow ? '#6ad8ff' : '#d9453a';
    for (const [x, y, s] of [[5, 12, 3], [11, 13, 2]]) {
      p.rect(x - 1, y - 1, 2, 4, '#efe4d0');
      p.ellipse(x, y - 2, s + 1, s * 0.7 + 1, cap);
      p.px(x - 1, y - 3, '#ffffff'); p.px(x + 1, y - 2, '#ffffff');
    }
  },
  stump(g, p, b, r) {
    const rm = ramp(b.trunk);
    p.rect(3, 6, 10, 7, rm[2]); p.vline(3, 6, 7, rm[3]); p.vline(12, 6, 7, rm[1]);
    p.ellipse(8, 6, 5, 2.5, '#d9b07a'); p.ellipse(8, 6, 3, 1.5, '#b88a5a'); p.px(8, 6, '#d9b07a');
  },
  log(g, p, b, r) {
    const rm = ramp(b.trunk);
    p.rect(3, 4, 26, 8, rm[2]); p.hline(3, 4, 26, rm[3]); p.hline(3, 11, 26, rm[0]);
    for (let x = 6; x < 26; x += 5) p.px(x, 7, rm[1]);
    p.ellipse(28, 8, 3, 4, '#d9b07a'); p.ellipse(28, 8, 1.5, 2, '#9a6a42');
    p.ellipse(4, 8, 3, 4, '#2a1f24');
    p.px(14, 3, b.darkS); p.px(15, 3, b.grassS); p.px(20, 3, b.darkS);
  },
  fence(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(0, 6, 16, 2, rm[2]); p.rect(0, 10, 16, 2, rm[2]); p.hline(0, 6, 16, rm[3]); p.hline(0, 10, 16, rm[3]);
    for (const x of [1, 12]) { p.rect(x, 3, 3, 12, rm[2]); p.vline(x, 3, 12, rm[3]); p.vline(x + 2, 3, 12, rm[1]); p.hline(x, 3, 3, rm[4]); }
    if (b.season === 3) { p.hline(0, 5, 16, '#f2f6fa'); }
  },
  lamp(g, p, b, r) {
    const m = '#3a3446';
    p.rect(7, 10, 2, 20, m); p.vline(7, 10, 20, '#5a5468'); p.rect(5, 29, 6, 2, m);
    p.rect(4, 2, 8, 9, m); p.rect(5, 4, 6, 6, '#ffd98a'); p.rect(6, 5, 2, 2, '#fff6d8'); p.rect(3, 1, 10, 2, '#4a4458'); p.px(8, 0, m);
  },
  crate(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(1, 3, 14, 12, rm[2]); p.rect(1, 3, 14, 2, rm[3]);
    p.line(2, 5, 13, 14, rm[1]); p.line(13, 5, 2, 14, rm[1]); p.rect(1, 3, 14, 1, rm[4]);
  },
  barrel(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(3, 2, 10, 13, rm[2]); p.vline(3, 2, 13, rm[1]); p.vline(12, 2, 13, rm[1]); p.vline(5, 2, 13, rm[3]);
    p.hline(3, 4, 10, '#4a4048'); p.hline(3, 12, 10, '#4a4048');
    p.ellipse(8, 2, 5, 1.5, rm[3]);
  },
  sign(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(7, 8, 2, 8, rm[1]);
    p.rect(2, 2, 12, 7, rm[2]); p.hline(2, 2, 12, rm[4]); p.hline(2, 8, 12, rm[0]);
    p.hline(4, 4, 8, rm[0]); p.hline(4, 6, 6, rm[0]);
  },
  well(g, p, b, r) {
    const st = ramp(b.stone), wd = ramp(b.wood);
    p.ellipse(16, 22, 12, 7, st[2]); p.ellipse(16, 21, 9, 4.5, '#1d2a44'); p.ellipse(16, 22, 7, 3, b.water);
    for (let a = 0; a < 12; a++) { const x = 16 + Math.cos(a / 12 * Math.PI * 2) * 11, y = 22 + Math.sin(a / 12 * Math.PI * 2) * 6; p.rect(x - 1, y - 1, 3, 2, st[3]); }
    p.rect(5, 4, 2, 18, wd[1]); p.rect(25, 4, 2, 18, wd[1]);
    p.rect(3, 1, 26, 5, '#b4473f'); p.hline(3, 1, 26, '#d9685a'); p.hline(3, 5, 26, '#7a2a2a');
    p.vline(16, 6, 10, '#6a5a4a'); p.rect(14, 14, 4, 4, wd[2]);
  },
  bench(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(2, 4, 28, 3, rm[2]); p.hline(2, 4, 28, rm[4]);
    p.rect(2, 8, 28, 4, rm[3]); p.hline(2, 11, 28, rm[1]);
    p.rect(4, 12, 2, 3, '#3a3446'); p.rect(26, 12, 2, 3, '#3a3446');
  },
  nets(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(2, 2, 2, 22, rm[1]); p.rect(28, 2, 2, 22, rm[1]); p.rect(2, 2, 28, 2, rm[2]);
    for (let x = 5; x < 28; x += 3) for (let y = 5; y < 20; y += 3) { p.px(x, y, '#d9cfb0'); p.px(x + 1, y + 1, '#b9af90'); }
    p.ellipse(10, 9, 1.5, 1.5, '#e8a040'); p.ellipse(22, 14, 1.5, 1.5, '#e8a040');
  },
  bucket(g, p, b, r) {
    p.rect(4, 7, 8, 7, '#7a8a9a'); p.hline(4, 7, 8, '#a8b8c8'); p.ellipse(8, 7, 4, 1.5, '#3a6a8a'); p.px(6, 6, '#8ab0d0');
  },
  post(g, p, b, r) {
    const rm = ramp(b.wood);
    p.rect(5, 2, 6, 14, rm[2]); p.vline(5, 2, 14, rm[3]); p.ellipse(8, 2, 3, 1.5, rm[4]); p.rect(4, 7, 8, 2, '#c9b890');
  },
  pillar(g, p, b, r) {
    const rm = ramp(b.ruin);
    p.rect(3, 6, 10, 32, rm[2]); p.vline(3, 6, 32, rm[3]); p.vline(12, 6, 32, rm[1]);
    for (let x = 5; x < 12; x += 3) p.vline(x, 8, 28, rm[1]);
    p.rect(1, 2, 14, 4, rm[3]); p.hline(1, 2, 14, rm[4]); p.rect(1, 36, 14, 4, rm[1]);
    p.px(6, 14, b.darkS); p.px(7, 15, b.grassS); p.px(10, 24, b.darkS);
  },
  brokenpillar(g, p, b, r) {
    const rm = ramp(b.ruin);
    p.rect(3, 8, 10, 14, rm[2]); p.vline(3, 8, 14, rm[3]); p.vline(12, 8, 14, rm[1]);
    p.line(3, 8, 7, 6, rm[3]); p.line(7, 6, 12, 10, rm[3]); p.rect(1, 20, 14, 3, rm[1]);
    p.rect(16 - 4, 19, 3, 3, rm[2]);
  },
  altar(g, p, b, r, f) {
    const rm = ramp(b.ruin);
    p.rect(4, 12, 24, 14, rm[2]); p.hline(4, 12, 24, rm[4]); p.rect(4, 22, 24, 4, rm[1]);
    p.rect(2, 26, 28, 4, rm[1]);
    p.ellipse(16, 8, 6, 6, f === 1 ? '#e8f0ff' : '#b8c8f0'); p.ellipse(18, 7, 5, 5, f === 1 ? '#7a8ad0' : rm[2]);
    p.px(13, 6, '#ffffff');
  },
  shell(g, p, b, r) {
    p.ellipse(8, 10, 4, 3, '#f8d8d0'); p.line(8, 7, 5, 12, '#d9a8a0'); p.line(8, 7, 8, 13, '#d9a8a0'); p.line(8, 7, 11, 12, '#d9a8a0');
    p.px(7, 8, '#ffffff');
  },
  starfish(g, p, b, r) {
    const c = '#f08a4a';
    p.line(8, 4, 8, 12, c); p.line(4, 8, 12, 8, c); p.line(5, 12, 8, 8, c); p.line(11, 12, 8, 8, c); p.px(8, 8, '#ffb07a');
  },
  chest(g, p, b, r) {
    const rm = ramp('#a86a3a');
    p.rect(2, 6, 12, 9, rm[2]); p.rect(2, 4, 12, 4, rm[3]); p.hline(2, 4, 12, rm[4]);
    p.rect(2, 8, 12, 1, '#d9b040'); p.rect(7, 7, 2, 3, '#f0d060'); p.vline(2, 4, 11, rm[1]); p.vline(13, 4, 11, rm[1]);
  },
  campfire(g, p, b, r, f) {
    p.rect(3, 12, 10, 2, '#6a4a32'); p.line(3, 13, 12, 11, '#7a5a3a');
    const fl = [['#ffd34a', '#ff8a2a', '#e0452a'], ['#fff08a', '#ffa03a', '#d9452a'], ['#ffd34a', '#ff7a2a', '#e8552a']][f % 3];
    p.ellipse(8, 9, 4, 4 + (f % 2), fl[2]); p.ellipse(8, 9, 3, 3, fl[1]); p.ellipse(8, 10, 1.5, 2, fl[0]);
    p.px(7 + f % 2, 3, fl[1]);
  },
  glint(g, p, b, r, f) {
    const s = [1, 2, 3, 2][f];
    const c = '#fff6c0';
    p.px(8, 8, '#ffffff');
    for (let i = 1; i <= s; i++) { p.px(8 + i, 8, c); p.px(8 - i, 8, c); p.px(8, 8 + i, c); p.px(8, 8 - i, c); }
  },
  lilypad(g, p, b, r) {
    const c = ramp('#5aa04a');
    p.ellipse(8, 9, 5, 3.5, c[2]); p.line(8, 9, 12, 7, c[0]); p.px(6, 8, c[3]);
    if (b.season < 2 && r() < 0.6) { p.px(5, 7, '#ffc8e0'); p.px(4, 7, '#ff9ac0'); p.px(5, 6, '#ffffff'); }
  },
  crystal(g, p, b, r) {
    const rm = ramp('#8ad0f0');
    p.rect(6, 6, 4, 16, rm[2]); p.vline(6, 6, 16, rm[4]); p.px(7, 4, rm[3]); p.px(8, 5, rm[3]); p.rect(7, 5, 2, 1, rm[4]);
    p.rect(2, 12, 3, 10, rm[1]); p.px(3, 11, rm[3]); p.rect(11, 14, 3, 8, rm[2]); p.px(12, 13, rm[3]);
    p.rect(1, 21, 14, 2, '#6a6a7a');
  },
  telescope(g, p, b, r) {
    p.line(8, 20, 4, 30, '#5a4a3a'); p.line(8, 20, 12, 30, '#5a4a3a'); p.line(8, 20, 8, 30, '#4a3a2a');
    p.rect(2, 12, 18, 5, '#c9a040'); p.rect(2, 12, 18, 1, '#f0d070'); p.rect(18, 11, 4, 7, '#8a6a2a'); p.rect(0, 13, 2, 3, '#2a2a3a');
  },
  tent(g, p, b, r) {
    const c = ramp('#6a5aa8');
    for (let y = 0; y < 30; y++) { const w = Math.round(y * 0.75); p.rect(24 - w, 6 + y, w * 2, 1, y < 4 ? c[3] : c[2]); p.px(24 - w, 6 + y, c[3]); p.px(23 + w, 6 + y, c[1]); }
    for (let y = 12; y < 36; y++) { const w = Math.round((y - 12) * 0.3); p.rect(24 - w, y, w * 2, 1, '#2a2240'); }
    p.vline(24, 2, 6, '#5a4a3a'); p.px(24, 2, '#ffd86a');
    for (let i = 0; i < 6; i++) p.px(10 + r() * 28, 14 + r() * 18, '#fff2a0');
  },
  fairyring(g, p, b, r) {
    for (let a = 0; a < 10; a++) {
      const x = 24 + Math.cos(a / 10 * Math.PI * 2) * 17, y = 24 + Math.sin(a / 10 * Math.PI * 2) * 13;
      p.rect(x - 1, y, 2, 3, '#efe4d0'); p.ellipse(x, y, 2.5, 1.8, '#e8c8f0'); p.px(x - 1, y - 1, '#ffffff');
    }
  },
  tidepool(g, p, b, r) {
    const st = ramp(b.stone);
    p.ellipse(16, 12, 14, 9, st[2]); p.ellipse(16, 12, 11, 6, b.water); p.ellipse(15, 11, 8, 4, mix(b.water, '#ffffff', 0.2));
    p.px(12, 12, '#f08a4a'); p.px(13, 12, '#f08a4a'); p.px(19, 13, '#e05a8a');
  },
  driftwood(g, p, b, r) {
    p.line(2, 10, 28, 6, '#b8a080'); p.line(2, 11, 28, 7, '#9a8060'); p.line(10, 8, 6, 3, '#b8a080'); p.line(20, 7, 24, 12, '#9a8060');
  },
  snowman(g, p, b, r) {
    p.ellipse(8, 18, 6, 5, '#f4f8fc'); p.ellipse(8, 9, 4, 4, '#ffffff'); p.px(6, 8, '#222'); p.px(9, 8, '#222'); p.px(8, 10, '#f08a3a');
    p.rect(4, 13, 8, 1, '#c0453a');
  },
  boat(g, p, b, r, f) {
    const oy = f === 1 ? 1 : 0;
    const w = ramp('#a8643a');
    p.ellipse(24, 14 + oy, 22, 8, w[1]); p.ellipse(24, 13 + oy, 20, 6, w[2]); p.ellipse(24, 13 + oy, 16, 4, '#6a4028');
    p.rect(10, 12 + oy, 28, 1, w[3]); p.rect(20, 10 + oy, 2, 7, w[1]); p.rect(30, 10 + oy, 2, 7, w[1]);
    p.hline(6, 15 + oy, 36, '#f2f2f2'); p.hline(6, 16 + oy, 36, '#3a6aa8');
  },
  sailboat(g, p, b, r, f) {
    const oy = f === 1 ? 1 : 0;
    const w = ramp('#e8e2d0');
    p.ellipse(28, 34 + oy, 26, 8, '#3a5a8a'); p.ellipse(28, 33 + oy, 24, 6, w[2]); p.ellipse(28, 33 + oy, 19, 4, '#a8743a');
    p.hline(6, 35 + oy, 44, '#c0453a');
    p.rect(27, 2 + oy, 2, 32, '#6a4a32');
    for (let y = 0; y < 26; y++) { const ww = Math.round((y + 1) * 0.7); p.rect(29, 4 + y + oy, ww, 1, y % 6 === 0 ? '#e8e0d0' : '#fffaf0'); }
    for (let y = 0; y < 20; y++) { const ww = Math.round((y + 1) * 0.55); p.rect(27 - ww, 10 + y + oy, ww, 1, '#f2c070'); }
    p.px(28, 1 + oy, '#c0453a'); p.px(29, 1 + oy, '#c0453a');
  },
  lighthouse(g, p, b, r, f) {
    const lit = f === 1;
    const st = ramp(b.stone);
    p.rect(4, 98, 40, 14, st[2]); p.hline(4, 98, 40, st[4]);
    for (let x = 6; x < 44; x += 6) p.vline(x, 99, 12, st[1]);
    for (let y = 28; y < 98; y++) {
      const t = (y - 28) / 70, hw = Math.round(9 + t * 6);
      const band = Math.floor((y - 28) / 14) % 2 === 0 ? '#f4efe6' : '#c8463e';
      const rr = ramp(band);
      p.rect(24 - hw, y, hw * 2, 1, rr[2]); p.rect(24 - hw, y, 3, 1, rr[3]); p.rect(24 + hw - 3, y, 3, 1, rr[1]);
    }
    p.rect(20, 86, 8, 12, '#4a3428'); p.rect(21, 87, 6, 11, '#6a4a32'); p.px(25, 92, '#f0d060');
    p.rect(22, 50, 4, 6, '#2a3450'); p.rect(22, 68, 4, 6, '#2a3450');
    p.rect(12, 24, 24, 4, '#3a3446'); for (let x = 13; x < 36; x += 3) p.vline(x, 20, 4, '#3a3446'); p.hline(12, 20, 24, '#5a5468');
    p.rect(16, 10, 16, 11, lit ? '#ffe68a' : '#2a3a5a'); p.rect(17, 11, 4, 9, lit ? '#fff8d0' : '#4a5a7a');
    p.vline(24, 10, 11, '#3a3446'); p.vline(28, 10, 11, '#3a3446');
    p.rect(15, 6, 18, 4, '#b8403a'); p.rect(18, 3, 12, 3, '#c8463e'); p.rect(22, 0, 4, 3, '#3a3446');
  },
  house(g, p, b, r, f, opt) { building(p, b, r, opt); },
  // ---------- interior ----------
  nightstand(g, p, b, r) {
    const w = ramp('#9a6a42');
    p.rect(2, 10, 12, 12, w[2]); p.hline(2, 10, 12, w[4]); p.hline(2, 15, 12, w[1]); p.rect(7, 12, 2, 1, '#e0c060'); p.rect(7, 17, 2, 1, '#e0c060');
    p.rect(3, 22, 2, 2, w[0]); p.rect(11, 22, 2, 2, w[0]);
    p.rect(6, 6, 4, 4, '#c8a060'); p.rect(4, 1, 8, 5, '#f0d8a0'); p.hline(4, 1, 8, '#fff0c8'); p.hline(4, 5, 8, '#d0b078');
  },
  wardrobe(g, p, b, r) {
    const w = ramp('#7a4e34');
    p.rect(1, 2, 14, 28, w[2]); p.rect(1, 2, 14, 2, w[4]); p.vline(8, 4, 26, w[0]);
    p.rect(2, 5, 5, 23, w[3]); p.rect(9, 5, 5, 23, w[1]);
    p.rect(3, 7, 3, 12, '#c8e0f0'); p.px(3, 8, '#ffffff'); p.px(4, 9, '#ffffff');
    p.px(7, 16, '#e0c060'); p.px(9, 16, '#e0c060'); p.rect(1, 29, 14, 2, w[0]);
  },
  fireplace(g, p, b, r, f) {
    const st = ramp('#9a8a80');
    p.rect(0, 2, 32, 30, st[2]);
    for (let y = 2; y < 32; y += 4) for (let x = (y / 4) % 2 * 4; x < 32; x += 8) { p.rect(x, y, 7, 3, st[3]); p.hline(x, y + 3, 7, st[1]); }
    p.rect(0, 2, 32, 3, '#7a4e34'); p.hline(0, 2, 32, '#a87048');
    p.rect(7, 12, 18, 18, '#1d1418'); p.rect(8, 13, 16, 2, '#2a1e22');
    p.rect(9, 26, 14, 2, '#6a4a32'); p.line(10, 27, 21, 25, '#7a5a3a');
    const fl = [['#ffd34a', '#ff8a2a', '#e0452a'], ['#fff08a', '#ffa03a', '#d9452a'], ['#ffd34a', '#ff7a2a', '#e8552a']][f % 3];
    p.ellipse(16, 22, 6, 5 + (f % 2), fl[2]); p.ellipse(16, 23, 4, 4, fl[1]); p.ellipse(16 + (f === 1 ? 1 : 0), 24, 2, 2.5, fl[0]);
    p.px(13 + f, 16, fl[1]); p.px(19 - f, 15, fl[0]);
    p.rect(10, 5, 3, 5, '#c0453a'); p.rect(19, 6, 4, 4, '#3d92c6'); p.rect(14, 6, 3, 4, '#e0b040');
  },
  bookcase(g, p, b, r) {
    const w = ramp('#6a4430');
    p.rect(0, 0, 16, 32, w[1]); p.rect(1, 1, 14, 30, w[0]);
    const cols = ['#c2524a', '#3d92c6', '#e0b040', '#5aa04a', '#8a5ab0', '#f2ead8', '#e07a4a'];
    for (let sy = 2; sy < 28; sy += 7) {
      let x = 2;
      while (x < 14) { const bw = 1 + ((r() * 2) | 0), bh = 4 + ((r() * 2) | 0); const c = cols[(r() * cols.length) | 0]; p.rect(x, sy + 6 - bh, bw, bh, c); p.px(x, sy + 6 - bh, shade(c, 0.4)); x += bw + (r() < 0.2 ? 1 : 0); }
      p.hline(1, sy + 6, 14, w[3]);
    }
  },
  counter(g, p, b, r) {
    const w = ramp('#b8885a');
    p.rect(0, 6, 16, 18, w[2]); p.rect(0, 4, 16, 4, '#e8e0d0'); p.hline(0, 4, 16, '#ffffff'); p.hline(0, 7, 16, '#c8c0b0');
    p.rect(2, 11, 5, 10, w[1]); p.rect(9, 11, 5, 10, w[1]); p.px(6, 15, '#e0c060'); p.px(9, 15, '#e0c060');
    p.rect(3, 1, 3, 3, '#5aa04a'); p.px(4, 0, '#6ac05a'); p.rect(9, 2, 5, 2, '#e8e0d0'); p.px(10, 1, '#e8a040');
  },
  stove(g, p, b, r, f) {
    p.rect(0, 8, 16, 24, '#3a3446'); p.rect(1, 9, 14, 22, '#4a4458'); p.rect(0, 6, 16, 3, '#5a5468');
    p.rect(3, 18, 10, 9, '#2a2430'); p.rect(4, 19, 8, 7, f ? '#e86a3a' : '#3a2a2a'); p.hline(4, 19, 8, '#5a5468');
    p.rect(2, 3, 6, 4, '#6a6a7a'); p.rect(2, 2, 6, 1, '#8a8a9a'); p.rect(10, 4, 5, 3, '#9a5a3a');
    p.rect(1, 28, 14, 3, '#2a2430'); p.px(4, 12, '#e0c060'); p.px(8, 12, '#e0c060'); p.px(12, 12, '#e0c060');
    if (f) { p.px(4, 0, 'rgba(255,255,255,0.6)'); p.px(5, 1, 'rgba(255,255,255,0.5)'); }
  },
  table(g, p, b, r) {
    const w = ramp('#a87048');
    p.rect(1, 4, 30, 12, w[2]); p.hline(1, 4, 30, w[4]); p.hline(1, 15, 30, w[0]);
    p.rect(3, 16, 2, 6, w[1]); p.rect(27, 16, 2, 6, w[1]);
    p.rect(8, 6, 16, 8, '#f4eedc'); p.hline(8, 6, 16, '#ffffff');
    p.ellipse(12, 9, 3, 2, '#e8e0d0'); p.ellipse(20, 10, 2, 2, '#c87a4a'); p.rect(16, 7, 2, 4, '#3d92c6'); p.px(16, 6, '#e8453a');
  },
  chair(g, p, b, r) {
    const w = ramp('#8a5a36');
    p.rect(3, 2, 10, 8, w[2]); p.hline(3, 2, 10, w[4]); for (let x = 4; x < 13; x += 3) p.vline(x, 3, 6, w[1]);
    p.rect(2, 10, 12, 4, w[3]); p.rect(3, 14, 2, 4, w[0]); p.rect(11, 14, 2, 4, w[0]);
  },
  radio(g, p, b, r, f) {
    const w = ramp('#7a4e34');
    p.rect(1, 10, 14, 8, w[2]); p.hline(1, 10, 14, w[4]); p.rect(3, 18, 2, 4, w[0]); p.rect(11, 18, 2, 4, w[0]);
    p.rect(2, 3, 12, 8, '#c8a060'); p.rect(3, 4, 6, 6, '#4a3a2a'); for (let y = 5; y < 10; y += 2) p.hline(3, y, 6, '#6a5a48');
    p.px(11, 5, '#e0453a'); p.px(12, 7, '#2a2a2a'); p.px(11, 8, '#2a2a2a');
    if (f) { p.px(14, 1, '#ffffff'); p.px(13, 0, '#f0c040'); }
  },
  wallwindow(g, p, b, r) {
    p.rect(1, 2, 14, 13, '#7a4e34'); p.rect(2, 3, 12, 11, '#8ec8e8'); p.rect(2, 3, 12, 4, '#c8ecff');
    p.vline(8, 3, 11, '#f4efe6'); p.hline(2, 8, 12, '#f4efe6'); p.px(3, 4, '#ffffff'); p.px(4, 5, '#ffffff');
    p.rect(0, 1, 16, 2, '#c2524a'); p.rect(0, 3, 2, 8, '#c2524a'); p.rect(14, 3, 2, 8, '#c2524a');
  },
  calendar(g, p, b, r) {
    p.rect(3, 2, 10, 12, '#f4efe6'); p.rect(3, 2, 10, 3, '#c2524a'); p.px(5, 1, '#3a3446'); p.px(10, 1, '#3a3446');
    for (let y = 6; y < 13; y += 2) for (let x = 4; x < 12; x += 2) p.px(x, y, '#8a8a9a');
    p.px(8, 8, '#e0453a');
  },
  wallclock(g, p, b, r) {
    p.ellipse(8, 7, 6, 6, '#7a4e34'); p.ellipse(8, 7, 4.5, 4.5, '#f4efe6'); p.vline(8, 4, 4, '#2a2230'); p.hline(8, 7, 3, '#2a2230'); p.rect(7, 13, 2, 3, '#7a4e34'); p.px(8, 15, '#e0c060');
  },
  pottedplant(g, p, b, r) {
    p.rect(4, 17, 8, 7, '#b0603a'); p.hline(3, 17, 10, '#d0805a'); p.hline(4, 23, 8, '#8a4a2a');
    const rm = ramp('#4f9a3f');
    p.blob(8, 11, 6, 6, rm, r, { noise: 0.6 }); p.blob(5, 8, 3, 4, rm, r); p.blob(11, 7, 3, 4, rm, r);
  },
  cat(g, p, b, r, f) {
    const c = ramp(b.catColor || '#e89a4a');
    p.ellipse(8, 11, 5, 3.5, c[2]); p.ellipse(8, 10, 5, 2, c[3]);
    p.ellipse(12, 7, 3.2, 3, c[2]); p.px(10, 4, c[2]); p.px(10, 3, c[2]); p.px(14, 4, c[2]); p.px(14, 3, c[2]); p.px(10, 4, '#f2a0a0');
    p.px(11, 7, '#2a2230'); p.px(13, 7, '#2a2230'); p.px(12, 8, '#e88a8a');
    const tw = f === 1 ? -1 : 0;
    p.line(3, 10, 1, 6 + tw, c[1]); p.px(1, 5 + tw, c[3]);
    p.rect(5, 13, 2, 2, c[1]); p.rect(9, 13, 2, 2, c[1]);
    for (let x = 6; x < 10; x += 2) p.px(x, 9, c[1]);
  },
  chicken(g, p, b, r, f) {
    p.ellipse(7, 9, 4.5, 3.5, '#f4efe6'); p.ellipse(6, 9, 3, 2, '#e0d8c8');
    p.ellipse(11, 5 + (f ? 1 : 0), 2.5, 2.5, '#ffffff'); p.px(11, 2 + (f ? 1 : 0), '#e0453a'); p.px(12, 2 + (f ? 1 : 0), '#e0453a');
    p.px(14, 5 + (f ? 1 : 0), '#f0a030'); p.px(12, 5 + (f ? 1 : 0), '#2a2230');
    p.vline(6, 12, 3, '#f0a030'); p.vline(8, 12, 3, '#f0a030'); p.px(2, 7, '#e0d8c8'); p.px(2, 6, '#c8c0b0');
  },
  gull(g, p, b, r, f) {
    if (f === 0) { p.ellipse(7, 8, 4, 2.5, '#ffffff'); p.rect(4, 6, 6, 2, '#c8ccd4'); p.ellipse(11, 6, 2, 2, '#ffffff'); p.px(13, 6, '#f0b030'); p.px(11, 5, '#2a2230'); p.vline(6, 10, 2, '#f0b030'); p.vline(8, 10, 2, '#f0b030'); }
    else { p.line(1, 4, 7, 7, '#c8ccd4'); p.line(13, 4, 7, 7, '#c8ccd4'); p.ellipse(7, 8, 3, 2, '#ffffff'); p.px(10, 7, '#f0b030'); }
  },
  // ---------- town ----------
  stall(g, p, b, r, f, opt) {
    const w = ramp('#9a6a42'), aw = opt?.awning || '#d9453a';
    p.rect(2, 8, 2, 22, w[1]); p.rect(28, 8, 2, 22, w[1]);
    for (let x = 0; x < 32; x++) { const c = Math.floor(x / 4) % 2 ? aw : '#fff6e8'; p.vline(x, 2, 7, c); p.px(x, 9, Math.floor(x / 4) % 2 ? shade(aw, -0.3) : '#d9d0c0'); }
    p.hline(0, 2, 32, shade(aw, 0.3));
    p.rect(2, 20, 28, 9, w[2]); p.hline(2, 20, 28, w[4]); p.hline(2, 28, 28, w[0]);
    const goods = opt?.goods || ['#e8453a', '#f0c040', '#5aa04a', '#e07a4a'];
    for (let i = 0; i < 6; i++) { p.ellipse(6 + i * 4, 18, 2, 2, goods[i % goods.length]); p.px(5 + i * 4, 17, '#ffffff'); }
    p.rect(4, 22, 7, 5, '#c8a060'); p.rect(21, 22, 7, 5, '#c8a060');
  },
  planter(g, p, b, r) {
    const w = ramp('#8a5a36');
    p.rect(1, 9, 14, 7, w[2]); p.hline(1, 9, 14, w[4]); p.hline(1, 15, 14, w[0]); p.rect(2, 8, 12, 2, '#5a3a24');
    if (b.season === 3) { p.rect(2, 6, 12, 3, '#eef3f8'); return; }
    for (let i = 0; i < 5; i++) { const x = 3 + i * 2.5, c = b.flowers[(r() * b.flowers.length) | 0]; p.vline(x, 4, 5, b.leafS); p.px(x, 3, c); p.px(x - 1, 3, c); p.px(x + 1, 3, c); p.px(x, 2, c); p.px(x, 3, '#fff6c0'); }
  },
  hedge(g, p, b, r) {
    const rm = ramp(b.season === 3 ? '#9ab0a0' : mix(b.leaf2S, '#2f6a3a', 0.3));
    p.rect(0, 3, 16, 12, rm[2]);
    for (let i = 0; i < 26; i++) { const x = r() * 15, y = 3 + r() * 11; p.px(x, y, r() < 0.5 ? rm[3] : rm[1]); }
    p.hline(0, 3, 16, rm[4]); p.hline(0, 14, 16, rm[0]);
    if (b.season === 3) p.rect(0, 2, 16, 2, '#f2f6fa');
  },
  easel(g, p, b, r) {
    p.line(4, 30, 8, 4, '#7a4e34'); p.line(14, 30, 10, 4, '#7a4e34'); p.line(9, 30, 9, 8, '#5a3a24');
    p.rect(2, 6, 14, 12, '#f4efe6'); p.rect(3, 7, 12, 5, '#f0b878'); p.rect(3, 12, 12, 5, '#3d92c6'); p.rect(10, 8, 2, 7, '#f4efe6'); p.rect(10, 7, 2, 1, '#c8463e');
    p.rect(1, 18, 16, 2, '#7a4e34');
  },
  mailbox(g, p, b, r) {
    p.rect(7, 8, 2, 8, '#6a4a32'); p.rect(3, 2, 10, 7, '#3d6ab0'); p.hline(3, 2, 10, '#6a9ae0'); p.rect(12, 1, 1, 4, '#e0453a'); p.rect(12, 1, 3, 2, '#e0453a');
  },
  laundry(g, p, b, r) {
    p.rect(1, 2, 2, 22, '#6a4a32'); p.rect(29, 2, 2, 22, '#6a4a32'); p.line(2, 4, 30, 5, '#e8e0d0');
    const cs = ['#e0453a', '#f4efe6', '#3d92c6', '#f0c040'];
    for (let i = 0; i < 4; i++) { p.rect(5 + i * 6, 5, 5, 7 + (i % 2) * 2, cs[i]); p.hline(5 + i * 6, 5, 5, shade(cs[i], 0.3)); }
  },
  fruittree(g, p, b, r) {
    trunk(p, 13, 30, 6, 16, b.trunk);
    if (b.season === 3) { const tc = shade(b.trunk, -0.1); p.line(16, 30, 8, 14, tc); p.line(16, 30, 24, 12, tc); p.line(16, 28, 16, 8, tc); for (let i = 0; i < 12; i++) p.px(6 + r() * 20, 6 + r() * 20, '#f2f6fa'); return; }
    const rm = b.season === 0 ? ramp('#f0b8d0') : leafRamp(b, r);
    p.blob(16, 19, 13, 11, rm, r, { noise: 0.55 }); p.blob(9, 21, 7, 7, rm, r, { noise: 0.5 }); p.blob(23, 21, 7, 7, rm, r, { noise: 0.5 }); p.blob(16, 11, 9, 7, rm, r, { noise: 0.5 });
    const fc = b.season === 2 ? '#e06a2a' : b.season === 1 ? '#e0453a' : '#ffffff';
    for (let i = 0; i < 9; i++) { const x = 7 + r() * 18, y = 10 + r() * 16; p.px(x, y, fc); p.px(x + 1, y, shade(fc, -0.3)); p.px(x, y - 1, shade(fc, 0.5)); }
  },
  bigoak(g, p, b, r) {
    trunk(p, 20, 44, 8, 19, b.trunk);
    p.line(18, 62, 14, 63, b.trunk); p.line(29, 62, 33, 63, b.trunk);
    if (b.season === 3) { const tc = shade(b.trunk, -0.1); p.line(24, 46, 10, 20, tc); p.line(24, 44, 38, 18, tc); p.line(24, 44, 24, 10, tc); p.line(14, 28, 6, 22, tc); for (let i = 0; i < 20; i++) p.px(6 + r() * 36, 8 + r() * 34, '#f2f6fa'); return; }
    const rm = leafRamp(b, r);
    for (const [x, y, rx, ry] of [[24, 30, 18, 14], [12, 32, 10, 9], [36, 32, 10, 9], [24, 18, 14, 11], [15, 22, 9, 8], [33, 22, 9, 8], [24, 10, 9, 7]]) p.blob(x, y, rx, ry, rm, r, { noise: 0.55 });
    for (let i = 0; i < 30; i++) { const x = 8 + r() * 32, y = 6 + r() * 36; p.px(x, y, rm[4]); p.px(x + 1, y + 1, rm[3]); }
    for (let i = 0; i < 16; i++) { const x = 8 + r() * 32, y = 20 + r() * 22; p.px(x, y, rm[0]); }
  },

  bed(g, p, b, r) {
    const wd = ramp('#8a5a36');
    p.rect(2, 2, 28, 28, wd[2]); p.rect(2, 2, 28, 3, wd[3]); p.rect(2, 27, 28, 3, wd[1]);
    p.rect(4, 5, 24, 8, '#f4efe6'); p.rect(6, 6, 9, 5, '#ffffff'); p.rect(17, 6, 9, 5, '#ffffff');
    const q = ramp(b.quilt || '#c2524a');
    p.rect(4, 13, 24, 14, q[2]); p.hline(4, 13, 24, q[4]);
    for (let y = 15; y < 27; y += 4) for (let x = 6; x < 28; x += 4) p.px(x, y, q[3]);
  },
  desk(g, p, b, r) {
    const wd = ramp('#9a6a42');
    p.rect(2, 8, 28, 8, wd[2]); p.hline(2, 8, 28, wd[4]); p.rect(3, 16, 3, 7, wd[1]); p.rect(26, 16, 3, 7, wd[1]); p.rect(6, 16, 20, 4, wd[1]);
    p.rect(6, 4, 8, 5, '#f4efe6'); p.line(7, 5, 12, 5, '#8a8a9a'); p.rect(18, 3, 4, 6, '#3a6a8a'); p.rect(23, 2, 4, 7, '#c2524a');
    p.rect(14, 1, 2, 7, '#e0b040'); p.px(14, 0, '#fff6c0');
  },
  tank(g, p, b, r) {
    const wd = ramp('#6a4a32');
    p.rect(1, 24, 46, 7, wd[2]); p.hline(1, 24, 46, wd[4]); p.rect(3, 29, 4, 3, wd[1]); p.rect(41, 29, 4, 3, wd[1]);
    p.rect(2, 2, 44, 22, '#2a5a8a'); p.rect(3, 3, 42, 20, '#4a9ad0'); p.rect(3, 3, 42, 4, '#8ad0f0');
    p.rect(3, 19, 42, 4, '#d9c28a'); p.px(10, 18, '#4aa04a'); p.vline(10, 13, 6, '#4aa04a'); p.vline(36, 12, 7, '#3a8a4a');
    p.px(6, 4, '#ffffff'); p.vline(5, 5, 10, 'rgba(255,255,255,0.5)');
    p.rect(2, 1, 44, 2, '#3a3446');
  },
  furn(g, p, b, r, f, opt) {
    const c = ramp(opt.color);
    switch (opt.kind) {
      case 'plant': p.rect(4, 22, 8, 8, '#b0603a'); p.hline(4, 22, 8, '#d0805a'); p.blob(8, 15, 6, 7, ramp(opt.color), r, { noise: 0.5 }); break;
      case 'lamp': p.rect(7, 12, 2, 16, '#5a4a3a'); p.rect(4, 28, 8, 2, '#3a3446'); p.rect(3, 4, 10, 8, c[2]); p.hline(3, 4, 10, c[4]); p.rect(5, 12, 6, 1, c[1]); break;
      case 'wall': p.rect(1, 4, 14, 11, '#6a4a32'); p.rect(2, 5, 12, 9, '#f0c080'); p.rect(2, 9, 12, 5, c[2]); p.px(10, 7, '#fff6c0'); p.line(3, 9, 7, 7, '#5a8a4a'); break;
      case 'tall': p.rect(1, 2, 14, 28, c[1]); p.rect(2, 3, 12, 26, c[0]); for (let y = 4; y < 28; y += 6) { p.hline(2, y + 5, 12, c[2]); for (let x = 3; x < 13; x += 2) p.rect(x, y, 1, 5, ['#c2524a', '#3d92c6', '#e0b040', '#5aa04a'][(x + y) % 4]); } break;
      case 'seat': p.rect(2, 10, 12, 12, c[2]); p.rect(2, 6, 12, 6, c[3]); p.rect(0, 12, 3, 10, c[1]); p.rect(13, 12, 3, 10, c[1]); p.rect(3, 22, 2, 3, '#3a2a20'); p.rect(11, 22, 2, 3, '#3a2a20'); break;
      case 'small':
        p.rect(2, 20, 12, 8, '#8a5a36'); p.hline(2, 20, 12, '#b07a4a'); p.rect(3, 28, 2, 2, '#5a3a24'); p.rect(11, 28, 2, 2, '#5a3a24');
        if (opt.id === 'modelship') { p.rect(4, 16, 8, 3, '#8a5a36'); p.vline(8, 7, 9, '#5a3a24'); p.rect(9, 8, 3, 6, '#fffaf0'); p.rect(5, 9, 3, 5, '#fffaf0'); }
        else if (opt.id === 'trophy') { p.rect(5, 10, 6, 6, c[2]); p.hline(5, 10, 6, c[4]); p.rect(7, 16, 2, 2, c[1]); p.rect(5, 18, 6, 2, c[1]); p.px(4, 11, c[2]); p.px(11, 11, c[2]); }
        else { p.rect(4, 14, 8, 6, c[2]); p.hline(4, 14, 8, c[4]); p.rect(6, 12, 4, 2, '#f0d060'); }
        break;
      case 'floor': p.rect(0, 2, 48, 28, c[1]); p.rect(2, 4, 44, 24, c[2]); p.rect(8, 9, 32, 14, '#d9c28a'); p.rect(12, 12, 24, 8, c[2]); for (let x = 2; x < 46; x += 3) { p.px(x, 1, '#e8d8b0'); p.px(x, 30, '#e8d8b0'); } break;
    }
  },

};

function building(p, b, r, o = {}) {
  const W = o.w || 80;
  const roofC = o.roof || b.roofs[0], wallC = o.wall || '#efe2c8';
  const rf = ramp(roofC), wl = ramp(wallC);
  const top = 6, eave = 44, wallTop = 46, wallBot = 77;
  const style = o.style || 'house';
  // walls
  if (style === 'stone') {
    const st = ramp(b.stone);
    p.rect(6, wallTop, W - 12, wallBot - wallTop, st[2]);
    for (let y = wallTop; y < wallBot; y += 5) for (let x = 6 + ((y / 5) % 2) * 4; x < W - 8; x += 8) { p.rect(x, y, 7, 4, st[3]); p.hline(x, y + 4, 7, st[1]); }
  } else if (style === 'cabin') {
    const wd = ramp(b.wood);
    p.rect(6, wallTop, W - 12, wallBot - wallTop, wd[2]);
    for (let y = wallTop; y < wallBot; y += 4) { p.hline(6, y, W - 12, wd[3]); p.hline(6, y + 3, W - 12, wd[1]); p.ellipse(6, y + 2, 2, 2, wd[3]); p.ellipse(W - 7, y + 2, 2, 2, wd[1]); }
  } else {
    p.rect(6, wallTop, W - 12, wallBot - wallTop, wl[2]);
    // clapboard siding: each board lit on top, shaded underneath, with grain flecks
    for (let y = wallTop; y < wallBot; y += 4) { p.hline(6, y, W - 12, wl[3]); p.hline(6, y + 3, W - 12, wl[1]); for (let x = 8; x < W - 8; x += 5) if (r() < 0.3) p.hline(x, y + 1 + ((r() * 2) | 0), 2, mix(wl[2], wl[1], 0.5)); }
    // soft shadow under the eave
    p.rect(6, wallTop, W - 12, 3, shade(wallC, -0.28));
    p.vline(6, wallTop, wallBot - wallTop, wl[3]); p.vline(W - 7, wallTop, wallBot - wallTop, wl[0]);
    p.rect(6, wallTop, 3, wallBot - wallTop, shade(wallC, -0.15)); p.rect(W - 9, wallTop, 3, wallBot - wallTop, shade(wallC, -0.15));
  }
  { const st = ramp(b.stone); p.rect(4, wallBot - 3, W - 8, 4, st[1]); for (let x = 4; x < W - 6; x += 6) { p.rect(x + 1, wallBot - 3, 5, 2, st[2]); p.hline(x + 1, wallBot - 3, 4, st[3]); } p.hline(4, wallBot + 1, W - 8, st[0]); }
  // roof
  if (style === 'hut') {
    const sr = ramp('#d9b46a');
    for (let y = top; y <= eave; y++) {
      const inset = Math.max(0, Math.round((eave - y) * 0.35) - 4);
      p.rect(2 + inset, y, W - 4 - inset * 2, 1, (y % 3 === 0) ? sr[1] : sr[2]);
      for (let x = 3 + inset; x < W - 3 - inset; x += 3) if ((x + y) % 5 === 0) p.px(x, y, sr[3]);
    }
  } else {
    for (let y = top; y <= eave; y++) {
      const t = (y - top) / (eave - top);
      const inset = Math.round((1 - t) * 6);
      const row = Math.floor((y - top) / 4);
      const c = y === top ? rf[4] : (y - top) % 4 === 3 ? rf[0] : (y - top) % 4 === 0 ? rf[3] : t < 0.3 ? rf[3] : rf[2];
      p.rect(2 + inset, y, W - 4 - inset * 2, 1, c);
      // light falls from the upper-left: left side of the roof brighter, right side darker
      if ((y - top) % 4 !== 3) { p.rect(2 + inset, y, 4, 1, (y - top) % 4 === 0 ? rf[4] : rf[3]); p.rect(W - 6 - inset, y, 4, 1, rf[1]); }
      if ((y - top) % 4 === 3) for (let x = 2 + inset + (row % 2) * 4; x < W - 2 - inset; x += 8) { p.vline(x, y - 3, 3, rf[1]); p.px(x + 1, y - 3, rf[4]); if (r() < 0.15) p.px(x + 3, y - 2, mix(rf[2], '#6a8a4a', 0.5)); }
    }
  }
  p.rect(2, eave + 1, W - 4, 2, shade(roofC, -0.55));
  // chimney
  if (style !== 'hut' && style !== 'shop') {
    const cx = W - 22;
    p.rect(cx, 0, 8, 14, '#9a5a4a'); p.rect(cx, 0, 8, 2, '#6a3a32'); for (let y = 3; y < 14; y += 3) p.hline(cx, y, 8, '#7a4a3a');
  }
  // door
  const dx = Math.floor(W / 2) - 6;
  p.rect(dx - 1, 56, 14, 21, shade(b.wood, -0.4));
  p.rect(dx, 57, 12, 20, ramp(o.door || '#7a4a2e')[2]); p.vline(dx + 6, 57, 20, ramp(o.door || '#7a4a2e')[1]);
  { const dr = ramp(o.door || '#7a4a2e'); p.rect(dx, 57, 12, 2, dr[3]);
    p.rect(dx + 1, 60, 4, 6, dr[1]); p.rect(dx + 7, 60, 4, 6, dr[1]); p.rect(dx + 1, 68, 4, 7, dr[1]); p.rect(dx + 7, 68, 4, 7, dr[1]);
    p.hline(dx + 1, 60, 4, dr[3]); p.hline(dx + 7, 60, 4, dr[3]); p.hline(dx + 1, 68, 4, dr[3]); p.hline(dx + 7, 68, 4, dr[3]);
    p.px(dx + 9, 67, '#f0d060'); p.px(dx + 9, 66, '#fff0a0'); p.rect(dx - 2, 76, 16, 2, shade(b.stone, -0.1)); }
  // windows
  for (const wx of [14, W - 28]) {
    p.rect(wx - 1, 51, 16, 13, shade(b.wood, -0.3));
    p.rect(wx, 52, 14, 11, '#8ec8e8'); p.rect(wx, 52, 14, 4, '#c8ecff');
    p.line(wx + 1, 62, wx + 6, 53, '#e4f6ff'); p.line(wx + 3, 62, wx + 8, 53, '#d8f0ff');
    p.rect(wx, 52, 3, 11, '#e8a8a0'); p.rect(wx + 11, 52, 3, 11, '#e8a8a0'); p.vline(wx + 2, 52, 11, '#c88880'); p.vline(wx + 11, 52, 11, '#c88880');
    p.vline(wx + 7, 52, 11, '#f4efe6'); p.hline(wx, 57, 14, '#f4efe6'); p.px(wx + 4, 53, '#ffffff');
    p.hline(wx - 1, 51, 16, shade(b.wood, 0.1));
    if (style !== 'stone') { p.rect(wx - 1, 64, 16, 3, '#8a5a3a'); for (let i = 0; i < 6; i++) p.px(wx + 1 + i * 2, 63, b.flowers[i % b.flowers.length]); }
  }
  if (style === 'shop' || style === 'office') {
    const aw = o.awning || '#d9453a';
    for (let x = 4; x < W - 4; x++) { const c = Math.floor(x / 6) % 2 ? aw : '#fff6e8'; p.vline(x, 46, 5, c); p.px(x, 51, Math.floor(x / 6) % 2 ? shade(aw, -0.3) : '#d9d0c0'); }
    p.rect(dx - 6, 34, 24, 10, '#5a3a28'); p.rect(dx - 5, 35, 22, 8, '#e8d4a8');
    const sx = dx + 6, sy = 39;
    if (o.sign === 'fish') { p.ellipse(sx, sy, 5, 2.5, '#3d92c6'); p.px(sx + 3, sy - 1, '#ffffff'); p.line(sx - 5, sy, sx - 8, sy - 2, '#2a6aa6'); p.line(sx - 5, sy, sx - 8, sy + 2, '#2a6aa6'); }
    else if (o.sign === 'rod') { p.line(sx - 7, sy + 3, sx + 6, sy - 3, '#7a4e34'); p.line(sx + 6, sy - 3, sx + 6, sy + 3, '#ffffff'); p.px(sx + 6, sy + 3, '#d9453a'); }
    else if (o.sign === 'anchor') { p.vline(sx, sy - 3, 7, '#2a3a5a'); p.hline(sx - 3, sy - 2, 7, '#2a3a5a'); p.line(sx - 4, sy + 1, sx, sy + 3, '#2a3a5a'); p.line(sx + 4, sy + 1, sx, sy + 3, '#2a3a5a'); }
  }
  if (o.sign === 'bread' || o.sign === 'mug' || o.sign === 'bell') {
    const sx = Math.floor(W / 2), sy = o.sign === 'bread' ? 39 : 50;
    if (o.sign !== 'bread') { p.rect(sx - 10, sy - 5, 20, 9, '#5a3a28'); p.rect(sx - 9, sy - 4, 18, 7, '#e8d4a8'); }
    if (o.sign === 'bread') { p.ellipse(sx, sy, 6, 3, '#d9a050'); p.hline(sx - 3, sy - 1, 6, '#f0c878'); p.px(sx - 2, sy, '#a8702a'); p.px(sx + 2, sy, '#a8702a'); }
    if (o.sign === 'mug') { p.rect(sx - 3, sy - 3, 5, 6, '#c8a060'); p.rect(sx - 3, sy - 3, 5, 2, '#ffffff'); p.rect(sx + 2, sy - 1, 2, 3, '#c8a060'); }
    if (o.sign === 'bell') { p.ellipse(sx, sy - 1, 3, 3, '#e0b040'); p.rect(sx - 4, sy + 1, 9, 1, '#e0b040'); p.px(sx, sy + 2, '#8a6a20'); }
  }
  if (o.sign === 'hammer') { const sx = Math.floor(W / 2), sy = 50; p.rect(sx - 10, sy - 5, 20, 9, '#5a3a28'); p.rect(sx - 9, sy - 4, 18, 7, '#e8d4a8'); p.line(sx - 5, sy + 2, sx + 3, sy - 2, '#7a4e34'); p.rect(sx + 1, sy - 4, 5, 3, '#6a6a7a'); }
}

export const OBJ = {
  oak: { w: 32, h: 48, frames: 2, block: [0, 0, 1], draw: 'oak', center: true, sway: 30 },
  pine: { w: 32, h: 48, frames: 2, block: [0, 0, 1], draw: 'pine', center: true, sway: 22 },
  palm: { w: 36, h: 48, frames: 2, block: [0, 0, 1], draw: 'palm', center: true, sway: 28 },
  birch: { w: 32, h: 48, frames: 2, block: [0, 0, 1], draw: 'birch', center: true, sway: 28 },
  bush: { w: 16, h: 16, block: [0, 0, 1], draw: 'bush' },
  rock: { w: 16, h: 14, block: [0, 0, 1], draw: 'rock' },
  boulder: { w: 32, h: 24, block: [0, 1, 1], draw: 'boulder' },
  flowers: { w: 16, h: 16, frames: 2, draw: 'flowers', anim: 900 },
  tallgrass: { w: 16, h: 16, frames: 2, draw: 'tallgrass', anim: 800 },
  reeds: { w: 16, h: 20, frames: 2, draw: 'reeds', anim: 1000 },
  mushroom: { w: 16, h: 16, draw: 'mushroom' },
  stump: { w: 16, h: 14, block: [0, 0, 1], draw: 'stump' },
  log: { w: 32, h: 14, block: [0, 1, 1], draw: 'log' },
  fence: { w: 16, h: 16, block: [0, 0, 1], draw: 'fence' },
  lamp: { w: 16, h: 32, block: [0, 0, 1], draw: 'lamp', light: { dx: 0, dy: -26, r: 70, color: 0xffc070 } },
  crate: { w: 16, h: 16, block: [0, 0, 1], draw: 'crate' },
  barrel: { w: 16, h: 16, block: [0, 0, 1], draw: 'barrel' },
  sign: { w: 16, h: 16, block: [0, 0, 1], draw: 'sign' },
  well: { w: 32, h: 30, block: [0, 1, 1], draw: 'well' },
  bench: { w: 32, h: 16, block: [0, 1, 1], draw: 'bench' },
  nets: { w: 32, h: 26, block: [0, 1, 1], draw: 'nets' },
  bucket: { w: 16, h: 16, draw: 'bucket' },
  post: { w: 16, h: 16, block: [0, 0, 1], draw: 'post' },
  pillar: { w: 16, h: 40, block: [0, 0, 1], draw: 'pillar' },
  brokenpillar: { w: 16, h: 24, block: [0, 0, 1], draw: 'brokenpillar' },
  altar: { w: 32, h: 30, frames: 2, block: [0, 1, 1], draw: 'altar', anim: 1400, light: { dx: 0, dy: -20, r: 60, color: 0x9ab8ff } },
  shell: { w: 16, h: 16, draw: 'shell' },
  starfish: { w: 16, h: 16, draw: 'starfish' },
  chest: { w: 16, h: 16, block: [0, 0, 1], draw: 'chest' },
  campfire: { w: 16, h: 16, frames: 3, block: [0, 0, 1], draw: 'campfire', anim: 180, light: { dx: 0, dy: -8, r: 80, color: 0xff9a4a } },
  glint: { w: 16, h: 16, frames: 4, draw: 'glint', anim: 220 },
  lilypad: { w: 16, h: 16, draw: 'lilypad', flat: true },
  crystal: { w: 16, h: 24, block: [0, 0, 1], draw: 'crystal', light: { dx: 0, dy: -12, r: 40, color: 0x8ad0ff } },
  telescope: { w: 24, h: 32, block: [0, 0, 1], draw: 'telescope' },
  tent: { w: 48, h: 40, block: [1, 1, 2], draw: 'tent', light: { dx: 0, dy: -12, r: 50, color: 0xffd080 } },
  fairyring: { w: 48, h: 48, draw: 'fairyring', flat: true },
  tidepool: { w: 32, h: 24, block: [0, 1, 1], draw: 'tidepool' },
  driftwood: { w: 32, h: 16, draw: 'driftwood' },
  snowman: { w: 16, h: 24, block: [0, 0, 1], draw: 'snowman' },
  boat: { w: 48, h: 24, frames: 2, draw: 'boat', anim: 900 },
  sailboat: { w: 56, h: 44, frames: 2, draw: 'sailboat', anim: 1100 },
  lighthouse: { w: 48, h: 112, frames: 2, block: [1, 1, 2], draw: 'lighthouse' },
  home: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#c2524a', wall: '#f2e4c8' }, windows: true },
  house_blue: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#4a78b8', wall: '#f0e6d2' }, windows: true },
  house_green: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#6a9a5a', wall: '#efe0c4' }, windows: true },
  house_purple: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#8a5aa0', wall: '#f2e8da' }, windows: true },
  fishmarket: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#3a8aa8', wall: '#f2ead8', style: 'shop', awning: '#3a8aa8', sign: 'fish' }, windows: true },
  tackleshop: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#d9873a', wall: '#efe0c4', style: 'shop', awning: '#c0453a', sign: 'rod' }, windows: true },
  workshop: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#6a9a5a', style: 'cabin', door: '#5a3a28', sign: 'hammer' }, windows: true },
  office: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#2a4a7a', wall: '#e8e8e0', style: 'office', awning: '#2a4a7a', sign: 'anchor' }, windows: true },
  cabin: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#5a7a4a', style: 'cabin' }, windows: true },
  hut: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { style: 'hut', wall: '#f0dcb0' }, windows: true },
  boathouse: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#3aa8a8', style: 'cabin' }, windows: true },
  stonehut: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#5a6070', style: 'stone' }, windows: true },
  bed: { w: 32, h: 32, block: [0, 1, 2], draw: 'bed' },
  desk: { w: 32, h: 24, block: [0, 1, 1], draw: 'desk', light: { dx: -1, dy: -22, r: 40, color: 0xffd080 } },
  nightstand: { w: 16, h: 24, block: [0, 0, 1], draw: 'nightstand', light: { dx: 0, dy: -20, r: 44, color: 0xffd080 } },
  wardrobe: { w: 16, h: 32, block: [0, 0, 1], draw: 'wardrobe' },
  fireplace: { w: 32, h: 32, frames: 3, block: [0, 1, 1], draw: 'fireplace', anim: 160, light: { dx: 0, dy: -10, r: 90, color: 0xff9a4a } },
  bookcase: { w: 16, h: 32, block: [0, 0, 1], draw: 'bookcase' },
  counter: { w: 16, h: 24, block: [0, 0, 1], draw: 'counter' },
  stove: { w: 16, h: 32, frames: 2, block: [0, 0, 1], draw: 'stove', anim: 500 },
  table: { w: 32, h: 22, block: [0, 1, 1], draw: 'table' },
  chair: { w: 16, h: 18, block: [0, 0, 1], draw: 'chair' },
  radio: { w: 16, h: 22, frames: 2, block: [0, 0, 1], draw: 'radio', anim: 700 },
  wallwindow: { w: 16, h: 16, draw: 'wallwindow', flat: true, wall: true },
  calendar: { w: 16, h: 16, draw: 'calendar', flat: true, wall: true },
  wallclock: { w: 16, h: 16, draw: 'wallclock', flat: true, wall: true },
  pottedplant: { w: 16, h: 24, block: [0, 0, 1], draw: 'pottedplant' },
  cat: { w: 16, h: 16, frames: 2, draw: 'cat', anim: 700 },
  chicken: { w: 16, h: 16, frames: 2, draw: 'chicken', anim: 500 },
  gull: { w: 16, h: 14, frames: 2, draw: 'gull', anim: 900 },
  stall: { w: 32, h: 32, block: [0, 1, 1], draw: 'stall' },
  stall_fruit: { w: 32, h: 32, block: [0, 1, 1], draw: 'stall', opt: { awning: '#3a8a5a', goods: ['#f0c040', '#e07a4a', '#e8453a'] } },
  stall_flower: { w: 32, h: 32, block: [0, 1, 1], draw: 'stall', opt: { awning: '#c86a9a', goods: ['#f293b0', '#fffbe8', '#9fc6ff', '#f6d55c'] } },
  planter: { w: 16, h: 16, block: [0, 0, 1], draw: 'planter' },
  hedge: { w: 16, h: 16, block: [0, 0, 1], draw: 'hedge' },
  easel: { w: 18, h: 32, block: [0, 0, 1], draw: 'easel' },
  mailbox: { w: 16, h: 16, block: [0, 0, 1], draw: 'mailbox' },
  laundry: { w: 32, h: 26, block: [0, 1, 1], draw: 'laundry' },
  fruittree: { w: 32, h: 48, frames: 2, block: [0, 0, 1], draw: 'fruittree', center: true, sway: 30 },
  bigoak: { w: 48, h: 64, frames: 2, block: [0, 0, 1], draw: 'bigoak', center: true, sway: 40 },
  bakery: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#d97a8a', wall: '#f8eede', style: 'shop', awning: '#e88aa0', sign: 'bread' }, windows: true },
  inn: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#8a4a3a', style: 'cabin', sign: 'mug' }, windows: true },
  townhall: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#4a5a8a', style: 'stone', sign: 'bell' }, windows: true },
  house_pink: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#c86a7a', wall: '#f8f0e8' }, windows: true },
  house_teal: { w: 80, h: 80, block: [2, 2, 3], draw: 'house', opt: { roof: '#3a9a9a', wall: '#f0e8d8' }, windows: true },
  tank: { w: 48, h: 32, block: [1, 1, 1], draw: 'tank', light: { dx: 0, dy: -16, r: 50, color: 0x8ad0ff } },
};

// Lights for building windows (pixel offsets from anchor bottom-centre)
for (const f of FURNITURE) {
  const big = f.kind === 'floor';
  OBJ['f_' + f.id] = {
    w: big ? 48 : 16, h: f.kind === 'wall' ? 16 : 32, draw: 'furn', opt: { ...f }, flat: big,
    block: big || f.kind === 'wall' ? null : [0, 0, 1],
    light: f.kind === 'lamp' ? { dx: 0, dy: -24, r: 70, color: 0xffc070 } : null
  };
}

export function windowLights(type) {
  const o = OBJ[type];
  if (!o || !o.windows) return [];
  const w = o.w;
  return [{ dx: 14 + 7 - w / 2, dy: -(80 - 57), r: 34, color: 0xffc070 }, { dx: (w - 28) + 7 - w / 2, dy: -(80 - 57), r: 34, color: 0xffc070 }];
}

export function buildObjectTextures(scene, mapId, season, types) {
  const b = biome(mapId, season);
  b.glowShroom = mapId === 'woods' || mapId === 'lake';
  for (const type of types) {
    const o = OBJ[type];
    if (!o) continue;
    // a few variants per tree type for visual diversity
    const variants = o.sway ? 3 : 1;
    for (let v = 0; v < variants; v++) {
      const frames = o.frames || 1;
      const key = 'obj_' + type + (v ? '_' + v : '');
      let sheet;
      if (o.sway) {
        const [c, g] = makeCanvas(o.w, o.h);
        const r = rng(hashStr(type + mapId + v + season));
        DRAW[o.draw](g, new Pix(g), b, r, 0, o.opt);
        outline(g, 0, 0, o.w, o.h, OL);
        groundShadow(g, o.w / 2, o.h - 2, o.w * 0.33, 3);
        sheet = sway(c, o.w, o.h, 2, o.sway);
      } else {
        const [c, g] = makeCanvas(o.w * frames, o.h);
        for (let f = 0; f < frames; f++) {
          const [fc, fg] = makeCanvas(o.w, o.h);
          const r = rng(hashStr(type + mapId + season));
          DRAW[o.draw](fg, new Pix(fg), b, r, f, o.opt);
          if (!o.flat) outline(fg, 0, 0, o.w, o.h, OL);
          if (o.block && !o.flat) groundShadow(fg, o.w / 2, o.h - 2, o.w * 0.4, 2.5);
          g.drawImage(fc, f * o.w, 0);
        }
        sheet = c;
      }
      addSheet(scene, key, sheet, o.w, o.h);
    }
  }
}

// Light texture: soft radial gradient
export function buildLightTexture(scene) {
  if (scene.textures.exists('light')) return;
  // Pixel-art light: soft core with stepped (posterized) rings and dithered edges
  const s = 64;
  const [c, g] = makeCanvas(s, s);
  const img = g.createImageData(s, s);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const d = Math.hypot(x + 0.5 - s / 2, y + 0.5 - s / 2) / (s / 2);
    let a = Math.max(0, 1 - d); a = a * a * (3 - 2 * a);
    const th = bayer[(y & 3) * 4 + (x & 3)] / 16;
    const q = Math.floor(a * 5 + th * 0.9) / 5;
    const i = (y * s + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.round(Math.min(1, q) * 255);
  }
  g.putImageData(img, 0, 0);
  scene.textures.addCanvas('light', c);
  scene.textures.get('light').setFilter(1);
}
