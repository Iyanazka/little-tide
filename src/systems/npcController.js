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
      const mark = sc.add.image(x, y - 32, 'icon_exclaim').setDepth(9100).setVisible(false);
      this.onSpawn?.(spr);
      if (!instant) { spr.setAlpha(0); sc.tweens.add({ targets: spr, alpha: 1, duration: 600 }); }
      const loc = npcLocation(id);
      const w = NPCS[id].work && loc && loc[1] === NPCS[id].work.spot ? NPCS[id].work : null;
      this.npcs[id] = { id, spr, mark, home: spot, tx: spot[0], ty: spot[1], wait: 1000 + Math.random() * 3000, moving: false, dir: 'down', talking: false, work: w, wt: Math.random() * 500, wf: 0 };
      if (w) { this.npcs[id].dir = w.dir; spr.play(`npc_${id}_idle_${w.dir}`); }
    }
  }
  setFacing(n, dir) {
    n.dir = dir;
    if (!n.spr?.active || !n.spr.anims) return;
    n.spr.play(`npc_${n.id}_idle_${dir}`, true);
  }
  update(dt) {
    const sc = this.scene;
    if (!this.gfx) {
      this.gfx = sc.add.graphics().setDepth(4990);
      this.fx = sc.add.particles(0, 0, 'dot', { lifespan: 600, speed: { min: 8, max: 22 }, angle: { min: 200, max: 340 }, gravityY: 60, alpha: { start: 1, end: 0 }, scale: 0.6, emitting: false }).setDepth(5000);
    }
    this.gfx.clear();
    for (const n of Object.values(this.npcs)) {
      const show = npcHasMarker(n.id) && !n.talking;
      n.mark.setVisible(show);
      if (show) n.mark.setPosition(n.spr.x, n.spr.y - 34 + Math.sin(sc.time.now / 200) * 2);
      if (n.work && !n.talking && n.spr.active) { this.doWork(n, dt); continue; }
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
  doWork(n, dt) {
    const sc = this.scene, w = n.work, rowI = ['down', 'left', 'right', 'up'].indexOf(w.dir);
    n.wt -= dt;
    const x = n.spr.x, y = n.spr.y;
    if (w.type === 'fish') {
      if (n.spr.anims.isPlaying) n.spr.anims.stop();
      n.spr.setFrame(rowI * 10 + 7);
      const dv = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[w.dir];
      const hand = [x + dv[0] * 7, y - 10 + (dv[1] < 0 ? -3 : 0)], tip = [x + dv[0] * 16 + (dv[1] ? 6 : 0), y - 19 + dv[1] * 6];
      const bob = [x + dv[0] * 34, y - 4 + dv[1] * 28 + Math.sin(sc.time.now / 400) * 1];
      this.gfx.lineStyle(1, 0x7a4e34, 1).lineBetween(hand[0], hand[1], tip[0], tip[1]);
      this.gfx.lineStyle(1, 0xf4f0e8, 0.7).lineBetween(tip[0], tip[1], bob[0], bob[1]);
      this.gfx.fillStyle(0xe8453a, 1).fillRect(bob[0] - 1, bob[1] - 1, 2, 2);
      if (n.wt <= 0) { n.wt = 4000 + Math.random() * 5000; }
      return;
    }
    if (n.wt > 0) return;
    n.wt = w.type === 'speech' ? 900 : 420;
    n.wf = 1 - n.wf;
    if (n.spr.anims.isPlaying) n.spr.anims.stop();
    n.spr.setFrame(rowI * 10 + (n.wf ? 8 : w.type === 'sweep' ? 2 : 0));
    const near = Math.hypot(sc.player.x - x, sc.player.y - y) < 90;
    const colors = { chop: 0xd8f0ff, hammer: 0xc8a070, knead: 0xffffff, sweep: 0xd8c8a8, rope: 0xd8cfb0, paint: [0xe8453a, 0x3d92c6, 0xf0c040] };
    if (n.wf && colors[w.type]) {
      const c = colors[w.type];
      this.fx.setParticleTint(Array.isArray(c) ? c[Math.floor(Math.random() * c.length)] : c);
      this.fx.emitParticleAt(x + (w.dir === 'up' ? 0 : 6), y - (w.type === 'sweep' ? 2 : 10), 2);
      if (near && w.type === 'hammer') G.audio.sfx('step_wood', { vol: 0.25, rate: 1.6 });
      if (near && w.type === 'chop') G.audio.sfx('step_stone', { vol: 0.2, rate: 1.4 });
      if (near && w.type === 'sweep' && Math.random() < 0.5) G.audio.sfx('rustle', { vol: 0.12, rate: 1.3 });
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
