// Ambient life: fish shadows (and jumps), birds overhead, butterflies, shore foam, water sparkles,
// fishing hotspots, cloud shadows and sun rays. Purely visual except hotspots.
import Phaser from 'phaser';
import { G } from '../core/game.js';
import { period, effectiveWeather } from '../core/clock.js';
import { WATER_TILES } from '../art/tiles.js';
import { makeCanvas } from '../art/painter.js';

export function buildLifeTextures(scene) {
  const T = scene.textures;
  const mk = (k, w, h, f) => { if (T.exists(k)) return; const [c, g] = makeCanvas(w, h); f(g); T.addCanvas(k, c); };
  mk('fishshadow', 14, 6, (g) => { g.fillStyle = 'rgba(10,20,40,0.9)'; g.beginPath(); g.ellipse(6, 3, 5, 2.2, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(10, 3); g.lineTo(14, 0.5); g.lineTo(14, 5.5); g.fill(); });
  mk('foam', 16, 6, (g) => { g.fillStyle = 'rgba(255,255,255,0.9)'; for (let x = 0; x < 16; x += 3) g.fillRect(x, (x % 2) * 2 + 1, 2, 1); g.fillRect(2, 4, 3, 1); g.fillRect(9, 4, 4, 1); });
  mk('sparkle', 3, 3, (g) => { g.fillStyle = '#ffffff'; g.fillRect(1, 0, 1, 3); g.fillRect(0, 1, 3, 1); });
  mk('bird', 9, 5, (g) => { g.fillStyle = '#2a2230'; g.fillRect(0, 0, 2, 1); g.fillRect(2, 1, 2, 1); g.fillRect(4, 2, 1, 2); g.fillRect(5, 1, 2, 1); g.fillRect(7, 0, 2, 1); });
  mk('bird2', 9, 5, (g) => { g.fillStyle = '#2a2230'; g.fillRect(0, 3, 2, 1); g.fillRect(2, 2, 2, 1); g.fillRect(4, 2, 1, 2); g.fillRect(5, 2, 2, 1); g.fillRect(7, 3, 2, 1); });
  mk('butterfly', 5, 4, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 2, 2); g.fillRect(3, 0, 2, 2); g.fillRect(1, 2, 1, 2); g.fillRect(3, 2, 1, 2); g.fillStyle = '#2a2230'; g.fillRect(2, 0, 1, 4); });
  mk('bubble', 4, 4, (g) => { g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 1; g.beginPath(); g.arc(2, 2, 1.4, 0, Math.PI * 2); g.stroke(); });
  mk('cloudshadow', 128, 128, (g) => {
    for (let i = 0; i < 4; i++) { const x = 30 + i * 22, y = 50 + (i % 2) * 18, r = 34; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(40,40,80,0.5)'); gr.addColorStop(1, 'rgba(40,40,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  });
  mk('rays', 256, 256, (g) => {
    for (let i = 0; i < 7; i++) {
      const x = 20 + i * 36 + (i % 3) * 7, w = 10 + (i % 3) * 8;
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,200,0.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 60, 256); g.lineTo(x - 60, 256); g.fill();
    }
  });
}

