// Map layouts. Each map is authored from code with explicit coordinates for landmarks and
// seeded scatter for natural detail. Output is a tile grid + object list + metadata, which the
// WorldScene turns into Phaser tilemap layers. (run `node tools/export-tiled.mjs` to export them as Tiled .tmj files)
import { T, WATER_TILES, BLOCK_TILES } from '../art/tiles.js';
import { OBJ } from '../art/objects.js';
import { rng } from '../art/painter.js';
import { HOME_LEVELS } from './items.js';

class MapGrid {
  constructor(id, w, h, fill, seed) {
    Object.assign(this, { id, w, h });
    this.critters = []; this.areas = []; this.labels = [];
    this.g = new Array(w * h).fill(fill);
    this.wk = new Array(w * h).fill(null);
    this.occ = new Uint8Array(w * h);
    this.objs = []; this.inter = []; this.spots = {}; this.spawns = {}; this.zones = [];
    this.r = rng(seed);
  }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.in(x, y) ? this.g[y * this.w + x] : -1; }
  set(x, y, t, kind) {
    if (!this.in(x, y)) return;
    this.g[y * this.w + x] = t;
    this.wk[y * this.w + x] = WATER_TILES.has(t) ? (kind || this.wk[y * this.w + x] || 'pond') : null;
  }
  rect(x, y, w, h, t, kind) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, t, kind); }
  ellipse(cx, cy, rx, ry, t, kind, wob = 0.12) {
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const a = Math.atan2(y - cy, x - cx);
      const k = 1 + Math.sin(a * 3 + cx) * wob + Math.cos(a * 5 + cy) * wob * 0.6;
      const dx = (x + 0.5 - cx) / (rx * k), dy = (y + 0.5 - cy) / (ry * k);
      if (dx * dx + dy * dy <= 1) this.set(x, y, t, kind);
    }
  }
  line(pts, width, t, kind, onlyIf) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 3;
      for (let s = 0; s <= steps; s++) {
        const x = x0 + (x1 - x0) * (s / steps), y = y0 + (y1 - y0) * (s / steps);
        for (let dy = 0; dy < width; dy++) for (let dx = 0; dx < width; dx++) {
          const tx = Math.round(x - width / 2 + dx), ty = Math.round(y - width / 2 + dy);
          if (!onlyIf || onlyIf(this.get(tx, ty))) this.set(tx, ty, t, kind);
        }
      }
    }
  }
  obj(type, x, y, extra = {}) {
    const o = OBJ[type];
    if (!o || !this.in(x, y)) return null;
    const ob = { type, x, y, ...extra };
    this.objs.push(ob);
    const [l, r, h] = o.block || [0, 0, 0];
    const wt = Math.max(1, Math.round(o.w / 16));
    const ml = o.center ? 0 : Math.floor((wt - 1) / 2), mr = o.center ? 0 : wt - 1 - ml;
    for (let j = y - Math.max(h, 1) + 1; j <= y; j++) for (let i = x - Math.max(l, ml); i <= x + Math.max(r, mr); i++) if (this.in(i, j)) this.occ[j * this.w + i] = 1;
    return ob;
  }
  free(x, y, pad = 0) {
    for (let j = y - pad; j <= y + pad; j++) for (let i = x - pad; i <= x + pad; i++) {
      if (!this.in(i, j) || this.occ[j * this.w + i]) return false;
    }
    return true;
  }
  scatter(types, count, area, okTiles, pad = 0, extraCheck) {
    const [ax, ay, aw, ah] = area || [0, 0, this.w, this.h];
    let placed = 0, tries = 0;
    while (placed < count && tries < count * 25) {
      tries++;
      const x = ax + Math.floor(this.r() * aw), y = ay + Math.floor(this.r() * ah);
      const t = this.get(x, y);
      if (!okTiles.includes(t) || !this.free(x, y, pad)) continue;
      if (extraCheck && !extraCheck(x, y)) continue;
      const ty = types[Math.floor(this.r() * types.length)];
      const v = OBJ[ty]?.sway ? Math.floor(this.r() * 3) : 0;
      this.obj(ty, x, y, { v });
      placed++;
    }
  }
  near(x, y, tiles, d = 1) {
    for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (tiles.includes(this.get(x + i, y + j))) return true;
    return false;
  }
  inter_(x, y, data) { this.inter.push({ x, y, ...data }); }
  vary(from, to, chance) {
    for (let i = 0; i < this.g.length; i++) if (this.g[i] === from && this.r() < chance) this.g[i] = to;
  }
  finalize() {
    const { w, h } = this;
    const isW = (x, y) => { const t = this.get(x, y); return t === T.DEEP || t === T.SHALLOW || t === T.FALLS; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = this.get(x, y);
      if (t !== T.DEEP) continue;
      let shore = false;
      for (let j = -1; j <= 1 && !shore; j++) for (let i = -1; i <= 1; i++) {
        const n = this.get(x + i, y + j);
        if (n !== -1 && !WATER_TILES.has(n) && n !== T.DOCK && n !== T.BRIDGE_H && n !== T.BRIDGE_V) { shore = true; break; }
      }
      if (shore) this.g[y * w + x] = T.SHALLOW;
    }
    this.edges = new Array(w * h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = this.get(x, y);
      if (WATER_TILES.has(t) || t === T.DOCK || t === T.BRIDGE_H || t === T.BRIDGE_V || t === T.CLIFF || t === T.WALL || t === T.WALL2 || t === T.WALLTOP) continue;
      let m = 0;
      if (isW(x, y - 1)) m |= 1; if (isW(x + 1, y)) m |= 2; if (isW(x, y + 1)) m |= 4; if (isW(x - 1, y)) m |= 8;
      if (m) this.edges[y * w + x] = T.EDGE + m;
    }
    this.blocked = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (BLOCK_TILES.has(this.g[i])) this.blocked[i] = 1;
    for (const ob of this.objs) {
      const o = OBJ[ob.type];
      if (!o.block || ob.noBlock) continue;
      const [l, r, hh] = o.block;
      for (let j = ob.y - hh + 1; j <= ob.y; j++) for (let i = ob.x - l; i <= ob.x + r; i++) if (this.in(i, j)) this.blocked[j * w + i] = 1;
    }
    for (const it of this.inter) if (it.block && this.in(it.x, it.y)) this.blocked[it.y * w + it.x] = 1;
    return this;
  }
}

