// Day/night lighting (multiply layer with light cut-outs + additive glows), weather and ambient particles.
import Phaser from 'phaser';
import { G } from '../core/game.js';
import { lightAt, effectiveWeather, period } from '../core/clock.js';

const WEATHER_TINT = { sunny: [255, 255, 255, 0], cloudy: [215, 220, 235, 0.08], rain: [170, 185, 215, 0.18], storm: [130, 140, 180, 0.3], fog: [210, 215, 225, 0.1] };

export class Atmosphere {
  constructor(scene, R, mapId) {
    this.scene = scene; this.R = R; this.mapId = mapId;
    const W = R.m.w * 16, H = R.m.h * 16;
    this.W = W; this.H = H;
    this.rt = scene.add.renderTexture(0, 0, W, H).setOrigin(0).setDepth(9000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.eraser = scene.make.image({ key: 'light', add: false }).setOrigin(0.5);
    this.glows = R.lights.map((l) => scene.add.image(l.x, l.y, 'light').setBlendMode(Phaser.BlendModes.ADD).setTint(l.color).setDepth(9001).setScale(l.r * 2 / 128).setAlpha(0).setData('l', l));
    this.extraLights = [];
    this.weather = null;
    this.fx = [];
    this.flashT = 4 + Math.random() * 8;
    this.indoor = mapId === 'home';
  }
  addLight(l) {
    const img = this.scene.add.image(l.x, l.y, 'light').setBlendMode(Phaser.BlendModes.ADD).setTint(l.color).setDepth(9001).setScale(l.r * 2 / 128).setAlpha(0).setData('l', l);
    this.glows.push(img);
    return img;
  }
  setWeather(w) {
    if (this.weather === w) return;
    this.weather = w;
    for (const f of this.fx) f.destroy();
    this.fx = [];
    const sc = this.scene, winter = G.state.time.season === 3;
    if (this.indoor) { G.audio.playWeather(w === 'rain' || w === 'storm' ? 'rain' : null, 0.25); return; }
    if (w === 'rain' || w === 'storm') {
      const heavy = w === 'storm';
      if (winter) {
        this.fx.push(sc.add.particles(0, 0, 'snowflake', { x: { min: -60, max: 1100 }, y: -10, lifespan: 9000, speedY: { min: 25, max: 50 }, speedX: { min: -20, max: 10 }, quantity: heavy ? 4 : 2, frequency: 70, alpha: { start: 0.95, end: 0.6 } }).setDepth(8990));
      } else {
        this.fx.push(sc.add.particles(0, 0, 'raindrop', { x: { min: -60, max: 1100 }, y: -20, lifespan: 1500, speedY: { min: 330, max: 420 }, speedX: heavy ? -90 : -40, quantity: heavy ? 6 : 3, frequency: 16, alpha: { start: 0.7, end: 0.4 }, angle: 0, rotate: heavy ? 12 : 6 }).setDepth(8990));
        this.fx.push(sc.add.particles(0, 0, 'ripple', { x: { min: 0, max: 1000 }, y: { min: 0, max: 700 }, lifespan: 380, scale: { start: 0.2, end: 0.8 }, alpha: { start: 0.55, end: 0 }, quantity: heavy ? 4 : 2, frequency: 50 }).setDepth(-14));
      }
      G.audio.playWeather(winter ? 'wind' : 'rain', heavy ? 0.8 : 0.5);
    } else if (w === 'fog') {
      for (let i = 0; i < 2; i++) this.fx.push(sc.add.tileSprite(0, 0, 800, 600, 'fog').setOrigin(0).setDepth(8995).setAlpha(i ? 0.55 : 0.75).setScale(1));
      G.audio.playWeather('wind', 0.25);
    } else G.audio.playWeather(this.mapId === 'highlands' ? 'wind' : null, 0.3);
  }
  setAmbientParticles() {
    if (this.amb) { this.amb.destroy(); this.amb = null; }
    if (this.indoor) return;
    const sc = this.scene, s = G.state.time.season, night = period(G.state.time.min) === 'night', w = effectiveWeather(G.state, this.mapId);
    if (w === 'rain' || w === 'storm') return;
    if (night && s !== 3 && (this.mapId === 'woods' || this.mapId === 'lake' || (s === 1 && this.mapId === 'tidehaven'))) {
      this.amb = sc.add.particles(0, 0, 'dot', { x: { min: 0, max: 900 }, y: { min: 0, max: 600 }, lifespan: 4000, speedX: { min: -8, max: 8 }, speedY: { min: -10, max: 6 }, scale: { start: 0.5, end: 1 }, alpha: { start: 0, end: 1, ease: 'Sine.easeInOut', yoyo: true }, tint: [0xfff27a, 0xd8ff8a], blendMode: 'ADD', quantity: 1, frequency: 220 }).setDepth(9002);
    } else if (!night && s === 2) {
      this.amb = sc.add.particles(0, 0, 'leaf', { x: { min: 0, max: 900 }, y: -10, lifespan: 7000, speedX: { min: -20, max: 10 }, speedY: { min: 15, max: 30 }, rotate: { min: 0, max: 360 }, tint: [0xd9822b, 0xc4512e, 0xe3b23c], quantity: 1, frequency: 500 }).setDepth(8980);
    } else if (!night && s === 0) {
      this.amb = sc.add.particles(0, 0, 'leaf', { x: { min: 0, max: 900 }, y: -10, lifespan: 7000, speedX: { min: -15, max: 15 }, speedY: { min: 12, max: 24 }, rotate: { min: 0, max: 360 }, tint: [0xffc8e0, 0xffffff], quantity: 1, frequency: 700 }).setDepth(8980);
    } else if (s === 3 && w !== 'fog') {
      this.amb = sc.add.particles(0, 0, 'snowflake', { x: { min: 0, max: 900 }, y: -10, lifespan: 8000, speedX: { min: -8, max: 8 }, speedY: { min: 10, max: 22 }, quantity: 1, frequency: 350, alpha: 0.8 }).setDepth(8980);
    } else if (this.mapId === 'coast' || this.mapId === 'tidehaven') {
      this.amb = sc.add.particles(0, 0, 'dot', { x: { min: 0, max: 900 }, y: { min: 0, max: 600 }, lifespan: 1200, scale: 0.5, alpha: { start: 0.9, end: 0 }, quantity: 1, frequency: 400, tint: 0xffffff, emitZone: null }).setDepth(-13);
    }
  }
  update(dt) {
    const sc = this.scene, cam = sc.cameras.main, v = cam.worldView;
    const S = G.state, w = effectiveWeather(S, this.mapId);
    // particles follow the view
    for (const f of this.fx) {
      if (f.type === 'TileSprite') {
        f.setPosition(v.x - 20, v.y - 20); f.setSize(v.width + 40, v.height + 40);
        f.tilePositionX = (f.tilePositionX + dt * (f.alpha > 0.6 ? 0.008 : 0.014)); f.tilePositionY += dt * 0.002;
        f.tilePositionX += (v.x - (f._lx ?? v.x)); f._lx = v.x;
      } else f.setPosition(v.x - 40, v.y - 20);
    }
    if (this.amb) this.amb.setPosition(v.x, v.y - 10);
    // lighting
    let { color, dark } = lightAt(S.time.min);
    const wt = WEATHER_TINT[w] || WEATHER_TINT.sunny;
    color = color.map((c, i) => Math.round(c * (1 - wt[3]) + wt[i] * wt[3] * (c / 255)));
    if (this.indoor) { color = color.map((c) => Math.round(c * 0.55 + 255 * 0.45 * (1 - dark * 0.4))); dark *= 0.6; }
    dark = Math.min(0.9, dark + wt[3] * 0.4);
    if (this.flash > 0) { this.flash -= dt / 1000; color = [255, 255, 255]; }
    if (w === 'storm' && !this.indoor) {
      this.flashT -= dt / 1000;
      if (this.flashT <= 0) {
        this.flashT = 6 + Math.random() * 12; this.flash = 0.08;
        sc.time.delayedCall(80, () => { this.flash = 0.06; });
        sc.time.delayedCall(600 + Math.random() * 900, () => G.audio.sfx('thunder', { vol: 0.8 }));
      }
    }
    const col = (color[0] << 16) | (color[1] << 8) | color[2];
    const rt = this.rt;
    if (col === 0xffffff && dark < 0.02) { rt.setVisible(false); }
    else {
      rt.setVisible(true);
      rt.clear(); rt.fill(col, 1);
      if (dark > 0.15) {
        const lit = S.flags.lighthouse_lit;
        rt.beginDraw();
        for (const g of this.glows) {
          const l = g.getData('l');
          if (l.needsFlag && !S.flags[l.needsFlag]) continue;
          if (l.x + l.r < v.x || l.x - l.r > v.right || l.y + l.r < v.y || l.y - l.r > v.bottom) continue;
          this.eraser.setScale(l.r * 2.4 / 128).setAlpha(Math.min(1, dark * 1.2));
          rt.batchDraw(this.eraser, l.x, l.y);
        }
        if (this.playerLight) { this.eraser.setScale(90 / 128).setAlpha(dark * 0.7); rt.batchDraw(this.eraser, this.playerLight.x, this.playerLight.y - 10); }
        rt.endDraw(true);
        void lit;
      }
    }
    const ga = Math.max(0, (dark - 0.15) * 0.55);
    for (const g of this.glows) { const l = g.getData('l'); g.setAlpha(l.needsFlag && !S.flags[l.needsFlag] ? 0 : ga * (l.window ? 0.8 : 1) * (0.92 + Math.sin(sc.time.now / 300 + l.x) * 0.08)); }
  }
}