export class Life {
  constructor(scene) {
    this.scene = scene; this.m = scene.m;
    buildLifeTextures(scene);
    this.indoor = this.m.id === 'home';
    this.fish = []; this.foam = []; this.birds = []; this.flies = []; this.hotspots = [];
    if (this.indoor) return;
    this.waterTiles = [];
    for (let y = 0; y < this.m.h; y++) for (let x = 0; x < this.m.w; x++) if (scene.waterAt(x, y)) this.waterTiles.push([x, y]);
    // fish shadows
    const n = Math.min(18, Math.floor(this.waterTiles.length / 40) + 4);
    for (let i = 0; i < n; i++) {
      const [tx, ty] = this.waterTiles[Math.floor(Math.random() * this.waterTiles.length)] || [0, 0];
      const s = scene.add.image(tx * 16 + 8, ty * 16 + 8, 'fishshadow').setDepth(-16).setAlpha(0.28).setScale(0.6 + Math.random() * 0.7);
      this.fish.push({ s, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 6, t: Math.random() * 4, jumpT: 6 + Math.random() * 20 });
    }
    // shore foam on water tiles touching land
    for (const [x, y] of this.waterTiles) {
      const land = (dx, dy) => { const t = this.m.g[(y + dy) * this.m.w + (x + dx)]; return t !== undefined && !WATER_TILES.has(t); };
      if (y > 0 && land(0, -1)) this.foam.push(scene.add.image(x * 16 + 8, y * 16 + 3, 'foam').setDepth(-17).setAlpha(0.6).setData('ph', Math.random() * 6));
    }
    // fishing hotspots (bubbles); they move every in-game hour
    this.moveHotspots();
    this.bubbles = scene.add.particles(0, 0, 'bubble', { lifespan: 900, speedY: { min: -10, max: -4 }, speedX: { min: -3, max: 3 }, alpha: { start: 0.9, end: 0 }, scale: { start: 0.6, end: 1.2 }, emitting: false }).setDepth(-15);
    this.sparkles = scene.add.particles(0, 0, 'sparkle', { lifespan: 500, alpha: { start: 1, end: 0 }, scale: { start: 0.6, end: 1.1 }, emitting: false, blendMode: 'ADD' }).setDepth(-14);
    this.splash = scene.add.particles(0, 0, 'dot', { lifespan: 500, speed: { min: 20, max: 50 }, angle: { min: 220, max: 320 }, gravityY: 160, alpha: { start: 1, end: 0 }, scale: 0.8, emitting: false, tint: 0xd8f0ff }).setDepth(9000);
    this.clouds = scene.add.tileSprite(0, 0, 800, 600, 'cloudshadow').setOrigin(0).setDepth(8970).setBlendMode(Phaser.BlendModes.MULTIPLY).setScale(3).setAlpha(0);
    this.rays = scene.add.tileSprite(0, 0, 800, 600, 'rays').setOrigin(0).setDepth(9003).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    this.birdT = 3000; this.flyT = 0; this.sparkT = 0; this.hourMark = Math.floor(G.state.time.min / 60);
  }
  moveHotspots() {
    for (const h of this.hotspots) h.mark?.destroy();
    this.hotspots = [];
    if (!this.waterTiles.length) return;
    for (let i = 0; i < 2; i++) {
      const [x, y] = this.waterTiles[Math.floor(Math.random() * this.waterTiles.length)];
      this.hotspots.push({ x, y });
    }
  }
  hotspotAt(tx, ty) { return this.hotspots.some((h) => Math.abs(h.x - tx) <= 1 && Math.abs(h.y - ty) <= 1); }
  update(dt) {
    if (this.indoor || !dt) return;
    const sc = this.scene, v = sc.cameras.main.worldView, S = G.state, d = dt / 1000;
    const per = period(S.time.min), w = effectiveWeather(S, this.m.id);
    const hour = Math.floor(S.time.min / 60);
    if (hour !== this.hourMark) { this.hourMark = hour; this.moveHotspots(); }
    // fish shadows wander inside water, and sometimes jump
    for (const f of this.fish) {
      f.t -= d;
      if (f.t <= 0) { f.t = 2 + Math.random() * 4; f.vx = (Math.random() - 0.5) * 16; f.vy = (Math.random() - 0.5) * 8; }
      const nx = f.s.x + f.vx * d, ny = f.s.y + f.vy * d;
      if (sc.waterAt(Math.floor(nx / 16), Math.floor(ny / 16))) { f.s.x = nx; f.s.y = ny; } else { f.vx *= -1; f.vy *= -1; }
      f.s.setFlipX(f.vx < 0);
      f.jumpT -= d;
      if (f.jumpT <= 0 && f.s.x > v.x && f.s.x < v.right && f.s.y > v.y && f.s.y < v.bottom) {
        f.jumpT = 10 + Math.random() * 25;
        const keys = sc.textures.getTextureKeys().filter((k) => k.startsWith('fish_'));
        const img = sc.add.image(f.s.x, f.s.y, keys[Math.floor(Math.random() * keys.length)]).setScale(0.45).setDepth(f.s.y + 4).setAngle(f.vx > 0 ? -30 : 30).setFlipX(f.vx < 0);
        this.splash.emitParticleAt(f.s.x, f.s.y, 6); G.audio.sfx('plop', { vol: 0.15, rate: 1.2 });
        sc.tweens.add({ targets: img, y: f.s.y - 18, x: img.x + f.vx * 1.2, angle: f.vx > 0 ? 30 : -30, duration: 380, yoyo: true, ease: 'Sine.easeOut', onComplete: () => { this.splash.emitParticleAt(img.x, f.s.y, 8); img.destroy(); } });
      }
    }
    // foam shimmer
    const tnow = sc.time.now / 600;
    for (const fo of this.foam) fo.setAlpha(0.25 + 0.35 * (0.5 + 0.5 * Math.sin(tnow + fo.getData('ph'))));
    // hotspots bubbles
    for (const h of this.hotspots) if (Math.random() < 0.15) this.bubbles.emitParticleAt(h.x * 16 + 4 + Math.random() * 8, h.y * 16 + 8 + Math.random() * 6, 1);
    // water sparkles in daylight
    this.sparkT -= dt;
    if (this.sparkT <= 0 && per !== 'night' && w !== 'rain' && w !== 'storm') {
      this.sparkT = 90;
      const x = Math.floor((v.x + Math.random() * v.width) / 16), y = Math.floor((v.y + Math.random() * v.height) / 16);
      if (sc.waterAt(x, y)) this.sparkles.emitParticleAt(x * 16 + Math.random() * 16, y * 16 + Math.random() * 16, 1);
    }
    // birds crossing the sky with ground shadows
    this.birdT -= dt;
    if (this.birdT <= 0 && per !== 'night' && w !== 'storm') {
      this.birdT = 9000 + Math.random() * 14000;
      const dir = Math.random() < 0.5 ? 1 : -1, y0 = v.y + Math.random() * v.height * 0.7, count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const b = sc.add.sprite(dir > 0 ? v.x - 20 - i * 14 : v.right + 20 + i * 14, y0 + i * 7, 'bird').setDepth(9600).setFlipX(dir < 0);
        const sh = sc.add.ellipse(b.x + 10, b.y + 40, 6, 2, 0x140c1e, 0.25).setDepth(-12);
        this.birds.push({ b, sh, vx: dir * (55 + Math.random() * 15), flap: Math.random() });
      }
    }
    for (const bd of [...this.birds]) {
      bd.b.x += bd.vx * d; bd.sh.x = bd.b.x + 10; bd.sh.y = bd.b.y + 40;
      bd.flap += d * 6; bd.b.setTexture(Math.floor(bd.flap) % 2 ? 'bird' : 'bird2');
      if (bd.b.x < v.x - 80 || bd.b.x > v.right + 80) { bd.b.destroy(); bd.sh.destroy(); this.birds.splice(this.birds.indexOf(bd), 1); }
    }
    // butterflies on spring/summer days
    this.flyT -= dt;
    if (this.flyT <= 0 && per !== 'night' && (S.time.season <= 1) && w !== 'rain' && w !== 'storm' && this.flies.length < 5) {
      this.flyT = 3000;
      const c = [0xffffff, 0xffd24a, 0xf293b0, 0x9fc6ff][Math.floor(Math.random() * 4)];
      const f = sc.add.image(v.x + Math.random() * v.width, v.y + Math.random() * v.height, 'butterfly').setTint(c).setDepth(9550);
      this.flies.push({ f, t: 0, life: 12 + Math.random() * 8, ox: f.x, oy: f.y, ph: Math.random() * 6 });
    }
    for (const fl of [...this.flies]) {
      fl.t += d; fl.ox += Math.sin(fl.t * 0.7 + fl.ph) * 12 * d; fl.oy += Math.cos(fl.t * 0.5) * 8 * d;
      fl.f.setPosition(fl.ox + Math.sin(fl.t * 6) * 3, fl.oy + Math.sin(fl.t * 9) * 2).setScale(1, 0.5 + Math.abs(Math.sin(fl.t * 14)) * 0.5);
      if (fl.t > fl.life) { fl.f.destroy(); this.flies.splice(this.flies.indexOf(fl), 1); }
    }
    // cloud shadows drifting over the land on fair days; sun rays at dawn and dusk
    const fair = w === 'sunny' || w === 'cloudy';
    this.clouds.setPosition(v.x - 40, v.y - 40).setSize((v.width + 80) / 3, (v.height + 80) / 3);
    this.clouds.tilePositionX += d * 3 + (v.x - (this._lx ?? v.x)) / 3; this.clouds.tilePositionY += d * 1 + (v.y - (this._ly ?? v.y)) / 3; this._lx = v.x; this._ly = v.y;
    const ca = per === 'night' ? 0 : fair ? (w === 'cloudy' ? 0.55 : 0.3) : 0;
    this.clouds.setAlpha(this.clouds.alpha + (ca - this.clouds.alpha) * Math.min(1, d));
    const m = S.time.min % 1440;
    let ra = 0;
    if (fair && m > 380 && m < 520) ra = Math.sin((m - 380) / 140 * Math.PI) * 0.5;
    if (fair && m > 990 && m < 1150) ra = Math.sin((m - 990) / 160 * Math.PI) * 0.45;
    this.rays.setPosition(v.x - 20, v.y - 20).setSize(v.width + 40, v.height + 40).setAlpha(ra);
    this.rays.tilePositionX = v.x * 0.2;
  }
}