const GRASSY = [T.GRASS, T.GRASS2, T.GRASSF, T.GRASS3];

function tidehaven(season) {
  const m = new MapGrid('tidehaven', 64, 48, T.GRASS, 1001);
  const shore = (x) => 38 + Math.round(Math.sin(x * 0.35) * 0.8);
  for (let x = 0; x < 64; x++) {
    const s = shore(x);
    for (let y = s - 4; y < s; y++) m.set(x, y, T.SAND);
    for (let y = s; y < 48; y++) m.set(x, y, T.DEEP, 'ocean');
  }
  // pond
  m.ellipse(54, 6, 5, 3, T.DEEP, 'pond');
  // roads & plaza
  m.rect(31, 0, 2, 34, T.PATH); m.rect(3, 21, 58, 2, T.PATH);
  m.rect(25, 15, 14, 13, T.STONE);
  m.rect(9, 12, 1, 9, T.PATH); m.rect(20, 14, 1, 7, T.PATH); m.rect(43, 14, 1, 7, T.PATH); m.rect(51, 19, 1, 2, T.PATH);
  m.rect(40, 23, 1, 9, T.PATH); m.rect(14, 23, 1, 6, T.PATH); m.rect(22, 23, 1, 8, T.PATH); m.rect(58, 18, 1, 3, T.PATH);
  // lighthouse platform
  m.rect(55, 30, 8, 6, T.STONE);
  // docks
  m.rect(30, shore(30) - 1, 4, 47 - shore(30) + 1, T.DOCK);
  m.rect(12, shore(12) - 1, 2, 44 - shore(12) + 1, T.DOCK);
  // garden
  m.rect(6, 13, 7, 1, T.DIRT);
  // buildings
  m.obj('home', 9, 11); m.inter_(9, 11, { kind: 'door', to: 'home', block: true });
  m.obj('fishmarket', 20, 13); m.inter_(20, 13, { kind: 'shop', shop: 'fish', npc: 'mira', block: true });
  m.obj('tackleshop', 43, 13); m.inter_(43, 13, { kind: 'shop', shop: 'tackle', npc: 'hollis', block: true });
  m.obj('workshop', 51, 18); m.inter_(51, 18, { kind: 'shop', shop: 'decor', npc: 'juniper', block: true });
  m.obj('office', 40, 31); m.inter_(40, 31, { kind: 'sign', text: 'Harbor Office. "Back soon, out on the docks." - Capt. O. Brask', block: true });
  m.obj('house_blue', 14, 28); m.inter_(14, 28, { kind: 'sign', text: 'The Fenwick house. You hear Pip practising a sea shanty inside.', block: true });
  m.obj('house_purple', 22, 30); m.inter_(22, 30, { kind: 'sign', text: 'Mira\'s home. A chipped blue lantern hangs by the door.', block: true });
  m.obj('house_green', 58, 17); m.inter_(58, 17, { kind: 'sign', text: 'Hollis\'s house. A sign says: "No visitors before coffee."', block: true });
  m.obj('lighthouse', 59, 33); m.inter_(59, 33, { kind: 'lighthouse', block: true });
  m.obj('well', 31, 20); m.inter_(31, 20, { kind: 'well' }); m.inter_(32, 20, { kind: 'well' });
  m.obj('bench', 27, 17); m.obj('bench', 35, 17); m.obj('bench', 27, 25);
  m.obj('sign', 29, 16); m.inter_(29, 16, { kind: 'board' });
  m.obj('sign', 11, 13); m.inter_(11, 13, { kind: 'sign', text: 'Wren\'s Cottage. "Fish gently. Love loudly."' });
  m.obj('chest', 12, 12, { noBlock: false }); m.inter_(12, 12, { kind: 'bin' });
  for (const [x, y] of [[25, 15], [38, 15], [25, 27], [38, 27], [31, 31], [31, 2], [9, 20], [43, 20], [12, 35], [34, 35], [56, 30], [51, 21]]) m.obj('lamp', x, y);
  // garden fence
  for (let x = 5; x <= 13; x++) if (x !== 9) m.obj('fence', x, 15);
  for (let x = 6; x <= 12; x += 2) m.obj('flowers', x, 14);
  // harbor props
  for (const [t, x, y] of [['crate', 29, 34], ['crate', 28, 34], ['barrel', 34, 34], ['barrel', 35, 33], ['nets', 25, 34], ['bucket', 33, 36], ['crate', 44, 33], ['barrel', 45, 32], ['post', 29, 39], ['post', 34, 39], ['post', 11, 38]]) m.obj(t, x, y);
  m.obj('sailboat', 36, 44); m.inter_(34, 43, { kind: 'boat' }); m.inter_(34, 44, { kind: 'boat' }); m.inter_(34, 42, { kind: 'boat' });
  m.obj('tidepool', 4, 35); m.inter_(4, 35, { kind: 'secret', id: 'tidepool_coin' }); m.inter_(5, 35, { kind: 'secret', id: 'tidepool_coin' });
  m.obj('glint', 12, 45); m.inter_(12, 45, { kind: 'secret', id: 'tide_bottle', glint: true });
  m.obj('driftwood', 48, 36);
  if (season === 3) { m.obj('snowman', 35, 24); }
  // pond decor
  m.scatter(['reeds', 'reeds', 'flowers'], 10, [47, 1, 15, 11], GRASSY, 0, (x, y) => m.near(x, y, [T.DEEP]));
  // --- busier village: more buildings, market, gardens, critters ---
  m.rect(26, 12, 1, 3, T.PATH); m.rect(36, 12, 1, 3, T.PATH); m.rect(15, 6, 1, 15, T.PATH); m.rect(47, 23, 1, 4, T.PATH); m.rect(5, 23, 1, 6, T.PATH);
  m.obj('inn', 26, 11); m.inter_(26, 11, { kind: 'shop', shop: 'inn', npc: 'lena', block: true });
  m.obj('bakery', 36, 11); m.inter_(36, 11, { kind: 'shop', shop: 'bakery', npc: 'bram', block: true });
  m.obj('townhall', 15, 5); m.inter_(15, 5, { kind: 'sign', text: 'Tidehaven Town Hall. A fresh notice is nailed to the door: "HARBOR REDEVELOPMENT PLAN - by order of Mayor T. Pike."', block: true });
  m.obj('house_pink', 47, 27); m.inter_(47, 27, { kind: 'sign', text: 'The clinic and home of Rosa Fenwick. A sign reads: "Scraped knees fixed. Broken hearts listened to."', block: true });
  m.obj('house_teal', 5, 28); m.inter_(5, 28, { kind: 'sign', text: 'Bram the baker\'s house. It smells like cinnamon even from out here.', block: true });
  m.obj('stall_fruit', 28, 23); m.obj('stall_flower', 34, 23);
  m.inter_(28, 23, { kind: 'sign', text: 'A fruit stall. "Help yourself, pay Bram later!" says a chalk sign.' }); m.inter_(34, 23, { kind: 'sign', text: 'Juniper\'s flower stall, with bundles of seasonal blooms.' });
  m.obj('easel', 24, 35); m.inter_(24, 35, { kind: 'sign', text: 'An easel with a half-finished painting of the dark lighthouse. In the corner, tiny letters: "Brinewell Co. survey sketch #12".' });
  for (const [x, y] of [[24, 13], [28, 13], [34, 13], [38, 13], [13, 7], [17, 7], [45, 24], [49, 24], [17, 20], [23, 20], [40, 20], [46, 20]]) m.obj('planter', x, y);
  for (let x = 41; x <= 46; x++) m.obj('hedge', x, 7);
  for (let x = 2; x <= 8; x++) if (x !== 5) m.obj('hedge', x, 24);
  m.obj('mailbox', 8, 13); m.obj('laundry', 18, 27); m.obj('laundry', 50, 28);
  m.obj('bigoak', 20, 6); m.obj('fruittree', 4, 18); m.obj('fruittree', 11, 19); m.obj('fruittree', 54, 23); m.obj('fruittree', 61, 9);
  for (const [x, y] of [[26, 20], [36, 20], [15, 3], [47, 30], [5, 31], [26, 13]]) m.obj('lamp', x, y);
  m.critters = [
    { type: 'cat', x: 23, y: 16, name: 'Pudding' }, { type: 'cat', x: 47, y: 30, name: 'Captain Whiskers', color: '#6a6a7a' },
    { type: 'chicken', x: 6, y: 22 }, { type: 'chicken', x: 8, y: 21 }, { type: 'chicken', x: 3, y: 21 },
    { type: 'gull', x: 33, y: 41 }, { type: 'gull', x: 30, y: 44 }, { type: 'gull', x: 13, y: 41 }, { type: 'gull', x: 50, y: 36 }
  ];
  m.areas = [
    { name: 'Market Square', x: 24, y: 14, w: 16, h: 15 }, { name: 'Harbor Docks', x: 26, y: 33, w: 12, h: 15 },
    { name: "Wren's Cottage", x: 3, y: 5, w: 11, h: 11 }, { name: 'Lighthouse Point', x: 53, y: 28, w: 11, h: 10 },
    { name: 'Village Pond', x: 46, y: 0, w: 18, h: 12 }, { name: 'West Pier', x: 9, y: 33, w: 7, h: 15 },
    { name: 'Town Hall', x: 11, y: 0, w: 9, h: 9 }, { name: 'Beach', x: 0, y: 32, w: 64, h: 6 }
  ];
  m.labels = [
    { x: 9, y: 10, name: 'Home' }, { x: 20, y: 12, name: 'Fish Market' }, { x: 43, y: 12, name: 'Tackle Shop' }, { x: 51, y: 17, name: 'Workshop' },
    { x: 36, y: 10, name: 'Bakery' }, { x: 26, y: 10, name: 'Inn' }, { x: 15, y: 4, name: 'Town Hall' }, { x: 47, y: 26, name: 'Clinic' },
    { x: 40, y: 30, name: 'Harbor Office' }, { x: 33, y: 43, name: 'Boat' }, { x: 59, y: 31, name: 'Lighthouse' }, { x: 54, y: 6, name: 'Pond' }, { x: 31, y: 20, name: 'Well' }
  ];
  // nature
  m.vary(T.GRASS, T.GRASS2, 0.18); m.vary(T.GRASS, T.GRASSF, 0.08); m.vary(T.SAND, T.SAND2, 0.12); m.vary(T.PATH, T.PATH2, 0.2);
  m.scatter(['oak', 'oak', 'pine'], 40, [0, 0, 64, 5], GRASSY, 0);
  m.scatter(['oak', 'pine', 'bush'], 14, [0, 4, 4, 30], GRASSY, 0);
  m.scatter(['oak', 'bush', 'oak'], 18, [0, 0, 64, 34], GRASSY, 1);
  m.scatter(['flowers', 'tallgrass', 'flowers', 'rock', 'bush'], 70, [0, 0, 64, 36], GRASSY, 0);
  m.scatter(['rock', 'driftwood'], 6, [0, 30, 64, 10], [T.SAND, T.SAND2], 1);
  m.spots = {
    mira_shop: [20, 14], hollis_shop: [43, 14], juniper_shop: [51, 19], brask_dock: [32, 40], brask_office: [40, 32],
    plaza_bench: [28, 18], plaza_well: [33, 22], pip_beach: [18, 35], pip_pond: [50, 9], plaza_board: [30, 17],
    mira_home: [22, 31], hollis_pier: [13, 40], juniper_plaza: [36, 25], beach_west: [6, 34], lighthouse: [58, 35],
    bram_shop: [36, 12], bram_plaza: [29, 21], lena_inn: [26, 12], lena_plaza: [33, 18], mayor_hall: [15, 7], mayor_plaza: [31, 18], mayor_docks: [36, 36],
    rosa_clinic: [47, 28], rosa_plaza: [30, 26], ezra_beach: [25, 36], ezra_pier: [12, 37], pip_lost: [12, 43], inn_porch: [27, 13]
  };
  m.spawns = { boat: [32, 42, 'up'], home: [9, 12, 'down'], default: [31, 24, 'down'] };
  m.zones.push({ id: 'lighthouse_view', x: 55, y: 34, w: 8, h: 2 });
  return m;
}

