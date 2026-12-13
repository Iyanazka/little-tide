import { makeCanvas, Pix, rng, ramp, shade, mix } from './painter.js';
import { biome } from './palettes.js';

export const TS = 16;
export const T = {
  GRASS: 0, GRASS2: 1, GRASS3: 2, GRASSF: 3, DARK: 4, DARK2: 5, PATH: 6, PATH2: 7,
  SAND: 8, SAND2: 9, STONE: 10, DIRT: 11, RUIN: 12, SNOW: 13, CLIFF: 14, BRIDGE_H: 15,
  BRIDGE_V: 16, DOCK: 17, FLOOR: 18, WALL: 19, WALLTOP: 20, ICE: 21, MOSS: 22, GRAVEL: 23,
  DEEP: 24, SHALLOW: 25, FALLS: 26, CLIFFTOP: 27, DOORMAT: 28, RUG: 29, WALL2: 30,
  EDGE: 32 // 32..47 bank edge overlays by 4 bit mask (N=1,E=2,S=4,W=8)
};
export const WATER_TILES = new Set([T.DEEP, T.SHALLOW, T.FALLS]);
export const BLOCK_TILES = new Set([T.DEEP, T.SHALLOW, T.FALLS, T.CLIFF, T.WALL, T.WALLTOP, T.WALL2]);
const COLS = 16, ROWS = 3;

function grass(p, r, base, dark, variant) {
  const rm = ramp(base);
  p.rect(0, 0, 16, 16, rm[2]);
  // soft tonal clumps
  for (let i = 0; i < 5; i++) {
    const cx = r() * 16, cy = r() * 16, rad = 2 + r() * 3, c = r() < 0.5 ? rm[1] : rm[3];
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad && r() < 0.55) p.px((cx + x + 16) % 16, (cy + y + 16) % 16, c);
  }
  for (let i = 0; i < 18; i++) p.px(r() * 16, r() * 16, r() < 0.5 ? rm[1] : rm[3]);
  // grass blades: dark root, light tip
  const blades = variant === 2 ? 14 : 9;
  for (let i = 0; i < blades; i++) {
    const x = (r() * 15) | 0, y = 3 + ((r() * 12) | 0), hgt = 2 + ((r() * 2) | 0), lean = r() < 0.5 ? -1 : 1;
    for (let k = 0; k < hgt; k++) p.px(x + (k === hgt - 1 ? lean : 0), y - k, k === 0 ? rm[0] : k === hgt - 1 ? rm[4] : rm[1]);
  }
  if (variant === 1) for (let i = 0; i < 4; i++) { const x = r() * 14 + 1, y = r() * 14 + 1; p.px(x, y, rm[4]); p.px(x + 1, y + 1, rm[3]); }
  if (variant === 2) for (let i = 0; i < 2; i++) { const x = r() * 13 + 1, y = r() * 13 + 1; p.px(x, y, '#9a8a6a'); p.px(x + 1, y, '#c8b890'); }
  void dark;
}

function drawWater(p, b, frame, kind) {
  const deep = kind === 'deep';
  const base = deep ? b.deep : mix(b.water, b.sand, 0.12);
  const rm = ramp(base);
  p.rect(0, 0, 16, 16, rm[2]);
  // soft vertical variation
  for (let y = 0; y < 16; y += 4) p.rect(0, y + ((frame + y) % 3 === 0 ? 1 : 0), 16, 1, deep ? rm[1] : rm[3]);
  // moving wave crests
  const ph = frame * 2;
  for (let k = 0; k < 3; k++) {
    const y = (k * 6 + 2 + (k === 1 ? 1 : 0)) % 16;
    const x0 = (k * 7 + ph) % 16;
    for (let i = 0; i < 4; i++) p.px((x0 + i) % 16, y, deep ? rm[3] : rm[4]);
    p.px((x0 + 1) % 16, (y + 1) % 16, rm[3]);
  }
  if (!deep && (frame % 2 === 0)) { p.px((5 + frame * 3) % 16, 11, '#ffffff'); p.px((12 + frame) % 16, 4, '#e8fbff'); }
}

function drawFalls(p, b, frame) {
  const rm = ramp(mix(b.water, '#ffffff', 0.25));
  p.rect(0, 0, 16, 16, rm[2]);
  for (let x = 0; x < 16; x++) {
    const off = (x * 5 + frame * 4) % 16;
    const c = x % 3 === 0 ? rm[4] : x % 3 === 1 ? rm[3] : rm[1];
    for (let y = 0; y < 16; y++) if ((y + off) % 7 < 3) p.px(x, y, c);
  }
  p.rect(0, 0, 16, 1, '#ffffff');
}

