// Rod visuals: every rod tier has its own look in the UI (32x32 icon) and in the world (drawn per frame).
import { makeCanvas, Pix, outline, shade } from './painter.js';

const toInt = (hex) => parseInt(hex.slice(1), 16);
const cache = {};

// Colour of the shaft at position t (0 = grip end, 1 = tip)
function shaftColor(look, t, i) {
  const [a, b] = look.shaft;
  if (look.stripes) return Math.floor(i / 2) % 2 ? b : a;
  if (look.segments && i % Math.max(3, Math.round(10 / look.segments)) === 0) return look.node;
  if (look.nodes && i % 4 === 0) return look.nodes;
  if (look.accent && i % 6 === 3) return look.accent;
  return t < 0.5 ? a : b;
}

export function rodCanvas(rod) {
  if (cache[rod.id]) return cache[rod.id];
  const [c, g] = makeCanvas(32, 32);
  const p = new Pix(g), L = rod.look;
  const n = 26;
  for (let i = 0; i < n; i++) {
    const t = i / n, x = 3 + i, y = 28 - i;
    const gripLen = L.gripLen || 3;
    let col = i < gripLen + 2 ? L.grip : shaftColor(L, t, i);
    p.px(x, y, col);
    if (i < gripLen + 2) p.px(x + 1, y, shade(L.grip, -0.25));
    else if (t < 0.55) p.px(x + 1, y, shade(col, -0.3));
    if (L.guides && i > gripLen + 4 && i % 5 === 0) p.px(x - 1, y - 1, L.guides);
  }
  if (L.reel) { const rx = 8, ry = 24; p.ellipse(rx, ry, L.reel.r, L.reel.r, L.reel.c); p.px(rx, ry, shade(L.reel.c, -0.5)); p.px(rx - 1, ry - 1, '#ffffff'); }
  // line + tip
  p.px(29, 2, L.tip); p.px(30, 2, L.tip);
  for (let y = 3; y < 14; y++) p.px(30, y, L.line);
  if (L.gem) { p.ellipse(6, 27, 1.5, 1.5, L.gem); p.px(5, 26, '#ffffff'); }
  outline(g, 0, 0, 32, 32, '#22192c');
  if (L.glow) {
    g.save(); g.globalCompositeOperation = 'destination-over';
    const grd = g.createRadialGradient(22, 10, 0, 22, 10, 14);
    const gc = '#' + L.glow.toString(16).padStart(6, '0');
    grd.addColorStop(0, gc + 'aa'); grd.addColorStop(1, gc + '00');
    g.fillStyle = grd; g.fillRect(0, 0, 32, 32); g.restore();
  }
  cache[rod.id] = c;
  return c;
}
const urls = {};
export function rodURL(rod) { return (urls[rod.id] ||= rodCanvas(rod).toDataURL()); }

// Draw the held rod in the world with Phaser Graphics from hand to tip
export function drawRodWorld(gfx, rod, hand, tip, time) {
  const L = rod.look;
  const dx = tip[0] - hand[0], dy = tip[1] - hand[1];
  const n = Math.max(2, Math.round(Math.hypot(dx, dy)));
  const gripLen = (L.gripLen || 3) + 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = Math.round(hand[0] + dx * t), y = Math.round(hand[1] + dy * t);
    const col = i < gripLen ? L.grip : shaftColor(L, t, i);
    gfx.fillStyle(toInt(col), 1).fillRect(x, y, 1, 1);
    if (L.guides && i > gripLen + 2 && i % 5 === 0) gfx.fillStyle(toInt(L.guides), 1).fillRect(x, y - 1, 1, 1);
  }
  if (L.reel) {
    const rx = Math.round(hand[0] + dx * (gripLen / n)), ry = Math.round(hand[1] + dy * (gripLen / n)) + 1;
    gfx.fillStyle(0x22192c, 1).fillRect(rx - 1, ry - 1, L.reel.r + 1, L.reel.r + 1);
    gfx.fillStyle(toInt(L.reel.c), 1).fillRect(rx - 1, ry - 1, L.reel.r, L.reel.r);
  }
  gfx.fillStyle(toInt(L.tip), 1).fillRect(tip[0], tip[1], 1, 1);
  if (L.glow) {
    const a = 0.35 + Math.sin(time / 250) * 0.15;
    gfx.fillStyle(L.glow, a).fillCircle(tip[0], tip[1], 3);
    if (L.gem) gfx.fillStyle(toInt(L.gem), 1).fillRect(hand[0], hand[1], 2, 2);
  }
}