function woods(season) {
  const m = new MapGrid('woods', 60, 48, T.DARK, 2002);
  m.vary(T.DARK, T.DARK2, 0.25);
  m.ellipse(40, 18, 9, 6, T.GRASS); m.ellipse(12, 14, 6, 5, T.GRASS); m.ellipse(52, 8, 7, 5, T.GRASS);
  m.ellipse(10, 40, 9, 7, T.GRASS); m.ellipse(46, 38, 6, 4, T.GRASS);
  m.line([[22, -1], [24, 8], [20, 16], [26, 24], [29, 32], [27, 40], [30, 48]], 3, T.DEEP, 'river');
  m.ellipse(8, 43, 7, 4, T.DEEP, 'river');
  m.ellipse(52, 7, 4, 2.5, T.DEEP, 'spring');
  // paths
  const P = (pts) => m.line(pts, 2, T.PATH, null, (t) => !WATER_TILES.has(t));
  P([[8, 37], [8, 30], [50, 30]]); P([[40, 30], [40, 16]]); P([[40, 20], [14, 18], [12, 15]]); P([[46, 30], [46, 37]]);
  // bridge
  for (let x = 0; x < 60; x++) for (let y = 29; y <= 30; y++) if (WATER_TILES.has(m.get(x, y))) m.set(x, y, T.BRIDGE_H);
  for (let x = 0; x < 60; x++) for (let y = 18; y <= 20; y++) if (WATER_TILES.has(m.get(x, y)) && x > 15 && x < 30) m.set(x, y, T.BRIDGE_H);
  m.rect(8, 38, 2, 4, T.DOCK);
  m.obj('boat', 11, 43); m.inter_(10, 41, { kind: 'boat' }); m.inter_(10, 40, { kind: 'boat' }); m.inter_(10, 42, { kind: 'boat' });
  m.obj('cabin', 40, 15); m.inter_(40, 15, { kind: 'sign', text: 'Fern\'s cabin. Bundles of dried herbs hang by the door.', block: true });
  m.obj('campfire', 44, 19); m.obj('log', 42, 21); m.obj('stump', 36, 20);
  m.obj('fairyring', 12, 15); m.inter_(12, 15, { kind: 'secret', id: 'fairy_ring' }); m.inter_(12, 14, { kind: 'secret', id: 'fairy_ring' });
  m.obj('log', 46, 38); m.inter_(46, 38, { kind: 'secret', id: 'hollow_log' }); m.inter_(47, 38, { kind: 'secret', id: 'hollow_log' });
  m.obj('sign', 10, 31); m.inter_(10, 31, { kind: 'sign', text: 'Whispering Woods. "Walk softly. The trees are listening."' });
  m.obj('glint', 55, 9); m.inter_(55, 9, { kind: 'secret', id: 'spring_coin', glint: true });
  for (const [x, y] of [[38, 22], [8, 33], [24, 30]]) m.obj('lamp', x, y);
  // secret gap to the hidden spring (tall grass instead of trees)
  for (let y = 11; y <= 16; y++) { m.set(50, y, T.GRASS3); m.set(51, y, T.GRASS3); m.obj('tallgrass', 50, y); }
  m.zones.push({ id: 'hidden_spring', x: 47, y: 4, w: 10, h: 7 });
  m.scatter(['reeds'], 30, [0, 0, 60, 48], [T.DARK, T.DARK2, T.GRASS], 0, (x, y) => m.near(x, y, [T.DEEP, T.SHALLOW]));
  m.scatter(['oak', 'pine', 'oak', 'birch'], 330, [0, 0, 60, 48], [T.DARK, T.DARK2], 0, (x, y) => !m.near(x, y, [T.PATH, T.BRIDGE_H, T.DOCK], 1));
  m.scatter(['mushroom', 'flowers', 'tallgrass', 'bush', 'rock', 'stump', 'log'], 80, [0, 0, 60, 48], [T.DARK, T.DARK2, T.GRASS], 0);
  m.scatter(['flowers', 'flowers', 'tallgrass'], 30, [0, 0, 60, 48], [T.GRASS], 0);
  m.vary(T.GRASS, T.GRASSF, 0.15);
  m.areas = [{ name: 'Fern\'s Clearing', x: 31, y: 11, w: 18, h: 13 }, { name: 'Hidden Spring', x: 45, y: 2, w: 14, h: 10 }, { name: 'Fairy Glade', x: 6, y: 9, w: 12, h: 10 }, { name: 'Old Bridge', x: 22, y: 26, w: 12, h: 7 }, { name: 'Landing', x: 0, y: 34, w: 18, h: 14 }];
  m.labels = [{ x: 40, y: 13, name: 'Fern\'s Cabin' }, { x: 9, y: 40, name: 'Boat' }, { x: 12, y: 13, name: 'Fairy Ring' }, { x: 28, y: 29, name: 'Bridge' }, { x: 46, y: 36, name: 'Hollow Log' }];
  m.spots = { fern_cabin: [40, 17], fern_river: [33, 31], fern_spring: [49, 13], fern_ring: [14, 17], landing: [9, 36] };
  m.spawns = { boat: [9, 39, 'up'], default: [9, 36, 'up'] };
  return m;
}

