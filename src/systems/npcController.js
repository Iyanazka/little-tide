// Spawns NPCs on the current map according to schedules, makes them idle/wander, shows quest markers.
import { G, flag } from '../core/game.js';
import { NPCS } from '../data/npcs.js';
import { period, effectiveWeather } from '../core/clock.js';
import { npcHasMarker, isActive } from '../systems/quests.js';

export function npcLocation(id) {
  const n = NPCS[id], S = G.state;
  const per = period(S.time.min);
  if (n.questSpots) for (const [qid, loc] of Object.entries(n.questSpots)) if (isActive(qid) && (S.quests[qid].step || 0) <= (loc[2] ?? 1)) return [loc[0], loc[1]];
  let sched = flag('ending') && n.afterEnding ? n.afterEnding : n.schedule;
  let loc = sched[per];
  const w = effectiveWeather(S, n.map);
  if ((w === 'rain' || w === 'storm') && n.rain && per in n.rain && !(flag('ending') && n.afterEnding)) loc = n.rain[per];
  return loc || null;
}

export class NpcController {
  constructor(scene, mapData) {
    this.scene = scene; this.m = mapData; this.npcs = {};
    this.per = null;
  }
  refresh(instant) {
    const sc = this.scene;
    const want = {};
    for (const id of Object.keys(NPCS)) {
      const loc = npcLocation(id);
      if (loc && loc[0] === this.m.id && this.m.spots[loc[1]]) want[id] = this.m.spots[loc[1]];
    }
    for (const [id, n] of Object.entries(this.npcs)) {
      const target = want[id];
      if (!target || target[0] !== n.home[0] || target[1] !== n.home[1]) {
        if (instant) { n.spr.destroy(); n.mark.destroy(); }
        else sc.tweens.add({ targets: [n.spr, n.mark], alpha: 0, duration: 500, onComplete: () => { n.spr.destroy(); n.mark.destroy(); } });
        delete this.npcs[id];
      }
    }
    for (const [id, spot] of Object.entries(want)) {
      if (this.npcs[id]) continue;
      const x = spot[0] * 16 + 8, y = spot[1] * 16 + 14;
      const spr = sc.add.sprite(x, y, 'npc_' + id, 0).setOrigin(0.5, 1).setDepth(y);
      spr.play({ key: `npc_${id}_idle_down`, startFrame: Math.floor(Math.random() * 3) });
      const mark = sc.add.image(x, y - 38, 'icon_exclaim').setDepth(9100).setVisible(false);
      if (!instant) { spr.setAlpha(0); sc.tweens.add({ targets: spr, alpha: 1, duration: 600 }); }
      this.npcs[id] = { id, spr, mark, home: spot, tx: spot[0], ty: spot[1], wait: 1000 + Math.random() * 3000, moving: false, dir: 'down', talking: false };
    }
  }
  setFacing(n, dir) {
    n.dir = dir;
    if (!n.spr?.active || !n.spr.anims) return;
    n.spr.play(`npc_${n.id}_idle_${dir}`, true);
  }
  update(dt) {
    const sc = this.scene;
    for (const n of Object.values(this.npcs)) {
      const show = npcHasMarker(n.id) && !n.talking;
      n.mark.setVisible(show);
      if (show) n.mark.setPosition(n.spr.x, n.spr.y - 40 + Math.sin(sc.time.now / 200) * 2);
      if (n.talking || n.moving) continue;
      n.wait -= dt;
      if (n.wait > 0) continue;
      n.wait = 2500 + Math.random() * 4500;
      if (Math.random() < 0.35) { this.setFacing(n, ['down', 'left', 'right', 'up'][Math.floor(Math.random() * 4)]); continue; }
      const dirs = [[0, 1, 'down'], [0, -1, 'up'], [1, 0, 'right'], [-1, 0, 'left']];
      const [dx, dy, dir] = dirs[Math.floor(Math.random() * 4)];
      const nx = n.tx + dx, ny = n.ty + dy;
      if (Math.abs(nx - n.home[0]) > 2 || Math.abs(ny - n.home[1]) > 2) continue;
      if (sc.tileBlocked(nx, ny) || sc.playerTileEquals(nx, ny)) continue;
      n.moving = true; n.tx = nx; n.ty = ny; n.dir = dir;
      n.spr.play(`npc_${n.id}_walk_${dir}`, true);
      sc.tweens.add({
        targets: n.spr, x: nx * 16 + 8, y: ny * 16 + 14, duration: 650,
        onUpdate: () => n.spr.setDepth(n.spr.y),
        onComplete: () => { n.moving = false; if (!n.talking && n.spr.active) n.spr.play(`npc_${n.id}_idle_${dir}`, true); }
      });
    }
  }
  nearest(px, py, maxD = 22) {
    let best = null, bd = maxD;
    for (const n of Object.values(this.npcs)) {
      const d = Math.hypot(n.spr.x - px, n.spr.y - 6 - py);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  markers() { return Object.values(this.npcs).filter((n) => npcHasMarker(n.id)).map((n) => [Math.floor(n.spr.x / 16), Math.floor(n.spr.y / 16)]); }
  blocksAt(px, py) {
    for (const n of Object.values(this.npcs)) if (Math.abs(n.spr.x - px) < 7 && Math.abs(n.spr.y - 3 - py) < 5) return true;
    return false;
  }
}
