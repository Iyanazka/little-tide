// Boat travel transition: a little sailboat crossing the sea between islands.
import Phaser from 'phaser';
import { G, saveGame } from '../core/game.js';
import { ROUTES } from '../data/items.js';
import { tr } from '../core/i18n.js';
import { lightAt } from '../core/clock.js';
import { makeCanvas, Pix, ramp } from '../art/painter.js';

export class TravelScene extends Phaser.Scene {
  constructor() { super('Travel'); }
  init(d) { this.d = d; }
  create() {
    const W = this.scale.width, H = this.scale.height;
    const z = Math.max(2, Math.floor(Math.min(W / 320, H / 200)));
    G.ui.prompt(null);
    const S = G.state;
    const { color } = lightAt(S.time.min);
    const sky = Phaser.Display.Color.GetColor(Math.round(color[0] * 0.55), Math.round(color[1] * 0.72), Math.min(255, Math.round(color[2] * 0.95)));
    this.cameras.main.setBackgroundColor(sky);
    this.makeTextures();
    const horizon = H * 0.45;
    this.add.rectangle(0, horizon, W, H - horizon, 0x2a6aa0).setOrigin(0);
    // distant islands
    const isl = this.add.graphics();
    isl.fillStyle(0x3a5a6a, 1);
    for (let i = 0; i < 5; i++) { const x = (i * 0.27 + 0.05) * W, w = 60 + i * 30; isl.fillEllipse(x, horizon, w * z / 2, 24 * z / 2); }
    // clouds
    this.clouds = [];
    for (let i = 0; i < 6; i++) this.clouds.push(this.add.image(Math.random() * W, Math.random() * horizon * 0.8, 'tcloud').setScale(z).setAlpha(0.85));
    // wave layers
    this.waves = [0.5, 0.65, 0.82].map((f, i) => this.add.tileSprite(0, horizon + (H - horizon) * (f - 0.45) * 1.6, W, 16, 'twave').setOrigin(0, 0.5).setScale(1, 1).setTileScale(z, z).setAlpha(0.5 + i * 0.2));
    this.boat = this.add.image(W * 0.42, horizon + (H - horizon) * 0.38, 'tboat').setScale(z).setOrigin(0.5, 0.85);
    this.pl = this.add.sprite(this.boat.x - 16 * z, this.boat.y - 3 * z, 'player', 10 * 2).setScale(z).setOrigin(0.5, 1);
    this.capt = this.add.sprite(this.boat.x + 17 * z, this.boat.y - 3 * z, 'npc_brask', 10 * 1).setScale(z).setOrigin(0.5, 1);
    this.gulls = this.add.particles(0, 0, 'tgull', { x: { min: W, max: W + 40 }, y: { min: 20, max: horizon * 0.7 }, speedX: { min: -90, max: -50 }, lifespan: 12000, scale: z, frequency: 1400 });
    const name = ROUTES[this.d.to].name;
    this.add.text(W / 2, H * 0.12, `${tr('Sailing to')} ${name}`, { fontFamily: 'Pixelify Sans, monospace', fontSize: `${10 + 6 * z}px`, color: '#fff6dc', stroke: '#22192c', strokeThickness: 6 }).setOrigin(0.5);
    G.audio.sfx('horn', { vol: 0.6 });
    G.audio.playAmbience('ocean');
    G.audio.playMusic('coast');
    G.ui.showHUD(false);
    G.ui.fade(false);
    this.t = 0; this.z = z;
    S.time.min = Math.min(S.time.min + 45, 25 * 60);
    this.time.delayedCall(4200, async () => {
      await G.ui.fade(true);
      S.map = this.d.to; S.pos = null;
      await saveGame();
      this.scene.start('World', { map: this.d.to, spawn: 'boat' });
    });
  }
  makeTextures() {
    if (this.textures.exists('tboat')) return;
    let [c, g] = makeCanvas(64, 48); let p = new Pix(g);
    const w = ramp('#a8643a');
    p.rect(31, 2, 2, 34, '#6a4a32');
    for (let y = 0; y < 28; y++) { const ww = Math.round((y + 1) * 0.7); p.rect(33, 4 + y, ww, 1, y % 7 === 0 ? '#e8e0d0' : '#fffaf0'); }
    for (let y = 0; y < 22; y++) { const ww = Math.round((y + 1) * 0.5); p.rect(31 - ww, 10 + y, ww, 1, '#f2c070'); }
    for (let y = 0; y < 10; y++) { const inset = Math.round(y * y * 0.12); p.rect(4 + inset, 36 + y, 56 - inset * 2, 1, y < 2 ? w[3] : y < 6 ? w[2] : w[1]); }
    p.hline(4, 37, 56, '#f2f2f2'); p.hline(6, 40, 52, '#c0453a');
    this.textures.addCanvas('tboat', c);
    [c, g] = makeCanvas(64, 16); p = new Pix(g);
    for (let x = 0; x < 64; x++) { const y = Math.round(8 + Math.sin(x / 64 * Math.PI * 4) * 2); p.px(x, y, '#d8f0ff'); p.rect(x, y + 1, 1, 15 - y, '#3a80b8'); p.px(x, y + 1, '#8ac8f0'); }
    this.textures.addCanvas('twave', c);
    [c, g] = makeCanvas(48, 16); p = new Pix(g);
    p.ellipse(16, 10, 12, 5, '#ffffff'); p.ellipse(28, 8, 12, 7, '#ffffff'); p.ellipse(38, 11, 9, 4, '#f0f4fa'); p.hline(6, 14, 38, '#dfe6f0');
    this.textures.addCanvas('tcloud', c);
    [c, g] = makeCanvas(7, 3); p = new Pix(g);
    p.px(0, 0, '#22192c'); p.px(1, 1, '#22192c'); p.px(2, 1, '#22192c'); p.px(3, 2, '#22192c'); p.px(4, 1, '#22192c'); p.px(5, 1, '#22192c'); p.px(6, 0, '#22192c');
    this.textures.addCanvas('tgull', c);
  }
  update(t, dt) {
    this.t += dt / 1000;
    const z = this.z;
    this.waves.forEach((w, i) => { w.tilePositionX += dt * 0.02 * (i + 1); });
    for (const c of this.clouds) { c.x -= dt * 0.006 * z; if (c.x < -60 * z) c.x = this.scale.width + 60 * z; }
    const bob = Math.sin(this.t * 2.4) * z * 1.5;
    this.boat.setAngle(Math.sin(this.t * 1.7) * 3);
    this.boat.y += (bob - (this._lb || 0)); this.pl.y += (bob - (this._lb || 0)); this.capt.y += (bob - (this._lb || 0));
    this._lb = bob;
  }
}