function lake(season) {
  const m = new MapGrid('lake', 56, 44, T.GRASS, 3003);
  m.ellipse(28, 17, 17, 10, T.DEEP, 'lake');
  m.ellipse(28, 15, 4.5, 3, T.RUIN, null, 0.05);
  m.vary(T.RUIN, T.MOSS, 0.3);
  for (let y = 18; y <= 28; y++) for (const x of [28, 29]) if (WATER_TILES.has(m.get(x, y))) m.set(x, y, T.BRIDGE_V);
  const P = (pts) => m.line(pts, 2, T.PATH, null, (t) => !WATER_TILES.has(t) && t !== T.BRIDGE_V);
  P([[39, 30], [9, 30], [9, 23]]); P([[28, 30], [28, 27]]); P([[39, 30], [39, 27]]); P([[39, 30], [50, 34], [50, 40]]);
  for (let y = 22; y <= 27; y++) { if (WATER_TILES.has(m.get(38, y)) || y >= 26) { m.set(38, y, T.DOCK); m.set(39, y, T.DOCK); } }
  m.obj('boat', 41, 24); m.inter_(40, 23, { kind: 'boat' }); m.inter_(40, 24, { kind: 'boat' }); m.inter_(40, 22, { kind: 'boat' });
  m.obj('altar', 27, 15); m.inter_(27, 15, { kind: 'secret', id: 'moon_altar' }); m.inter_(28, 15, { kind: 'secret', id: 'moon_altar' });
  m.obj('pillar', 25, 14); m.obj('pillar', 31, 14); m.obj('brokenpillar', 25, 17); m.obj('brokenpillar', 31, 17);
  m.rect(6, 3, 6, 4, T.RUIN); m.obj('pillar', 7, 4); m.obj('brokenpillar', 10, 5); m.obj('pillar', 46, 5); m.obj('brokenpillar', 49, 6);
  m.rect(44, 3, 8, 5, T.MOSS);
  m.obj('tent', 9, 21); m.inter_(9, 21, { kind: 'sign', text: 'Selene\'s tent. Star charts are pinned all over the canvas.', block: true });
  m.obj('telescope', 12, 20); m.obj('campfire', 11, 24);
  m.obj('crystal', 50, 4); m.inter_(50, 4, { kind: 'secret', id: 'star_rock' });
  m.obj('sign', 37, 31); m.inter_(37, 31, { kind: 'sign', text: 'Moonlight Lake. "What the lake remembers, the moon returns."' });
  m.obj('glint', 4, 40); m.inter_(4, 40, { kind: 'secret', id: 'lake_coin', glint: true });
  for (const [x, y] of [[30, 31], [20, 31], [40, 31]]) m.obj('lamp', x, y);
  m.scatter(['lilypad'], 26, [0, 0, 56, 44], [T.SHALLOW, T.DEEP], 0);
  m.scatter(['reeds'], 30, [0, 0, 56, 44], [T.GRASS], 0, (x, y) => m.near(x, y, [T.DEEP, T.SHALLOW]));
  m.scatter(['birch', 'birch', 'oak'], 70, [0, 0, 56, 44], [T.GRASS], 1, (x, y) => !m.near(x, y, [T.PATH, T.DOCK], 1));
  m.scatter(['flowers', 'flowers', 'tallgrass', 'rock', 'bush'], 90, [0, 0, 56, 44], [T.GRASS], 0);
  m.vary(T.GRASS, T.GRASSF, 0.22); m.vary(T.GRASS, T.GRASS2, 0.15);
  m.areas = [{ name: 'Moon Island Ruins', x: 22, y: 11, w: 13, h: 9 }, { name: 'Stargazer Camp', x: 3, y: 16, w: 13, h: 11 }, { name: 'Lake Dock', x: 34, y: 20, w: 9, h: 12 }, { name: 'North Ruins', x: 3, y: 0, w: 50, h: 8 }];
  m.labels = [{ x: 28, y: 14, name: 'Moon Altar' }, { x: 9, y: 19, name: 'Selene\'s Tent' }, { x: 40, y: 22, name: 'Boat' }];
  m.spots = { selene_tent: [10, 23], selene_shore: [22, 30], selene_island: [29, 17], landing: [39, 29] };
  m.spawns = { boat: [39, 27, 'down'], default: [39, 29, 'down'] };
  return m;
}

