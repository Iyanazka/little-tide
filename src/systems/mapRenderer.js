// Turns map data into Phaser tilemap layers + sorted object sprites + light sources.
import Phaser from 'phaser';
import { buildMap } from '../data/maps.js';
import { buildTileset } from '../art/tiles.js';
import { OBJ, buildObjectTextures, windowLights } from '../art/objects.js';
import { FURNITURE } from '../data/items.js';

export const TILE = 16;

export function objPixel(ob) {
  const o = OBJ[ob.type];
  const wt = Math.max(1, Math.round(o.w / 16));
  const x = ob.x * TILE + (o.center || wt % 2 === 1 ? TILE / 2 : TILE);
  const y = (ob.y + 1) * TILE;
  return [x, y];
}

export function renderMap(scene, mapId, season, homeLevel = 0, opts = {}) {
  const m = buildMap(mapId, season, homeLevel);
  const anim = buildTileset(scene, mapId, season, 'tiles');
  const types = new Set(m.objs.map((o) => o.type));
  if (mapId === 'home') for (const f of FURNITURE) types.add('f_' + f.id);
  for (const c of m.critters || []) types.add(c.type);
  buildObjectTextures(scene, mapId, season, [...types]);

  const tm = scene.make.tilemap({ tileWidth: TILE, tileHeight: TILE, width: m.w, height: m.h });
  const ts = tm.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0);
  const rows = (arr) => { const out = []; for (let y = 0; y < m.h; y++) out.push(arr.slice(y * m.w, (y + 1) * m.w)); return out; };
  const ground = tm.createBlankLayer('ground', ts, 0, 0);
  ground.putTilesAt(rows(m.g), 0, 0);
  ground.setDepth(-20);
  const edges = tm.createBlankLayer('edges', ts, 0, 0);
  edges.putTilesAt(rows(m.edges), 0, 0);
  edges.setDepth(-19);

  const sprites = [], lights = [];
  for (const ob of m.objs) {
    const o = OBJ[ob.type];
    const key = 'obj_' + ob.type + (ob.v ? '_' + ob.v : '');
    const [x, y] = objPixel(ob);
    const s = scene.add.sprite(x, y, key, 0).setOrigin(0.5, 1);
    s.setDepth(o.flat ? -15 : y);
    s.obData = ob;
    const frames = o.sway ? 2 : (o.frames || 1);
    if (frames > 1 && ob.type !== 'lighthouse') {
      const ak = 'a_' + key;
      if (scene.anims.exists(ak)) scene.anims.remove(ak);
      const rate = o.sway ? 0.9 : 1000 / (o.anim || 600);
      scene.anims.create({ key: ak, frames: Array.from({ length: frames }, (_, i) => ({ key, frame: i })), frameRate: rate, repeat: -1 });
      s.play({ key: ak, startFrame: Math.floor(Math.random() * frames), delay: Math.random() * 1500 });
    }
    sprites.push(s);
    if (o.light) lights.push({ x: x + o.light.dx, y: y + o.light.dy, r: o.light.r, color: o.light.color, src: s });
    for (const wl of windowLights(ob.type)) lights.push({ x: x + wl.dx, y: y + wl.dy, r: wl.r, color: wl.color, window: true });
  }
  scene.time.addEvent({ delay: 170, loop: true, callback: () => anim.step() });
  return { m, ground, edges, sprites, lights, biome: anim.biome, blocked: Uint8Array.from(m.blocked) };
}
