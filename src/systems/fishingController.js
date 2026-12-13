// In-world fishing: charge, cast, bobber, waiting, bite, then hands off to the minigame scene.
import Phaser from 'phaser';
import { G, bus, gear, useEnergy, addFish, recordCatch, addCoins, fishValue } from '../core/game.js';
import { RARITY } from '../data/fish.js';
import { Input } from '../core/input.js';
import { pickFish } from './fishing.js';
import { isNight, effectiveWeather } from '../core/clock.js';
import { HAND } from '../art/characters.js';
import { Panels } from '../ui/panels.js';
import { drawRodWorld } from '../art/rodArt.js';

const DIRV = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

export class FishingController {
  constructor(scene) {
    this.scene = scene;
    this.state = 'idle';
    this.g = scene.add.graphics().setDepth(5000);
    this.bobber = scene.add.image(0, 0, 'bobber').setVisible(false).setDepth(4999).setOrigin(0.5, 1);
    this.ui = scene.add.graphics().setDepth(9500);
    this.mark = scene.add.image(0, 0, 'icon_exclaim').setVisible(false).setDepth(9500);
  }
  active() { return this.state !== 'idle'; }
  frameFor() {
    if (this.state === 'charge') return 6;
    if (this.state === 'idle') return null;
    return 7;
  }
  rodTip() {
    const p = this.scene.player, d = this.scene.facing;
    const fr = this.state === 'charge' ? 6 : 7;
    const [hx, hy] = HAND[d][fr];
    const ox = p.x - 10 + hx, oy = p.y - 32 + hy;
    const tips = { down: [0.4, 0.8], up: [-0.3, -1], left: [-0.95, -0.45], right: [0.95, -0.45] };
    const wind = { down: [0.4, -1], up: [-0.45, -0.8], left: [0.7, -0.8], right: [-0.7, -0.8] };
    const L = gear().rod.len || 14;
    const v = this.state === 'charge' ? wind[d] : tips[d];
    const t = [Math.round(v[0] * L), Math.round(v[1] * L)];
    return { hand: [ox, oy], tip: [ox + t[0], oy + t[1]] };
  }
  drawHeld() {
    const sc = this.scene, p = sc.player, d = sc.facing;
    if (!p || G.ui.blocking() && !G.ui.dlg) return;
    const bob = (p.anims?.currentFrame?.index || 0) % 2 ? 1 : 0;
    const H = { down: [6, -11, 12, -26], up: [-6, -13, -10, -30], left: [-4, -12, 7, -27], right: [4, -12, -7, -27] }[d];
    const hand = [Math.round(p.x + H[0]), Math.round(p.y + H[1] + bob)], tip = [Math.round(p.x + H[2]), Math.round(p.y + H[3] + bob)];
    this.g.setDepth(d === 'up' ? p.depth + 1 : p.depth - (d === 'down' ? -1 : 1));
    drawRodWorld(this.g, gear().rod, hand, tip, sc.time.now);
  }
  start() {
    if (this.state !== 'idle') return;
    if (G.state.energy <= 0) { G.ui.toast('Too tired to fish. Get some sleep!', 'energy'); return; }
    this.state = 'charge'; this.power = 0; this.pdir = 1;
  }
  update(dt) {
    const sc = this.scene, d = dt / 1000;
    this.g.clear(); this.ui.clear(); this.g.setDepth(5000);
    if (this.state === 'idle') { this.mark.setVisible(false); this.drawHeld(); return; }
    const { hand, tip } = this.rodTip();
    // rod
    drawRodWorld(this.g, gear().rod, hand, tip, sc.time.now);

    if (this.state === 'charge') {
      this.power += this.pdir * d * 1.1;
      if (this.power >= 1) { this.power = 1; this.pdir = -1; }
      if (this.power <= 0) { this.power = 0; this.pdir = 1; }
      const p = sc.player, bx = p.x - 12, by = p.y - 42;
      this.ui.fillStyle(0x22192c, 1).fillRect(bx - 1, by - 1, 26, 6);
      this.ui.fillStyle(0xf7e8c8, 1).fillRect(bx, by, 24, 4);
      const c = this.power > 0.85 ? 0x5ab04a : this.power > 0.5 ? 0xf0c040 : 0xe07a4a;
      this.ui.fillStyle(c, 1).fillRect(bx, by, Math.round(24 * this.power), 4);
      if (!Input.isHeld('fish')) this.cast();
      return;
    }
    if (this.bob) {
      const b = this.bob;
      if (this.state === 'cast') {
        b.t += d / b.dur;
        const t = Math.min(1, b.t);
        b.x = b.sx + (b.ex - b.sx) * t; b.y = b.sy + (b.ey - b.sy) * t - Math.sin(t * Math.PI) * b.arc;
        if (t >= 1) this.land();
      } else if (this.state === 'wait' || this.state === 'bite' || this.state === 'reel') {
        b.x = b.ex; b.y = b.ey + Math.sin(sc.time.now / 350) * 0.8;
        if (this.state === 'bite') b.y = b.ey + 3;
        if (this.state === 'reel') { b.x = b.ex + Math.sin(sc.time.now / 60) * 2; b.y = b.ey + 2 + Math.sin(sc.time.now / 90); }
        if (this.nibble > 0) { this.nibble -= dt; b.y += 1.5; }
      }
      this.bobber.setPosition(Math.round(b.x), Math.round(b.y) + 3).setVisible(true);
      // fishing line with sag
      this.g.lineStyle(1, parseInt(gear().rod.look.line.slice(1), 16), 0.85);
      const sag = this.state === 'cast' ? 0 : (this.state === 'reel' ? 1 : 6);
      let px = tip[0], py = tip[1];
      for (let i = 1; i <= 12; i++) {
        const t = i / 12;
        const x = tip[0] + (b.x - tip[0]) * t, y = tip[1] + (b.y - tip[1]) * t + Math.sin(t * Math.PI) * sag;
        this.g.lineBetween(px, py, x, y); px = x; py = y;
      }
    }
    if (this.state === 'wait') {
      this.timer -= dt;
      this.nibT -= dt;
      if (this.nibT <= 0) { this.nibT = 700 + Math.random() * 1800; this.nibble = 120; this.ripple(0.4); if (Math.random() < 0.5) G.audio.sfx('plop', { vol: 0.25, rate: 1.4 }); }
      if (Input.justPressed('fish')) { Input.consume('fish'); this.reelIn('You reel the line back in.'); return; }
      if (this.timer <= 0) {
        this.state = 'bite'; this.biteT = 900 + G.state.upgrades.assist * 120;
        G.audio.sfx('bite'); G.audio.sfx('splash', { vol: 0.5, rate: 1.3 }); this.ripple(1);
        this.mark.setVisible(true);
        if (G.settings.shake) sc.cameras.main.shake(120, 0.002);
      }
    } else if (this.state === 'bite') {
      this.mark.setPosition(sc.player.x, sc.player.y - 42 + Math.sin(sc.time.now / 50));
      this.biteT -= dt;
      if (Input.justPressed('fish') || Input.justPressed('interact')) { Input.consume('fish'); Input.consume('interact'); this.hook(); }
      else if (this.biteT <= 0) { this.mark.setVisible(false); this.reelIn('Too slow! The fish stole your bait.'); }
    } else if (this.state === 'reel') {
      this.splT = (this.splT || 0) - dt;
      if (this.splT <= 0) { this.splT = 250; this.ripple(0.8); }
    }
  }
  ripple(s) {
    if (!this.bob) return;
    const r = this.scene.add.image(this.bob.ex, this.bob.ey + 4, 'ripple').setDepth(-14).setScale(0.3 * s).setAlpha(0.9);
    this.scene.tweens.add({ targets: r, scale: 1.2 * s + 0.4, alpha: 0, duration: 700, onComplete: () => r.destroy() });
  }
  cast() {
    const sc = this.scene, g = gear();
    const [dx, dy] = DIRV[sc.facing];
    const ptx = Math.floor(sc.player.x / 16), pty = Math.floor((sc.player.y - 4) / 16);
    const dist = 1 + Math.round(this.power * (g.dist - 1));
    // find first water tile along the cast (so short casts from docks work), else land spot
    let tx = ptx + dx * dist, ty = pty + dy * dist, water = null;
    for (let k = dist; k >= 1; k--) {
      const x = ptx + dx * k, y = pty + dy * k;
      const w = sc.waterAt(x, y);
      if (w) { tx = x; ty = y; water = w; break; }
    }
    const { tip } = this.rodTip();
    this.state = 'cast';
    this.water = water; this.tile = [tx, ty];
    this.bob = { sx: tip[0], sy: tip[1], ex: tx * 16 + 8, ey: ty * 16 + 9, t: 0, dur: 0.3 + dist * 0.06, arc: 16 + dist * 5, x: tip[0], y: tip[1] };
    G.audio.sfx('cast');
    useEnergy(2);
  }
  land() {
    if (!this.water) {
      G.audio.sfx('step');
      this.reelIn('The bobber lands on dry ground. Aim for the water!');
      return;
    }
    G.audio.sfx('splash', { vol: 0.7 }); this.ripple(1);
    const g = gear();
    const w = effectiveWeather(G.state, this.scene.mapId);
    let t = (2600 + Math.random() * 7000) * (1 - g.speed);
    this.hot = this.scene.life?.hotspotAt(this.tile[0], this.tile[1]);
    if (this.hot) { t *= 0.5; G.ui.toast('Bubbles! A good fishing spot.', 'fish'); }
    if (w === 'rain' || w === 'storm') t *= 0.8;
    this.timer = t; this.nibT = 900; this.nibble = 0;
    this.state = 'wait';
  }
  hook() {
    this.mark.setVisible(false);
    const pick = pickFish(this.scene.mapId, this.water, this.hot ? 0.06 : 0);
    this.state = 'reel';
    if (RARITY[pick.fish.rarity].tier >= 3) { const cam = this.scene.cameras.main; const z0 = cam.zoom; this.scene.tweens.add({ targets: cam, zoom: z0 + 1, duration: 500, yoyo: true, hold: 600, ease: 'Sine.easeInOut' }); G.audio.sfx('secret', { vol: 0.6, rate: 0.7 }); }
    this.scene.scene.launch('Fishing', {
      pick, gear: gear(),
      onDone: (ok, reason, extra) => this.finish(ok, reason, pick, extra || {})
    });
  }
  async finish(ok, reason, pick, extra = {}) {
    const sc = this.scene, S0 = G.state;
    if (extra.treasure) { const c = 60 + Math.floor(Math.random() * 240); addCoins(c); G.ui.toast(`Treasure chest! +${c} coins`, 'chest'); }
    if (!ok) {
      if ((S0.streak || 0) >= 3) G.ui.toast(`Streak of ${S0.streak} broken!`, 'fish');
      S0.streak = 0;
      G.audio.sfx(reason === 'snap' ? 'snap' : 'escape');
      this.reelIn(reason === 'snap' ? 'The line snapped! Ease off when the fish thrashes.' : 'The fish got away...');
      return;
    }
    // fish leaps to the player
    const f = sc.add.image(this.bob.ex, this.bob.ey, 'fish_' + pick.fish.id).setDepth(9400);
    G.audio.sfx('splash');
    this.clear();
    sc.tweens.add({ targets: f, x: sc.player.x, duration: 450, ease: 'Linear' });
    sc.tweens.add({ targets: f, y: sc.player.y - 48, duration: 220, ease: 'Quad.easeOut', yoyo: false, onComplete: () => sc.tweens.add({ targets: f, y: sc.player.y - 34, duration: 230, ease: 'Quad.easeIn' }) });
    await new Promise((r) => sc.time.delayedCall(480, r));
    G.audio.sfx('catch');
    sc.player.setFrame(sc.dirRow() * 10 + 6);
    S0.streak = (S0.streak || 0) + 1;
    let bonus = 0;
    if (extra.perfect) bonus += Math.round(fishValue({ id: pick.fish.id, size: pick.size }) * 0.25);
    if (S0.streak >= 3) bonus += S0.streak * 8;
    if (bonus) { addCoins(bonus); G.ui.toast(`${extra.perfect ? 'PERFECT catch! ' : ''}${S0.streak >= 3 ? 'Streak x' + S0.streak + '! ' : ''}+${bonus} coins`, 'star'); }
    const rec = recordCatch(pick.fish.id, pick.size);
    const full = !addFish(pick.fish.id, pick.size);
    const S = G.state;
    bus.emit('catch', { fish: pick.fish.id, size: pick.size, map: sc.mapId, night: isNight(S.time.min), weather: effectiveWeather(S, sc.mapId), water: this.water });
    await Panels.showCatch({ fish: pick.fish, size: pick.size, isNew: rec.isNew, record: rec.record, full });
    f.destroy();
    this.state = 'idle';
  }
  reelIn(msg) {
    if (msg) G.ui.toast(msg, 'fish');
    this.clear();
    this.state = 'idle';
  }
  clear() {
    this.bob = null; this.bobber.setVisible(false); this.mark.setVisible(false); this.g.clear(); this.ui.clear();
  }
  cancel() { if (this.state !== 'reel') { this.clear(); this.state = 'idle'; } }
}