function coast(season) {
  const m = new MapGrid('coast', 64, 40, T.SAND, 4004);
  m.ellipse(14, 4, 20, 9, T.GRASS, null, 0.08); m.ellipse(34, 4, 10, 6, T.GRASS, null, 0.1);
  const shoreX = (y) => 47 + Math.round(Math.sin(y * 0.3) * 1.5);
  for (let y = 0; y < 40; y++) for (let x = shoreX(y); x < 64; x++) m.set(x, y, T.DEEP, 'ocean');
  for (let x = 0; x < 64; x++) for (let y = 36 + Math.round(Math.sin(x * 0.4)); y < 40; y++) m.set(x, y, T.DEEP, 'ocean');
  m.ellipse(20, 27, 5, 3, T.DEEP, 'lagoon');
  const P = (pts) => m.line(pts, 2, T.PATH2, null, (t) => !WATER_TILES.has(t));
  P([[47, 18], [30, 18], [30, 10]]); P([[30, 18], [12, 18], [12, 17]]);
  for (let x = 40; x <= 57; x++) for (const y of [18, 19]) if (WATER_TILES.has(m.get(x, y)) || x >= 45) m.set(x, y, T.DOCK);
  m.obj('sailboat', 60, 18); m.inter_(58, 18, { kind: 'boat' }); m.inter_(58, 19, { kind: 'boat' }); m.inter_(58, 17, { kind: 'boat' });
  m.obj('boathouse', 30, 9); m.inter_(30, 9, { kind: 'sign', text: 'Kai\'s boathouse. Surfboards and half-built canoes everywhere.', block: true });
  m.obj('hut', 12, 16); m.inter_(12, 16, { kind: 'sign', text: 'Nana Coral\'s hut. It smells of sea salt and ginger tea.', block: true });
  const shells = [[6, 23], [25, 33], [37, 25], [43, 11], [40, 33]];
  shells.forEach(([x, y], i) => { m.obj('shell', x, y); m.inter_(x, y, { kind: 'secret', id: 'shell_' + (i + 1), shell: true }); });
  m.obj('glint', 4, 31); m.inter_(4, 31, { kind: 'secret', id: 'buried_chest', glint: true });
  m.obj('driftwood', 6, 30); m.obj('driftwood', 8, 33);
  m.obj('tidepool', 38, 29); m.obj('tidepool', 26, 22);
  for (const [t, x, y] of [['crate', 44, 16], ['barrel', 45, 16], ['nets', 34, 15], ['bucket', 41, 17], ['starfish', 33, 31], ['starfish', 16, 34]]) m.obj(t, x, y);
  m.obj('sign', 44, 20); m.inter_(44, 20, { kind: 'sign', text: 'Sunlit Coast. "Mind the tide. Love the tide."' });
  for (const [x, y] of [[40, 20], [30, 20], [14, 19]]) m.obj('lamp', x, y);
  m.obj('campfire', 22, 13); m.obj('log', 20, 14);
  m.scatter(['palm', 'palm', 'bush'], 34, [0, 0, 46, 34], [T.SAND, T.GRASS], 1, (x, y) => !m.near(x, y, [T.PATH2, T.DOCK], 1));
  m.scatter(['flowers', 'tallgrass', 'bush', 'flowers'], 40, [0, 0, 46, 12], [T.GRASS], 0);
  m.scatter(['rock', 'starfish', 'driftwood'], 12, [0, 20, 46, 16], [T.SAND], 1);
  m.vary(T.SAND, T.SAND2, 0.15); m.vary(T.GRASS, T.GRASSF, 0.2);
  m.areas = [{ name: 'Palm Grove', x: 0, y: 0, w: 40, h: 14 }, { name: 'Long Dock', x: 40, y: 15, w: 20, h: 6 }, { name: 'Lagoon', x: 12, y: 22, w: 16, h: 10 }, { name: 'Driftwood Beach', x: 0, y: 26, w: 12, h: 10 }];
  m.labels = [{ x: 30, y: 7, name: 'Boathouse' }, { x: 12, y: 14, name: 'Nana\'s Hut' }, { x: 58, y: 17, name: 'Boat' }, { x: 20, y: 27, name: 'Lagoon' }];
  m.spots = { kai_boathouse: [30, 11], kai_dock: [52, 18], coral_hut: [12, 18], coral_pools: [24, 21], landing: [46, 19] };
  m.spawns = { boat: [56, 18, 'left'], default: [50, 19, 'left'] };
  return m;
}