export function drawTile(p, idx, b, r, frame = 0) {
  const R = (c) => ramp(c);
  switch (idx) {
    case T.GRASS: grass(p, r, b.grassS, b.darkS, 0); break;
    case T.GRASS2: grass(p, r, b.grassS, b.darkS, 1); break;
    case T.GRASS3: grass(p, r, mix(b.grassS, b.darkS, 0.35), b.darkS, 2); break;
    case T.GRASSF: {
      grass(p, r, b.grassS, b.darkS, 0);
      if (b.season !== 3) for (let i = 0; i < 4; i++) {
        const x = 2 + r() * 12, y = 2 + r() * 12, c = b.flowers[(r() * b.flowers.length) | 0];
        p.px(x, y, c); p.px(x + 1, y, shade(c, -0.2)); p.px(x, y + 1, shade(c, -0.3));
      }
      break;
    }
    case T.DARK: case T.DARK2: {
      const rm = R(b.darkS);
      p.rect(0, 0, 16, 16, rm[1]);
      for (let i = 0; i < 40; i++) p.px(r() * 16, r() * 16, r() < 0.6 ? rm[0] : rm[2]);
      if (idx === T.DARK2) for (let i = 0; i < 5; i++) {
        const x = r() * 14, y = r() * 14, c = b.season === 2 ? '#c46a2a' : b.season === 3 ? '#dfe6ee' : rm[3];
        p.px(x, y, c); p.px(x + 1, y, c);
      }
      break;
    }
    case T.PATH: case T.PATH2: {
      const rm = R(idx === T.PATH ? b.path : b.path2);
      p.rect(0, 0, 16, 16, rm[2]);
      if (b === null) break;
      // cobbles
      for (let i = 0; i < 7; i++) {
        const x = (r() * 13) | 0, y = (r() * 13) | 0, w = 3 + ((r() * 2) | 0);
        p.rect(x, y, w, 2, rm[3]); p.rect(x, y + 2, w, 1, rm[1]); p.px(x, y, rm[4]);
      }
      for (let i = 0; i < 10; i++) p.px(r() * 16, r() * 16, rm[1]);
      if (b.season === 3) for (let i = 0; i < 8; i++) p.px(r() * 16, r() * 16, '#f2f6fa');
      break;
    }
    case T.SAND: case T.SAND2: {
      const rm = R(b.sand);
      p.rect(0, 0, 16, 16, rm[2]);
      for (let i = 0; i < 30; i++) p.px(r() * 16, r() * 16, r() < 0.5 ? rm[1] : rm[3]);
      if (idx === T.SAND2) { p.px(4 + r() * 8, 4 + r() * 8, '#fff0f0'); p.px(9, 10, rm[0]); p.rect(3, 12, 3, 1, rm[1]); }
      break;
    }
    case T.STONE: {
      const rm = R(b.stone);
      p.rect(0, 0, 16, 16, rm[1]);
      const bricks = [[0, 0, 7, 7], [8, 0, 8, 7], [0, 8, 4, 8], [5, 8, 7, 8], [13, 8, 3, 8]];
      for (const [x, y, w, h] of bricks) {
        p.rect(x, y, w - 1, h - 1, rm[2]); p.hline(x, y, w - 1, rm[3]); p.px(x, y, rm[4]);
        if (r() < 0.5) p.px(x + 2, y + 3, rm[1]);
      }
      if (b.season === 3) for (let i = 0; i < 6; i++) p.px(r() * 16, r() * 16, '#eef3f8');
      break;
    }
    case T.DIRT: {
      const rm = R(b.dirt);
      p.rect(0, 0, 16, 16, rm[2]);
      for (let i = 0; i < 34; i++) p.px(r() * 16, r() * 16, r() < 0.5 ? rm[1] : rm[3]);
      break;
    }
    case T.RUIN: case T.MOSS: {
      const rm = R(b.ruin);
      p.rect(0, 0, 16, 16, rm[1]);
      p.rect(0, 0, 7, 7, rm[2]); p.rect(8, 0, 8, 7, rm[2]); p.rect(0, 8, 16, 8, rm[2]);
      p.hline(0, 0, 7, rm[3]); p.hline(8, 0, 8, rm[3]); p.hline(0, 8, 16, rm[3]);
      p.rect(4, 11, 1, 3, rm[0]); p.px(5, 12, rm[0]);
      if (idx === T.MOSS) for (let i = 0; i < 18; i++) p.px(r() * 16, r() * 16, r() < 0.5 ? b.darkS : b.grassS);
      break;
    }
    case T.SNOW: {
      const rm = R('#e9f0f6');
      p.rect(0, 0, 16, 16, rm[2]);
      for (let i = 0; i < 20; i++) p.px(r() * 16, r() * 16, r() < 0.5 ? rm[1] : rm[4]);
      break;
    }
    case T.ICE: {
      const rm = R('#a8d4ec');
      p.rect(0, 0, 16, 16, rm[2]);
      p.line(2, 13, 9, 6, rm[4]); p.line(9, 6, 14, 4, rm[3]); p.px(5, 4, '#ffffff');
      break;
    }
    case T.GRAVEL: {
      const rm = R(b.stone);
      p.rect(0, 0, 16, 16, rm[1]);
      for (let i = 0; i < 14; i++) { const x = r() * 14, y = r() * 14; p.rect(x, y, 2, 2, rm[2]); p.px(x, y, rm[3]); }
      break;
    }
    case T.CLIFF: {
      const rm = R(b.cliff);
      p.rect(0, 0, 16, 16, rm[1]);
      for (let x = 0; x < 16; x += 4) { p.rect(x, 0, 3, 16, rm[2]); p.vline(x, 0, 16, rm[3]); }
      for (let i = 0; i < 10; i++) p.px(r() * 16, r() * 16, rm[0]);
      p.rect(0, 13, 16, 3, rm[0]);
      p.rect(0, 0, 16, 2, b.season === 3 ? '#eef3f8' : b.grassS);
      p.hline(0, 2, 16, shade(b.grassS, -0.4));
      break;
    }
    case T.CLIFFTOP: {
      grass(p, r, b.grassS, b.darkS, 0);
      p.rect(0, 14, 16, 2, shade(b.cliff, -0.2));
      break;
    }
    case T.BRIDGE_H: case T.BRIDGE_V: case T.DOCK: {
      const rm = R(b.wood);
      const hor = idx === T.BRIDGE_H;
      if (idx === T.DOCK) { p.rect(0, 0, 16, 16, shade(b.deep, -0.2)); }
      for (let k = 0; k < 4; k++) {
        if (hor) {
          const x = k * 4;
          p.rect(x, 0, 3, 16, rm[2]); p.vline(x, 0, 16, rm[3]); p.vline(x + 2, 0, 16, rm[1]);
          p.px(x + 1, 2, rm[0]); p.px(x + 1, 13, rm[0]);
        } else {
          const y = k * 4;
          p.rect(0, y, 16, 3, rm[2]); p.hline(0, y, 16, rm[3]); p.hline(0, y + 2, 16, rm[1]);
          p.px(2, y + 1, rm[0]); p.px(13, y + 1, rm[0]);
        }
      }
      if (idx !== T.DOCK) {
        if (hor) { p.rect(0, 0, 16, 2, rm[1]); p.rect(0, 14, 16, 2, rm[0]); }
        else { p.rect(0, 0, 2, 16, rm[1]); p.rect(14, 0, 2, 16, rm[0]); }
      }
      if (b.season === 3) for (let i = 0; i < 6; i++) p.px(r() * 16, r() * 16, '#eef3f8');
      break;
    }
    case T.FLOOR: {
      const rm = R(b.floor || b.wood);
      p.rect(0, 0, 16, 16, rm[2]);
      for (let y = 0; y < 16; y += 4) { p.hline(0, y + 3, 16, rm[1]); p.hline(0, y, 16, rm[3]); }
      p.vline((r() * 14) | 0, 0, 4, rm[1]); p.vline(((r() * 14) | 0), 8, 4, rm[1]);
      break;
    }
    case T.WALL: {
      const w = b.wall || '#efdcb8', rm = R(w), wr = R(b.wall2 || '#c99a6a');
      p.rect(0, 0, 16, 16, rm[2]);
      for (let x = 1; x < 16; x += 4) p.vline(x, 0, 10, rm[3]);
      for (let x = 3; x < 16; x += 8) { p.px(x, 3, '#d9a0a0'); p.px(x + 4, 7, '#a0b8d9'); }
      p.rect(0, 10, 16, 6, wr[2]); p.hline(0, 10, 16, wr[4]); p.hline(0, 15, 16, wr[0]);
      break;
    }
    case T.WALL2: {
      const rm = R(b.wall || '#efdcb8');
      p.rect(0, 0, 16, 16, rm[2]);
      for (let x = 1; x < 16; x += 4) p.vline(x, 0, 16, rm[3]);
      for (let x = 3; x < 16; x += 8) { p.px(x, 5, '#d9a0a0'); p.px(x + 4, 11, '#a0b8d9'); }
      p.hline(0, 0, 16, rm[1]);
      break;
    }
    case T.WALLTOP: {
      const rm = R(b.wall2 || '#c99a6a');
      p.rect(0, 0, 16, 16, rm[0]); p.rect(0, 12, 16, 4, rm[1]); p.hline(0, 12, 16, rm[3]);
      break;
    }
    case T.DOORMAT: {
      const rm = R(b.floor || b.wood);
      p.rect(0, 0, 16, 16, rm[2]);
      p.rect(2, 4, 12, 9, '#7a4a3a'); p.rect(3, 5, 10, 7, '#a8634a');
      for (let x = 4; x < 12; x += 2) p.px(x, 8, '#d99a6a');
      break;
    }
    case T.RUG: {
      p.rect(0, 0, 16, 16, '#8a3f4f'); p.rect(1, 1, 14, 14, '#b85a62'); p.rect(3, 3, 10, 10, '#d9c28a'); p.rect(5, 5, 6, 6, '#b85a62');
      break;
    }
    case T.DEEP: drawWater(p, b, frame, 'deep'); break;
    case T.SHALLOW: drawWater(p, b, frame, 'shallow'); break;
    case T.FALLS: drawFalls(p, b, frame); break;
    default:
      if (idx >= T.EDGE && idx < T.EDGE + 16) {
        const m = idx - T.EDGE;
        const lip = b.bank, hi = shade(b.bank, 0.35), lo = shade(b.bank, -0.35);
        if (m & 1) { p.rect(0, 0, 16, 2, lo); p.hline(0, 2, 16, hi); }
        if (m & 4) { p.rect(0, 13, 16, 3, lip); p.hline(0, 15, 16, lo); p.hline(0, 13, 16, hi); }
        if (m & 2) { p.rect(14, 0, 2, 16, lip); p.vline(15, 0, 16, lo); p.vline(13, 0, 16, hi); }
        if (m & 8) { p.rect(0, 0, 2, 16, lip); p.vline(0, 0, 16, lo); p.vline(2, 0, 16, hi); }
      }
  }
}

