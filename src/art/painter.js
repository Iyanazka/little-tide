// Low-level pixel painting helpers used by every procedural art generator.
// All art in Little Tide is generated at runtime from code, so it can be swapped
// for hand-drawn sprite sheets later (see src/art/README in the repo docs).

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function hex(c) {
  if (Array.isArray(c)) return c;
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function toHex([r, g, b]) {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}
// Darken toward a cool purple shadow, lighten toward a warm highlight (pixel-art hue shifting)
export function shade(c, t) {
  return t < 0 ? mix(c, '#1d1530', -t) : mix(c, '#fff6d8', t);
}
export function ramp(base) {
  return [shade(base, -0.55), shade(base, -0.3), base, shade(base, 0.22), shade(base, 0.45)];
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  return [c, g];
}

export class Pix {
  constructor(g) { this.g = g; }
  px(x, y, c) { this.g.fillStyle = c; this.g.fillRect(x | 0, y | 0, 1, 1); }
  rect(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  hline(x, y, w, c) { this.rect(x, y, w, 1, c); }
  vline(x, y, h, c) { this.rect(x, y, 1, h, c); }
  ellipse(cx, cy, rx, ry, c) {
    this.g.fillStyle = c;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.g.fillRect(x, y, 1, 1);
      }
    }
  }
  // Shaded blob lit from the top-left using a 5 step ramp with ordered dithering
  blob(cx, cy, rx, ry, rmp, rand, opts = {}) {
    const lx = -0.55, ly = -0.75;
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        let l = -(dx * lx + dy * ly) * 0.8 + nz * 0.45; // -0.8..1.25
        if (opts.noise) l += (rand() - 0.5) * opts.noise;
        let v = (l + 0.45) * 2.4; // 0..~4
        const th = bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
        let i = Math.round(v + th * 0.9);
        i = Math.max(opts.min ?? 0, Math.min(rmp.length - 1, i));
        this.px(x, y, rmp[i]);
      }
    }
  }
  line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
}

// Draws a 1px outline around all opaque pixels inside a region.
export function outline(g, x0, y0, w, h, color = '#21182b') {
  const img = g.getImageData(x0, y0, w, h);
  const d = img.data;
  const src = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 40 ? 1 : 0;
  const [r, gg, b] = hex(color);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (src[i]) continue;
      const n = (x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w]);
      if (n) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
    }
  }
  g.putImageData(img, x0, y0);
}

// Soft drop shadow drawn underneath existing pixels.
export function groundShadow(g, cx, cy, rx, ry, alpha = 0.28) {
  g.save();
  g.globalCompositeOperation = 'destination-over';
  g.fillStyle = `rgba(20,12,30,${alpha})`;
  const p = new Pix(g);
  p.ellipse(cx, cy, rx, ry, `rgba(20,12,30,${alpha})`);
  g.restore();
}

// Render a string pixel map: rows of chars, '.' transparent, other chars map to palette.
export function pixmap(g, ox, oy, rows, pal) {
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch === '.' || ch === ' ') continue;
      const c = pal[ch];
      if (!c) continue;
      g.fillStyle = c; g.fillRect(ox + x, oy + y, 1, 1);
    }
  }
}

// Mirror a canvas region horizontally into a destination.
export function mirrorInto(dstG, src, sx, sy, w, h, dx, dy) {
  dstG.save();
  dstG.translate(dx + w, dy);
  dstG.scale(-1, 1);
  dstG.drawImage(src, sx, sy, w, h, 0, 0, w, h);
  dstG.restore();
}

// Register a canvas as a Phaser texture with numbered frames of fixed size.
export function addSheet(scene, key, canvas, fw, fh) {
  const tm = scene.textures;
  if (tm.exists(key)) tm.remove(key);
  const tex = tm.addCanvas(key, canvas);
  const cols = Math.floor(canvas.width / fw), rows = Math.floor(canvas.height / fh);
  let i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) tex.add(i++, 0, c * fw, r * fh, fw, fh);
  return tex;
}
export function addImage(scene, key, canvas) {
  const tm = scene.textures;
  if (tm.exists(key)) tm.remove(key);
  return tm.addCanvas(key, canvas);
}