function highlands(season) {
  const m = new MapGrid('highlands', 56, 48, T.GRASS, 5005);
  m.vary(T.GRASS, T.GRAVEL, 0.05);
  m.rect(0, 0, 56, 2, T.CLIFF);
  m.rect(25, 0, 5, 8, T.FALLS, 'falls');
  m.ellipse(27.5, 11, 6, 3.5, T.DEEP, 'falls');
  m.line([[28, 13], [26, 20], [30, 28], [27, 36], [30, 44], [30, 48]], 3, T.DEEP, 'river');
  m.ellipse(43, 44, 10, 4, T.DEEP, 'river');
  m.ellipse(46, 9, 5, 3.5, T.DEEP, 'tarn');
  for (let x = 0; x < 56; x++) { if (!WATER_TILES.has(m.get(x, 24)) && !(x >= 9 && x <= 11)) m.set(x, 24, T.CLIFF); }
  const P = (pts) => m.line(pts, 2, T.PATH, null, (t) => !WATER_TILES.has(t) && t !== T.CLIFF);
  P([[42, 39], [42, 31], [10, 31], [10, 12]]); P([[10, 17], [44, 17], [44, 13]]);
  for (let x = 9; x <= 11; x++) m.set(x, 24, T.GRAVEL);
  for (let x = 0; x < 56; x++) for (const y of [30, 31, 16, 17]) if (WATER_TILES.has(m.get(x, y))) m.set(x, y, T.BRIDGE_H);
  for (let y = 36; y <= 41; y++) { m.set(42, y, T.DOCK); m.set(41, y, T.DOCK); }
  m.obj('boat', 45, 42); m.inter_(43, 40, { kind: 'boat' }); m.inter_(43, 41, { kind: 'boat' }); m.inter_(43, 39, { kind: 'boat' });
  m.obj('stonehut', 10, 10); m.inter_(10, 10, { kind: 'sign', text: 'A stone hut. Someone has carved hundreds of tiny fish into the doorframe.', block: true });
  m.obj('campfire', 13, 13);
  for (const [x, y] of [[40, 6], [52, 9], [43, 13], [49, 12]]) m.obj('crystal', x, y);
  m.obj('boulder', 50, 15); m.inter_(50, 15, { kind: 'secret', id: 'echo_stone' }); m.inter_(51, 15, { kind: 'secret', id: 'echo_stone' });
  m.obj('sign', 40, 32); m.inter_(40, 32, { kind: 'sign', text: 'Misty Highlands. "Above the clouds, the old light waits."' });
  m.obj('glint', 3, 27); m.inter_(3, 27, { kind: 'secret', id: 'highland_coin', glint: true });
  for (const [x, y] of [[12, 30], [24, 16], [38, 30]]) m.obj('lamp', x, y);
  m.scatter(['pine', 'pine', 'pine', 'boulder'], 110, [0, 2, 56, 46], [T.GRASS, T.GRAVEL], 1, (x, y) => !m.near(x, y, [T.PATH, T.DOCK, T.BRIDGE_H, T.CLIFF], 1));
  m.scatter(['rock', 'flowers', 'tallgrass', 'bush'], 70, [0, 2, 56, 46], [T.GRASS], 0);
  m.scatter(['reeds'], 14, [0, 0, 56, 48], [T.GRASS], 0, (x, y) => m.near(x, y, [T.DEEP, T.SHALLOW]));
  m.areas = [{ name: 'Keeper\'s Hut', x: 4, y: 4, w: 13, h: 12 }, { name: 'Echo Tarn', x: 38, y: 3, w: 16, h: 13 }, { name: 'Great Falls', x: 20, y: 0, w: 15, h: 16 }, { name: 'Lower Lake', x: 30, y: 36, w: 26, h: 12 }];
  m.labels = [{ x: 10, y: 6, name: 'Keeper\'s Hut' }, { x: 46, y: 9, name: 'Echo Tarn' }, { x: 27, y: 5, name: 'Waterfall' }, { x: 43, y: 40, name: 'Boat' }];
  m.spots = { keeper_hut: [10, 12], keeper_tarn: [42, 13], keeper_falls: [22, 12], landing: [42, 35] };
  m.spawns = { boat: [42, 36, 'up'], default: [42, 35, 'up'] };
  return m;
}