// Builds the map tileset as a canvas texture and returns an animator for water.
export function buildTileset(scene, mapId, season, key = 'tiles') {
  const b = biome(mapId, season);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, COLS * TS, ROWS * TS);
  const g = tex.getContext();
  g.imageSmoothingEnabled = false;
  const draw = (idx, frame) => {
    const [c, cg] = makeCanvas(TS, TS);
    drawTile(new Pix(cg), idx, b, rng(idx * 977 + 13 + (mapId.length * 31)), frame);
    const x = (idx % COLS) * TS, y = Math.floor(idx / COLS) * TS;
    g.clearRect(x, y, TS, TS);
    g.drawImage(c, x, y);
  };
  for (let i = 0; i < COLS * ROWS; i++) draw(i, 0);
  tex.refresh();
  // pre-render animated water frames
  const frames = {};
  for (const idx of [T.DEEP, T.SHALLOW, T.FALLS]) {
    frames[idx] = [];
    for (let f = 0; f < 8; f++) {
      const [c, cg] = makeCanvas(TS, TS);
      drawTile(new Pix(cg), idx, b, rng(idx * 977 + 13), f);
      frames[idx].push(c);
    }
  }
  let f = 0;
  return {
    biome: b,
    step() {
      f = (f + 1) % 8;
      for (const idx of [T.DEEP, T.SHALLOW, T.FALLS]) {
        const x = (idx % COLS) * TS, y = Math.floor(idx / COLS) * TS;
        g.clearRect(x, y, TS, TS);
        g.drawImage(frames[idx][idx === T.FALLS ? f : Math.floor(f / 2) * 2 % 8], x, y);
      }
      tex.refresh();
    }
  };
}

// Colour per tile for minimap rendering
export function tileColor(idx, b) {
  switch (idx) {
    case T.DEEP: return b.deep; case T.SHALLOW: return b.water; case T.FALLS: return '#cfe8ff';
    case T.PATH: case T.PATH2: return b.path; case T.SAND: case T.SAND2: return b.sand;
    case T.STONE: case T.GRAVEL: return b.stone; case T.DIRT: return b.dirt; case T.RUIN: case T.MOSS: return b.ruin;
    case T.SNOW: return '#e9f0f6'; case T.ICE: return '#a8d4ec'; case T.CLIFF: return b.cliff;
    case T.BRIDGE_H: case T.BRIDGE_V: case T.DOCK: return b.wood;
    case T.DARK: case T.DARK2: return b.darkS; case T.FLOOR: return b.floor || b.wood; case T.WALL: case T.WALLTOP: return '#8a6a4a';
    default: return b.grassS;
  }
}
