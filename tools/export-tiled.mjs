// Exports every map to Tiled JSON (.tmj) so layouts can be opened and edited in the Tiled Map Editor.
// Usage: node tools/export-tiled.mjs   -> writes maps/<id>.tmj
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildMap, MAP_INFO } from '../src/data/maps.js';

mkdirSync('maps', { recursive: true });
for (const id of Object.keys(MAP_INFO)) {
  const m = buildMap(id, 0, 0);
  const gid = (t) => (t < 0 ? 0 : t + 1);
  const tmj = {
    type: 'map', version: '1.10', orientation: 'orthogonal', renderorder: 'right-down', infinite: false,
    width: m.w, height: m.h, tilewidth: 16, tileheight: 16, nextlayerid: 5, nextobjectid: m.objs.length + m.inter.length + 1,
    tilesets: [{ firstgid: 1, name: 'tiles', image: `tiles_${id}.png`, imagewidth: 256, imageheight: 48, tilewidth: 16, tileheight: 16, tilecount: 48, columns: 16 }],
    layers: [
      { id: 1, name: 'ground', type: 'tilelayer', width: m.w, height: m.h, x: 0, y: 0, opacity: 1, visible: true, data: m.g.map(gid) },
      { id: 2, name: 'edges', type: 'tilelayer', width: m.w, height: m.h, x: 0, y: 0, opacity: 1, visible: true, data: m.edges.map(gid) },
      { id: 3, name: 'objects', type: 'objectgroup', x: 0, y: 0, opacity: 1, visible: true,
        objects: m.objs.map((o, i) => ({ id: i + 1, name: o.type, type: o.type, x: o.x * 16, y: (o.y + 1) * 16, width: 16, height: 16, rotation: 0, visible: true })) },
      { id: 4, name: 'interactions', type: 'objectgroup', x: 0, y: 0, opacity: 1, visible: true,
        objects: m.inter.map((it, i) => ({ id: m.objs.length + i + 1, name: it.kind, type: it.kind, x: it.x * 16, y: it.y * 16, width: 16, height: 16, rotation: 0, visible: true,
          properties: Object.entries(it).filter(([k]) => !['x', 'y'].includes(k)).map(([k, v]) => ({ name: k, type: 'string', value: String(v) })) })) },
    ],
    properties: [{ name: 'collision', type: 'string', value: 'derived from tile ids + object footprints' }]
  };
  writeFileSync(`maps/${id}.tmj`, JSON.stringify(tmj));
  console.log('exported', id, `${m.w}x${m.h}`);
}