function home(season, level = 0) {
  const W = HOME_LEVELS[level].width, H = 13;
  const m = new MapGrid('home', W, H, T.FLOOR, 6006);
  m.rect(0, 0, W, 1, T.WALLTOP); m.rect(0, 1, W, 1, T.WALL2); m.rect(0, 2, W, 1, T.WALL);
  for (let y = 0; y < H; y++) { m.set(0, y, T.WALLTOP); m.set(W - 1, y, T.WALLTOP); }
  m.rect(0, H - 1, W, 1, T.WALLTOP);
  const door = 9;
  m.set(door, H - 1, T.DOORMAT); m.set(door, H - 2, T.DOORMAT);
  m.rect(7, 7, 5, 3, T.RUG);
  const I = (x, y, data) => m.inter_(x, y, data);
  // bedroom corner
  m.obj('bed', 2, 4); for (const [x, y] of [[2, 3], [3, 3], [2, 4], [3, 4]]) I(x, y, { kind: 'bed' });
  m.obj('nightstand', 4, 3); I(4, 3, { kind: 'lamp' });
  m.obj('wardrobe', 5, 3); I(5, 3, { kind: 'wardrobe' });
  m.obj('desk', 6, 3); I(6, 3, { kind: 'desk' }); I(7, 3, { kind: 'desk' });
  // living room
  m.obj('fireplace', 8, 3); I(8, 3, { kind: 'fireplace' }); I(9, 3, { kind: 'fireplace' });
  m.obj('tank', 11, 3); for (const x of [10, 11, 12]) I(x, 3, { kind: 'aquarium' });
  m.obj('bookcase', 13, 3); I(13, 3, { kind: 'bookcase' });
  // kitchen
  m.obj('counter', 14, 3); I(14, 3, { kind: 'counter' });
  m.obj('stove', 15, 3); I(15, 3, { kind: 'stove' });
  m.obj('chest', 16, 3); I(16, 3, { kind: 'storage' });
  // dining
  m.obj('table', 8, 8); I(8, 8, { kind: 'table' }); I(9, 8, { kind: 'table' });
  m.obj('chair', 7, 8); m.obj('chair', 10, 8);
  m.obj('radio', 13, 7); I(13, 7, { kind: 'radio' });
  m.obj('pottedplant', 1, 11); I(1, 11, { kind: 'plant' });
  m.obj('pottedplant', W - 2, 11); I(W - 2, 11, { kind: 'plant' });
  // wall decor
  m.obj('wallwindow', 3, 2); I(3, 2, { kind: 'window' });
  m.obj('calendar', 10, 2); I(10, 2, { kind: 'calendar' });
  m.obj('wallwindow', 14, 2); I(14, 2, { kind: 'window' });
  m.obj('wallclock', 12, 2); I(12, 2, { kind: 'clock' });
  // extra rooms when the cottage is upgraded
  if (level >= 1) { m.obj('bookcase', 17, 3); I(17, 3, { kind: 'bookcase' }); m.obj('pottedplant', 18, 3); m.obj('wallwindow', 18, 2); I(18, 2, { kind: 'window' }); }
  if (level >= 2) { m.obj('radio', 21, 7); I(21, 7, { kind: 'radio' }); m.obj('wallwindow', 22, 2); I(22, 2, { kind: 'window' }); m.obj('pottedplant', 23, 3); }
  const slots = [
    { x: 5, y: 2, wall: true }, { x: 16, y: 2, wall: true },
    { x: 3, y: 9 }, { x: 5, y: 9 }, { x: 13, y: 10 }, { x: 15, y: 9 }, { x: 16, y: 6 },
    { x: 18, y: 6 }, { x: 18, y: 9 }, { x: 20, y: 2, wall: true }, { x: 21, y: 10 }, { x: 22, y: 6 }, { x: 23, y: 9 }, { x: 19, y: 11 },
  ].filter((s) => s.x < W - 1).slice(0, HOME_LEVELS[level].slots);
  m.slots = slots;
  slots.forEach((s, i) => m.inter_(s.x, s.y, { kind: 'slot', slot: i }));
  m.critters = [{ type: 'cat', x: 6, y: 9, name: 'Mochi', pet: true }];
  m.exits = [{ x: door, y: H - 1, to: 'tidehaven', spawn: 'home' }];
  m.spawns = { door: [door, H - 3, 'up'], default: [door, H - 3, 'up'], bed: [4, 5, 'down'] };
  m.areas = [{ name: 'Bedroom', x: 1, y: 3, w: 6, h: 4 }, { name: 'Kitchen', x: 13, y: 3, w: 5, h: 4 }, { name: 'Living Room', x: 1, y: 3, w: W, h: H }];
  m.labels = [];
  m.spots = {};
  return m;
}

export const MAP_INFO = {
  tidehaven: { name: 'Tidehaven Village', music: 'village', ambience: 'harbor', build: tidehaven },
  woods: { name: 'Whispering Woods', music: 'forest', ambience: 'forest', build: woods },
  lake: { name: 'Moonlight Lake', music: 'lake', ambience: 'lake', build: lake },
  coast: { name: 'Sunlit Coast', music: 'coast', ambience: 'ocean', build: coast },
  highlands: { name: 'Misty Highlands', music: 'highlands', ambience: 'wind', build: highlands },
  home: { name: "Wren's Cottage", music: 'home', ambience: 'indoor', build: home, interior: true },
};

const cache = {};
export function buildMap(id, season, homeLevel = 0) {
  const k = `${id}_${season}_${homeLevel}`;
  if (!cache[k]) cache[k] = MAP_INFO[id].build(season, homeLevel).finalize();
  return cache[k];
}
