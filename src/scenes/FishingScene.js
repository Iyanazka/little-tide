// The fishing minigame: keep the fish inside the catch zone, manage line tension during thrashes.
import Phaser from 'phaser';
import { G } from '../core/game.js';
import { Input } from '../core/input.js';
import { RARITY } from '../data/fish.js';
import { tr } from '../core/i18n.js';

export class FishingScene extends Phaser.Scene {
  constructor() { super('Fishing'); }
  init(data) { this.data_ = data; }
  create() {
    const { pick, gear } = this.data_;
    const d = pick.difficulty / 100;
    this.d = d; this.pick = pick; this.gear = gear;
    this.zoneH = Math.max(0.12, gear.zone - d * 0.08);
    this.zoneY = 0; this.vel = 0;
    this.fishY = 0.4; this.fishT = 0.5; this.fishV = 0;
    this.progress = 0.28; this.tension = 0;
    this.thrash = 0; this.nextMove = 0; this.t = 0; this.done = false;
    this.everOut = false; this.chest = Math.random() < 0.3 ? { y: 0.15 + Math.random() * 0.7, p: 0, at: 1.5 + Math.random() * 3, got: false } : null;
    this.chestImg = this.add.image(0, 0, 'icon_chest').setVisible(false);
    this.fx = this.add.text(0, 0, '', { fontFamily: 'Pixelify Sans, monospace', fontSize: '16px', color: '#ffe08a', stroke: '#22192c', strokeThickness: 5 }).setOrigin(0.5);
    this.pointer = false;
    this.input.on('pointerdown', (p) => { if (!this.isTouchButton(p)) this.pointer = true; });
    this.input.on('pointerup', () => { this.pointer = false; });
    this.g = this.add.graphics();
    this.fishImg = this.add.image(0, 0, 'fish_' + pick.fish.id).setTint(0x2a2040);
    this.label = this.add.text(0, 0, '', { fontFamily: 'Pixelify Sans, monospace', fontSize: '16px', color: '#fff6dc', stroke: '#22192c', strokeThickness: 4, align: 'center' }).setOrigin(0.5, 1);
    this.hint = this.add.text(0, 0, '', { fontFamily: 'Pixelify Sans, monospace', fontSize: '14px', color: '#fff6dc', stroke: '#22192c', strokeThickness: 4, align: 'center' }).setOrigin(0.5, 0);
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    this.reelSnd = 0;
    this.cameras.main.setAlpha(0);
    this.tweens.add({ targets: this.cameras.main, alpha: 1, duration: 180 });
  }
  isTouchButton() { return false; }
  layout() {
    const W = this.scale.width, H = this.scale.height;
    const s = Math.max(1, Math.min(3, Math.floor(Math.min(W, H) / 220)));
    this.S = s;
    this.barH = Math.round(Math.min(H * 0.62, 300 * s / 1.5));
    this.barW = 18 * s;
    this.x0 = Math.round(W * 0.5 + Math.min(W * 0.18, 160)) ;
    this.y0 = Math.round(H * 0.5 - this.barH / 2);
    this.fishImg.setScale(s);
    this.chestImg?.setScale(s * 1.4);
    this.label.setFontSize(10 + 4 * s).setPosition(this.x0 + this.barW / 2 + 8 * s, this.y0 - 8 * s);
    this.hint.setFontSize(8 + 3 * s).setPosition(this.x0 + this.barW / 2 + 8 * s, this.y0 + this.barH + 12 * s);
    const r = RARITY[this.pick.fish.rarity];
    this.label.setText(r.tier >= 3 ? `${tr(r.label)}!` : tr('Fish on!')).setColor(r.tier >= 3 ? r.color : '#fff6dc');
    this.hint.setText(tr(G.ui.touch ? 'Hold FISH to reel up' : 'Hold SPACE to reel up'));
  }
  holding() { return Input.isHeld('fish') || Input.isHeld('interact') || this.pointer; }
  update(time, dtms) {
    if (this.done) return;
    const dt = Math.min(0.05, dtms / 1000);
    this.t += dt;
    const d = this.d, g = this.gear, hold = this.holding();
    // catch zone physics
    if (hold) this.vel += 2.9 * dt; else this.vel -= 2.5 * dt;
    this.vel = Phaser.Math.Clamp(this.vel, -1.3, 1.3);
    this.zoneY += this.vel * dt;
    if (this.zoneY < 0) { this.zoneY = 0; this.vel = Math.abs(this.vel) * 0.25; }
    if (this.zoneY > 1 - this.zoneH) { this.zoneY = 1 - this.zoneH; this.vel = 0; }
    // fish behaviour
    this.nextMove -= dt;
    const beh = this.pick.fish.behavior === 'mixed' ? ['dart', 'smooth', 'sink', 'floater'][Math.floor(this.t / 3) % 4] : this.pick.fish.behavior;
    if (this.nextMove <= 0) {
      this.nextMove = (1.5 - d * 1.05) * (0.5 + Math.random());
      let tgt = Math.random();
      if (beh === 'sink') tgt = Math.random() * 0.55;
      if (beh === 'floater') tgt = 0.45 + Math.random() * 0.55;
      if (beh === 'dart') tgt = Math.random() < 0.5 ? Math.random() * 0.25 : 0.75 + Math.random() * 0.25;
      this.fishT = tgt;
      if (Math.random() < d * 0.55 && this.thrash <= 0 && this.t > 1) this.thrash = 0.6 + Math.random() * 0.7 * (0.5 + d);
    }
    if (beh === 'smooth') this.fishT = 0.5 + Math.sin(this.t * (0.8 + d * 1.6)) * 0.42;
    const spd = (0.6 + d * 2.4) * (this.thrash > 0 ? 1.8 : 1);
    this.fishV += (this.fishT - this.fishY) * spd * 6 * dt;
    this.fishV *= Math.pow(0.04, dt);
    this.fishY = Phaser.Math.Clamp(this.fishY + this.fishV * dt * 3 + (this.thrash > 0 ? (Math.random() - 0.5) * 0.04 : 0), 0.02, 0.98);
    // tension
    if (this.thrash > 0) {
      this.thrash -= dt;
      if (hold) this.tension += (0.75 + d * 0.5) * (1 - g.resist) * dt;
      else this.tension -= 0.35 * dt;
      if (G.settings.shake && Math.random() < 0.15) this.cameras.main.shake(60, 0.003);
    } else this.tension -= 0.45 * dt;
    this.tension = Phaser.Math.Clamp(this.tension, 0, 1);
    // progress
    const inZone = this.fishY >= this.zoneY && this.fishY <= this.zoneY + this.zoneH;
    if (!inZone && this.t > 0.6) this.everOut = true;
    if (this.chest && !this.chest.got && this.t > this.chest.at) {
      const c = this.chest, inC = c.y >= this.zoneY && c.y <= this.zoneY + this.zoneH;
      c.p = Math.max(0, c.p + (inC ? 0.7 : -0.2) * dt);
      if (c.p >= 1) { c.got = true; G.audio.sfx('coin'); this.flash('Treasure!'); }
    }
    if (inZone) this.progress += (0.24 - d * 0.06) * dt;
    else this.progress -= (0.13 + d * 0.15) * (1 - g.resist) * dt;
    this.progress = Phaser.Math.Clamp(this.progress, 0, 1);
    if (hold && inZone) { this.reelSnd -= dt; if (this.reelSnd <= 0) { this.reelSnd = 0.12; G.audio.sfx('reel', { vol: 0.4, rate: 0.9 + this.progress * 0.4 }); } }
    if (this.progress >= 1) return this.end(true);
    if (this.progress <= 0) return this.end(false, 'escape');
    if (this.tension >= 1) return this.end(false, 'snap');
    if (this.thrash > 0 && Math.random() < 0.02) this.flash('It\'s thrashing! Ease off!', '#ff8a7a');
    this.draw(inZone);
  }
  draw(inZone) {
    const g = this.g, s = this.S, X = this.x0, Y = this.y0, W = this.barW, H = this.barH;
    g.clear();
    const px = (x, y, w, h, c, a = 1) => g.fillStyle(c, a).fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    // frame
    px(X - 7 * s, Y - 7 * s, W + 30 * s, H + 14 * s, 0x22192c);
    px(X - 5 * s, Y - 5 * s, W + 26 * s, H + 10 * s, 0x7a4e34);
    px(X - 4 * s, Y - 4 * s, W + 24 * s, 2 * s, 0xa87048);
    // water column
    px(X, Y, W, H, 0x2a5a8a);
    for (let i = 0; i < 8; i++) px(X, Y + H * i / 8, W, s, 0x356aa0, 0.8);
    px(X, Y + H - 6 * s, W, 6 * s, 0xc8b078);
    // zone
    const zy = Y + H * (1 - this.zoneY - this.zoneH), zh = H * this.zoneH;
    const zc = inZone ? 0x8ae86a : 0x5ab04a;
    px(X + s, zy, W - 2 * s, zh, zc, 0.85);
    px(X + s, zy, W - 2 * s, s, 0xd8ffb8); px(X + s, zy + zh - s, W - 2 * s, s, 0x2a6a2a);
    // fish
    const fy = Y + H * (1 - this.fishY);
    this.fishImg.setPosition(X + W / 2, fy).setAngle(this.thrash > 0 ? Math.sin(this.t * 40) * 12 : Math.sin(this.t * 6) * 4);
    this.fishImg.setTint(this.thrash > 0 ? 0xff6a5a : 0x2a2040);
    // treasure chest
    const c = this.chest;
    if (c && !c.got && this.t > c.at) {
      const cy = Y + H * (1 - c.y);
      this.chestImg.setVisible(true).setPosition(X + W / 2, cy).setAlpha(0.7 + 0.3 * Math.sin(this.t * 8));
      px(X - 6 * s, cy - 6 * s, 3 * s, 12 * s, 0x3a2630); px(X - 6 * s, cy + 6 * s - 12 * s * c.p, 3 * s, 12 * s * c.p, 0xf0c040);
    } else this.chestImg.setVisible(false);
    // progress bar
    const bx = X + W + 6 * s, bw = 8 * s;
    px(bx, Y, bw, H, 0x3a2630);
    const pc = this.progress > 0.66 ? 0x8ae86a : this.progress > 0.33 ? 0xf0c040 : 0xe07a4a;
    px(bx + s, Y + H * (1 - this.progress), bw - 2 * s, H * this.progress, pc);
    // tension bar (horizontal under)
    const ty = Y + H + 4 * s;
    px(X - 5 * s, ty - s, W + 26 * s, 6 * s, 0x22192c);
    px(X - 4 * s, ty, (W + 24 * s) * this.tension, 4 * s, this.tension > 0.7 ? 0xe8453a : 0xf0a040);
  }
  flash(text, color = '#ffe08a') {
    this.fx.setText(tr(text)).setColor(color).setPosition(this.x0 + this.barW / 2, this.y0 - 30 * this.S).setFontSize(10 + 5 * this.S).setAlpha(1).setScale(0.6);
    this.tweens.killTweensOf(this.fx);
    this.tweens.add({ targets: this.fx, scale: 1, duration: 200, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.fx, alpha: 0, delay: 700, duration: 300 });
  }
  end(ok, reason) {
    this.done = true;
    this.g.clear(); this.chestImg.setVisible(false);
    const extra = { perfect: ok && !this.everOut, treasure: !!this.chest?.got };
    if (extra.perfect) this.flash('PERFECT!');
    this.tweens.add({ targets: this.cameras.main, alpha: 0, delay: extra.perfect ? 450 : 0, duration: 160, onComplete: () => { const cb = this.data_.onDone; this.scene.stop(); cb(ok, reason, extra); } });
  }
}
