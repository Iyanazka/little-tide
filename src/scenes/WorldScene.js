// Main gameplay scene: exploration, NPCs, interactions, fishing, time, weather, lighting.
import Phaser from 'phaser';
import { G, bus, saveGame, newDay, flag, giveItem, itemCount, addCoins, addHearts, hearts, removeFish, spend } from '../core/game.js';
import { Input } from '../core/input.js';
import { renderMap, TILE, objPixel } from '../systems/mapRenderer.js';
import { MAP_INFO } from '../data/maps.js';
import { OBJ } from '../art/objects.js';
import { WATER_TILES, T } from '../art/tiles.js';
import { Atmosphere } from '../systems/atmosphere.js';
import { NpcController, npcLocation } from '../systems/npcController.js';
import { FishingController } from '../systems/fishingController.js';
import { period, isNight, END_MIN, GAME_MIN_PER_SEC, effectiveWeather, rollWeather, clockText } from '../core/clock.js';
import { NPCS, HEART_EVENTS } from '../data/npcs.js';
import { DIALOGS, SECRETS, LETTERS, QUEST_BY_ID } from '../data/quests.js';
import { FISH_BY_ID, RARITY } from '../data/fish.js';
import { FURNITURE, HOME_LEVELS, BOOKS } from '../data/items.js';
import { buildCharacterSheet, portraitURL, playerLook } from '../art/characters.js';
import { SEASONS } from '../art/palettes.js';
import { talkTarget, deliverTarget, completeTalk, offerFor, startQuest, currentObjective, isActive, isDone, evaluate } from '../systems/quests.js';
import { Panels } from '../ui/panels.js';
import { Hotbar } from '../ui/hotbar.js';
import { Life } from '../systems/life.js';
import { Shadows } from '../systems/shadows.js';

const DIRS = ['down', 'left', 'right', 'up'];
const DV = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const dayIndex = () => { const t = G.state.time; return t.year * 1000 + t.season * 10 + t.day; };

export class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }
  init(data) { this.initData = data || {}; }
  create() {
    const S = G.state, data = this.initData;
    G.world = this;
    this.transitioning = false; this.lighthouse = null; this.tankFish = null; this.slotMarks = null; this.critters = [];
    this.lastTileKey = ''; this.areaT = 0; this.curArea = null;
    this.mapId = data.map || S.map || 'tidehaven';
    S.map = this.mapId;
    if (this.mapId !== 'home' && !S.visited.includes(this.mapId)) { S.visited.push(this.mapId); bus.emit('visit'); }
    this.R = renderMap(this, this.mapId, S.time.season, S.home.level);
    this.m = this.R.m;
    this.blocked = this.R.blocked;
    this.glintSprites = {};
    for (const s of this.R.sprites) {
      const ob = s.obData;
      if (ob.type === 'glint' || ob.type === 'shell') {
        const it = this.m.inter.find((i) => i.x === ob.x && i.y === ob.y && i.kind === 'secret');
        if (it) { if (S.secrets[it.id]) s.destroy(); else this.glintSprites[it.id] = s; }
      }
      if (ob.type === 'lighthouse') { this.lighthouse = s; if (S.flags.lighthouse_lit) s.setFrame(1); }
    }
    if (this.lighthouse) this.R.lights.push({ x: this.lighthouse.x, y: this.lighthouse.y - 96, r: 160, color: 0xffe08a, needsFlag: 'lighthouse_lit' });
    // home furniture + tank fish
    this.furniture = [];

    // player
    let px, py, facing = data.facing || 'down';
    if (data.pos) { [px, py] = data.pos; }
    else {
      const sp = this.m.spawns[data.spawn] || this.m.spawns.default;
      px = sp[0] * TILE + 8; py = sp[1] * TILE + 14; facing = sp[2] || facing;
    }
    this.player = this.add.sprite(px, py, 'player', 0).setOrigin(0.5, 1);
    this.facing = facing;
    this.player.play(`player_idle_${facing}`);
    this.shadow = this.add.ellipse(px, py - 1, 10, 4, 0x140c1e, 0.3).setDepth(-12);

    this.atmo = new Atmosphere(this, this.R, this.mapId);
    this.atmo.playerLight = this.player;
    if (this.mapId === 'home') { this.buildHome(); this.applyLamp(); }
    this.npcs = new NpcController(this, this.m);
    this.npcs.refresh(true);
    this.fishing = new FishingController(this);
    this.spawnCritters();
    this.life = new Life(this);
    this.shadows = new Shadows(this, this.R.sprites);
    this.shadows.add(this.player, true);
    for (const n of Object.values(this.npcs.npcs)) this.shadows.add(n.spr, true);
    this.npcs.onSpawn = (spr) => this.shadows.add(spr, true);
    this.foliage = {};
    for (const sp of this.R.sprites) { const t = sp.obData.type; if (t === 'tallgrass' || t === 'flowers' || t === 'reeds') this.foliage[sp.obData.x + ',' + sp.obData.y] = sp; }
    this.period = period(S.time.min);
    this.atmo.setWeather(effectiveWeather(S, this.mapId));
    this.atmo.setAmbientParticles();

    const cam = this.cameras.main;
    cam.startFollow(this.player, true, 0.15, 0.15);
    cam.setRoundPixels(true);
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.fitCamera, this); bus.off('panelclosed', this.onPanelClosed, this); });
    bus.on('panelclosed', this.onPanelClosed, this);

    this.dust = this.add.particles(0, 0, 'dust', { lifespan: 380, speed: { min: 4, max: 14 }, angle: { min: 200, max: 340 }, alpha: { start: 0.7, end: 0 }, scale: { start: 1, end: 0.4 }, emitting: false }).setDepth(-11);
    this.stepT = 0; this.autosaveT = 0; this.zoneDone = {};

    G.ui.showHUD(true);
    G.ui.showLocation(this.mapId);
    this.updateAudio(true);
    G.ui.fade(false);
    if (data.intro) this.time.delayedCall(700, () => this.intro());
    if (data.afterSleep) this.time.delayedCall(500, () => this.morningReport(data.afterSleep));
    evaluate();
  }

  // ------------- camera & helpers -------------
  fitCamera() {
    const cam = this.cameras.main, W = this.scale.width, H = this.scale.height;
    const z = Math.max(2, Math.round(Math.min(W / (16 * 25), H / (16 * 14.5))));
    cam.setZoom(z);
    const mw = this.m.w * TILE, mh = this.m.h * TILE;
    if (mw * z < W || mh * z < H) {
      cam.removeBounds();
      if (mw * z < W && mh * z < H) { cam.stopFollow(); cam.centerOn(mw / 2, mh / 2); return; }
    } else cam.setBounds(0, 0, mw, mh);
    cam.startFollow(this.player, true, 0.15, 0.15);
  }
  dirRow() { return DIRS.indexOf(this.facing); }
  tileBlocked(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.m.w || ty >= this.m.h) return true;
    return this.blocked[ty * this.m.w + tx] === 1;
  }
  playerTileEquals(tx, ty) { return Math.floor(this.player.x / TILE) === tx && Math.floor((this.player.y - 3) / TILE) === ty; }
  playerTile() { return [Math.floor(this.player.x / TILE), Math.floor((this.player.y - 3) / TILE)]; }
  npcMarkers() { return this.npcs.markers(); }
  waterAt(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.m.w || ty >= this.m.h) return null;
    const i = ty * this.m.w + tx;
    return WATER_TILES.has(this.m.g[i]) ? this.m.wk[i] : null;
  }
  isFishing() { return this.fishing?.active(); }
  feetBlocked(x, y) {
    const pts = [[x - 4, y - 5], [x + 4, y - 5], [x - 4, y - 1], [x + 4, y - 1]];
    for (const [px, py] of pts) if (this.tileBlocked(Math.floor(px / TILE), Math.floor(py / TILE))) return true;
    return this.npcs.blocksAt(x, y);
  }

  // ------------- main loop -------------
  update(time, dt) {
    dt = Math.min(dt, 50);
    const S = G.state;
    const blocking = G.ui.blocking() || this.transitioning;
    if (!blocking) {
      S.time.min += dt / 1000 * GAME_MIN_PER_SEC;
      S.stats.playMin += dt / 60000;
      if (S.time.min >= END_MIN && !this.transitioning) { this.passOut(); return; }
      const per = period(S.time.min);
      if (per !== this.period) { this.period = per; this.npcs.refresh(false); this.updateAudio(); this.atmo.setAmbientParticles(); }
      this.autosaveT += dt;
      if (this.autosaveT > 180000) { this.autosaveT = 0; S.pos = [this.player.x, this.player.y]; S.facing = this.facing; saveGame(); }
    }
    this.atmo.update(dt);
    this.npcs.update(blocking ? 0 : dt);
    this.fishing.update(blocking && !this.fishing.active() ? 0 : dt);
    if (!blocking && !this.fishing.active()) this.handleMovement(dt);
    else if (!this.fishing.active()) this.idle();
    if (this.fishing.active()) { const fr = this.fishing.frameFor(); if (fr !== null) { this.player.anims.stop(); this.player.setFrame(this.dirRow() * 10 + fr); } }
    this.player.setDepth(this.player.y);
    this.shadow.setPosition(this.player.x, this.player.y - 1);
    if (!blocking) this.handleActions();
    else G.ui.prompt(null);
    this.updateHomeFish(dt);
    this.updateCritters(blocking ? 0 : dt);
    this.life.update(dt);
    this.shadows.update();
    this.areaT -= dt;
    if (this.areaT <= 0) { this.areaT = 400; this.updateArea(); }
  }
  updateArea() {
    const [tx, ty] = this.playerTile();
    const a = (this.m.areas || []).find((r) => tx >= r.x && ty >= r.y && tx < r.x + r.w && ty < r.y + r.h);
    const name = a ? a.name : null;
    if (name !== this.curArea) { this.curArea = name; G.ui.setArea(MAP_INFO[this.mapId].name, name); }
    G.ui.updateMinimap?.();
  }
  // ------------- critters -------------
  spawnCritters() {
    this.critters = [];
    for (const c of this.m.critters || []) {
      const key = 'obj_' + c.type;
      if (!this.textures.exists(key)) continue;
      const spr = this.add.sprite(c.x * 16 + 8, c.y * 16 + 14, key, 0).setOrigin(0.5, 1).setDepth(c.y * 16 + 14);
      if (c.color) spr.setTint(Phaser.Display.Color.HexStringToColor(c.color).color);
      if (c.type === 'gull' && !G.state.secrets.golden_gull && Math.random() < 0.08) { c.golden = true; spr.setTint(0xffd040); }
      const ak = 'a_' + key;
      if (this.anims.exists(ak)) spr.play({ key: ak, startFrame: Math.floor(Math.random() * 2) });
      this.critters.push({ ...c, spr, hx: c.x, hy: c.y, tx: c.x, ty: c.y, wait: 1000 + Math.random() * 3000, moving: false, flying: false });
    }
  }
  updateCritters(dt) {
    if (!dt) return;
    const p = this.player;
    for (const c of this.critters) {
      if (c.flying) continue;
      if (c.type === 'gull' && Math.hypot(c.spr.x - p.x, c.spr.y - p.y) < 30) {
        c.flying = true; c.spr.stop(); c.spr.setFrame(1);
        G.audio.sfx('gull', { vol: 0.5 });
        this.tweens.add({ targets: c.spr, x: c.spr.x + (Math.random() < 0.5 ? -120 : 120), y: c.spr.y - 140, alpha: 0, duration: 1600, onComplete: () => {
          this.time.delayedCall(9000, () => { if (!c.spr.active) return; c.spr.setPosition(c.hx * 16 + 8, c.hy * 16 + 14).setAlpha(1); c.spr.setFrame(0); c.flying = false; });
        } });
        continue;
      }
      if (c.moving) continue;
      c.wait -= dt;
      if (c.wait > 0) continue;
      c.wait = 1500 + Math.random() * 4000;
      const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      const [dx, dy] = dirs[Math.floor(Math.random() * 4)];
      const nx = c.tx + dx, ny = c.ty + dy;
      if (Math.abs(nx - c.hx) > 3 || Math.abs(ny - c.hy) > 3 || this.tileBlocked(nx, ny) || this.waterAt(nx, ny)) continue;
      c.moving = true; c.tx = nx; c.ty = ny;
      if (dx) c.spr.setFlipX(dx < 0);
      this.tweens.add({ targets: c.spr, x: nx * 16 + 8, y: ny * 16 + 14, duration: c.type === 'chicken' ? 500 : 900, onUpdate: () => c.spr.setDepth(c.spr.y), onComplete: () => { c.moving = false; } });
    }
  }
  critterNear(px, py) {
    let best = null, bd = 16;
    for (const c of this.critters) { if (c.flying) continue; const d = Math.hypot(c.spr.x - px, c.spr.y - 6 - py); if (d < bd) { bd = d; best = c; } }
    return best;
  }
  idle() { this.player.play(`player_idle_${this.facing}`, true); }
  handleMovement(dt) {
    const { x, y, run } = Input.axis();
    const p = this.player;
    if (Math.abs(x) < 0.01 && Math.abs(y) < 0.01) { this.idle(); return; }
    const speed = (run ? 108 : 66) * dt / 1000;
    let nx = p.x + x * speed, ny = p.y + y * speed;
    let movedX = false, movedY = false;
    if (!this.feetBlocked(nx, p.y)) { p.x = nx; movedX = true; }
    if (!this.feetBlocked(p.x, ny)) { p.y = ny; movedY = true; }
    // corner assist: slide around tile corners when walking straight into them
    if (!movedX && Math.abs(x) > 0.5 && Math.abs(y) < 0.3) for (const o of [3, -3]) if (!this.feetBlocked(nx, p.y + o)) { p.y += Math.sign(o) * speed * 0.8; break; }
    if (!movedY && Math.abs(y) > 0.5 && Math.abs(x) < 0.3) for (const o of [3, -3]) if (!this.feetBlocked(p.x + o, ny)) { p.x += Math.sign(o) * speed * 0.8; break; }
    // facing with hysteresis so diagonal walking does not flicker between directions
    const hx = x < 0 ? 'left' : 'right', vy = y < 0 ? 'up' : 'down';
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax > 0.25 && ay > 0.25) { if (this.facing !== hx && this.facing !== vy) this.facing = ax >= ay ? hx : vy; }
    else this.facing = ax > ay ? hx : vy;
    p.play(`player_${run ? 'run' : 'walk'}_${this.facing}`, true);
    this.stepT -= dt;
    if (this.stepT <= 0) {
      this.stepT = run ? 220 : 340;
      if (run) this.dust.emitParticleAt(p.x, p.y - 1, 2);
      G.audio.sfx(this.surfaceSfx(), { vol: run ? 0.3 : 0.22, rate: 0.85 + Math.random() * 0.3 });
    }
    const [tx, ty] = this.playerTile(), key = tx + ',' + ty;
    if (key !== this.lastTileKey) {
      this.lastTileKey = key;
      const f = this.foliage[key];
      if (f) {
        G.audio.sfx('rustle', { vol: 0.45, rate: 0.85 + Math.random() * 0.3 });
        this.tweens.add({ targets: f, angle: { from: -9, to: 9 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => f.setAngle(0) });
        if (Math.random() < 0.5) this.dust.emitParticleAt(p.x, p.y - 4, 2);
      }
    }
    this.checkTileTriggers();
  }
  surfaceSfx() {
    const [tx, ty] = this.playerTile();
    const t = this.m.g[ty * this.m.w + tx];
    if ([T.DOCK, T.BRIDGE_H, T.BRIDGE_V, T.FLOOR, T.DOORMAT].includes(t)) return 'step_wood';
    if (t === T.RUG) return 'step_soft';
    if ([T.SAND, T.SAND2].includes(t)) return 'step_sand';
    if ([T.STONE, T.RUIN, T.MOSS, T.GRAVEL, T.CLIFF].includes(t)) return 'step_stone';
    if (t === T.SNOW || G.state.time.season === 3) return 'step_snow';
    if ([T.PATH, T.PATH2, T.DIRT].includes(t)) return 'step_dirt';
    return 'step_grass';
  }
  checkTileTriggers() {
    const [tx, ty] = this.playerTile();
    for (const ex of this.m.exits || []) if (ex.x === tx && ex.y === ty) return this.goto(ex.to, ex.spawn);
    for (const z of this.m.zones) {
      const inside = tx >= z.x && ty >= z.y && tx < z.x + z.w && ty < z.y + z.h;
      if (inside && !this.zoneDone[z.id]) {
        this.zoneDone[z.id] = true;
        if (SECRETS[z.id]) this.discover(z.id);
      }
    }
  }
  // ------------- interaction -------------
  target() {
    const [dx, dy] = DV[this.facing];
    const p = this.player;
    const fx = p.x + dx * 12, fy = p.y - 6 + dy * 12;
    const npc = this.npcs.nearest(fx, fy, 14) || this.npcs.nearest(p.x, p.y - 6, 12);
    if (npc) return { npc };
    const cr = this.critterNear(fx, fy);
    if (cr) return { critter: cr };
    const [tx, ty] = this.playerTile();
    const cands = [[tx + dx, ty + dy], [tx, ty]];
    for (const [x, y] of cands) {
      const it = this.m.inter.find((i) => i.x === x && i.y === y);
      if (it) return { it };
    }
    return null;
  }
  label(t) {
    if (t.npc) return `Talk to ${NPCS[t.npc.id].name.split(' ')[0]}`;
    if (t.critter) return t.critter.type === 'cat' ? `Pet ${t.critter.name || 'the cat'}` : t.critter.type === 'chicken' ? 'Chicken' : 'Seagull';
    const k = t.it.kind;
    return { door: 'Enter', shop: 'Shop', sign: 'Read', board: 'Read notices', bin: 'Shipping bin', boat: 'Boat', well: 'Make a wish', lighthouse: 'Lighthouse', secret: 'Inspect', bed: 'Sleep', desk: 'Desk', aquarium: 'Aquarium', storage: 'Storage', slot: 'Decorate',
      lamp: 'Lamp', wardrobe: 'Wardrobe', fireplace: 'Warm up', bookcase: 'Read a book', counter: 'Counter', stove: 'Cook', table: 'Sit', radio: 'Radio', plant: 'Water plant', window: 'Look outside', calendar: 'Calendar', clock: 'Clock' }[k] || 'Inspect';
  }
  handleActions() {
    if (this.fishing.active()) { G.ui.prompt(null); return; }
    const t = this.target();
    G.ui.prompt(t ? this.label(t) : null);
    if (Input.justPressed('interact')) {
      Input.consume('interact');
      if (t) { this.player.setFrame(this.dirRow() * 10 + 8); this.interact(t); return; }
    }
    if (Input.justPressed('fish')) {
      Input.consume('fish');
      if (this.mapId === 'home') G.ui.toast('No fishing indoors!', 'fish');
      else this.fishing.start();
      return;
    }
    for (let i = 1; i <= 9; i++) if (Input.justPressed('slot' + i)) return Hotbar.use(i - 1);
    if (Input.justPressed('inventory')) return Panels.openMenu('bag');
    if (Input.justPressed('journal')) return Panels.openMenu('journal');
    if (Input.justPressed('map')) return Panels.openMenu('map');
    if (Input.justPressed('book')) return Panels.openMenu('book');
    if (Input.justPressed('gear')) return Panels.openMenu('gear');
    if (Input.justPressed('menu')) return Panels.openMenu('settings');
  }
  async interact(t) {
    if (t.npc) return this.talkTo(t.npc);
    if (t.critter) return this.critterInteract(t.critter);
    const it = t.it, S = G.state;
    switch (it.kind) {
      case 'door': G.audio.sfx('door'); return this.goto(it.to, 'door');
      case 'sign': return G.ui.dialog([{ s: 'narrator', t: it.text }]);
      case 'board': return Panels.openBoard();
      case 'bin': return Panels.openBin();
      case 'boat': return Panels.openBoat();
      case 'storage': return Panels.openStorage();
      case 'aquarium': return Panels.openAquarium();
      case 'shop': {
        const spot = npcLocation(it.npc)?.[1] || '';
        const present = this.npcs.npcs[it.npc] && (spot.endsWith('shop') || spot.endsWith('inn'));
        const n = NPCS[it.npc];
        if (!present) return G.ui.dialog([{ s: 'narrator', t: `${n.name.split(' ')[0]}'s shop is closed. Open in the morning and afternoon.` }]);
        if (it.shop === 'fish') return Panels.openFishShop();
        if (it.shop === 'tackle') return Panels.openTackle();
        if (it.shop === 'decor') return Panels.openDecor();
        if (it.shop === 'bakery') return Panels.openFood('bakery');
        if (it.shop === 'inn') return Panels.openFood('inn');
        return;
      }
      case 'well': {
        if (!spend(1)) return G.ui.toast('You need a coin to make a wish', 'coin');
        G.audio.sfx('plop');
        S.flags.wishes = (S.flags.wishes || 0) + 1;
        if (S.flags.wishes === 7 && !S.secrets.well_wish) {
          S.secrets.well_wish = true; addCoins(77); G.audio.sfx('secret');
          G.ui.banner('Secret Found', 'Lucky Seven', 'The well coughs up 77 coins. Someone up there likes you.');
          bus.emit('secret');
        } else G.ui.toast('You toss a coin and make a wish.', 'coin');
        return;
      }
      case 'lighthouse': return this.lighthouseInteract();
      case 'townhall': return this.townhallInteract();
      case 'secret': return this.secretInteract(it);
      case 'bed': {
        await G.ui.dialog([{ s: 'narrator', t: 'Your bed. It smells faintly of lavender.' }, { choices: [{ t: 'Sleep until morning (save game)', action: () => this.sleep() }, { t: 'Not yet' }] }]);
        return;
      }
      case 'desk': {
        if (!itemCount('letter_1')) {
          giveItem('letter_1');
          G.audio.sfx('secret');
          await G.ui.dialog([{ s: 'narrator', t: 'In the top drawer, a sealed envelope with your name on it, in Grandma Wren\'s handwriting.' }]);
          return Panels.openLetter('letter_1');
        }
        return Panels.openMenu('journal');
      }
      case 'lamp': { G.audio.sfx('click'); S.flags.lampOff = !S.flags.lampOff; this.applyLamp(); return G.ui.toast(S.flags.lampOff ? 'You switch off the bedside lamp.' : 'Click. A warm glow fills the room.', 'star'); }
      case 'wardrobe': G.audio.sfx('door', { rate: 1.3 }); return Panels.openWardrobe(() => this.refreshPlayerLook());
      case 'fireplace': {
        G.audio.sfx('fire', { vol: 0.8 });
        const d = this.dayIdx();
        if (S.flags.warmDay !== d) { S.flags.warmDay = d; S.energy = Math.min(S.maxEnergy, S.energy + 15); bus.emit('energy'); return G.ui.dialog([{ s: 'narrator', t: 'You warm your hands by the crackling fire. The heat soaks into your bones. (+15 energy)' }]); }
        return G.ui.dialog([{ s: 'narrator', t: 'The fire pops and crackles softly. Mochi has claimed the warmest spot.' }]);
      }
      case 'bookcase': { G.audio.sfx('page'); const b = BOOKS[(S.flags.bookIdx = ((S.flags.bookIdx ?? -1) + 1) % BOOKS.length)]; return G.ui.dialog([{ s: 'narrator', t: `"${b.title}"` }, { s: 'narrator', t: b.text }]); }
      case 'counter': return G.ui.dialog([{ s: 'narrator', t: 'Grandma\'s kitchen counter. A jar of sea salt, a chipped teapot and a note: "Feed the cat. Then feed yourself."' }]);
      case 'stove': {
        if (!S.inventory.length) return G.ui.dialog([{ s: 'narrator', t: 'The stove is ready, but you have no fish to cook. Catch something first!' }]);
        return Panels.chooseFish('Cook a meal', null, (uid) => this.cook(uid), 'Cook');
      }
      case 'table': { G.audio.sfx('step_wood'); return G.ui.dialog([{ s: 'narrator', t: 'You sit at the table for a moment. The clock ticks. The kettle hums. Home.' }]); }
      case 'radio': return this.radioMenu();
      case 'plant': {
        const d = this.dayIdx();
        if (S.flags['plant' + it.x] === d) return G.ui.toast('This plant is already watered today.', 'decor');
        S.flags['plant' + it.x] = d; G.audio.sfx('splash', { vol: 0.35, rate: 1.6 }); return G.ui.toast('You water the plant. It perks up happily.', 'decor');
      }
      case 'window': {
        const w = effectiveWeather(S, 'tidehaven'), per = period(S.time.min);
        const txt = { sunny: per === 'night' ? 'Stars glitter over the harbor.' : 'Sunlight sparkles on the bay.', cloudy: 'Soft grey clouds drift over the rooftops.', rain: S.time.season === 3 ? 'Snowflakes drift past the glass.' : 'Rain streaks down the glass. Good fishing weather.', storm: 'Lightning flashes over the dark sea. Rare fish will be restless.', fog: 'Thick fog swallows the harbor. Something big might be biting.' }[w];
        return G.ui.dialog([{ s: 'narrator', t: txt }]);
      }
      case 'calendar': {
        const t = S.time, tw = rollWeather(t.day + 1 > 7 ? 1 : t.day + 1, t.day + 1 > 7 ? (t.season + 1) % 4 : t.season, t.year);
        const left = 7 - t.day;
        return G.ui.dialog([{ s: 'narrator', t: `${SEASONS[t.season]} ${t.day}, Year ${t.year}. ${left ? left + ' days until ' + SEASONS[(t.season + 1) % 4] + '.' : 'Tomorrow the season changes!'}` }, { s: 'narrator', t: `Grandma\'s handwritten forecast for tomorrow: ${tw}.` }]);
      }
      case 'clock': { G.audio.sfx('tick'); return G.ui.toast(`The clock says ${clockText(S.time.min)}.`, 'clock'); }
      case 'slot': {
        const slot = this.m.slots[it.slot];
        return Panels.openSlot(it.slot, slot, () => this.buildFurniture());
      }
    }
  }
  async townhallInteract() {
    const S = G.state, o = currentObjective('m7b');
    if (o && o.target === 'archive') {
      if (!isNight(S.time.min)) return G.ui.dialog([{ s: 'narrator', t: 'The archive door at the back is locked during the day. Come back at night.' }]);
      G.audio.sfx('door', { rate: 0.8 });
      await G.ui.dialog(DIALOGS.m7b_archive);
      bus.emit('interact', 'archive');
      return;
    }
    if (isDone('m2b')) return Panels.openFund();
    return G.ui.dialog([{ s: 'narrator', t: 'Tidehaven Town Hall. A fresh notice is nailed to the door: "HARBOR REDEVELOPMENT PLAN - by order of Mayor T. Pike."' }]);
  }
  async lighthouseInteract() {
    const S = G.state;
    const o7 = currentObjective('m7b');
    if (o7 && o7.target === 'lighthouse_search') {
      G.audio.sfx('door', { rate: 0.7 });
      await G.ui.dialog(DIALOGS.m7b_log);
      bus.emit('interact', 'lighthouse_search');
      return;
    }
    const o = currentObjective('m8');
    if (o && o.kind === 'interact') {
      const per = period(S.time.min);
      if (per !== 'evening' && per !== 'night') return G.ui.dialog([{ s: 'narrator', t: 'Brask said to light it when the sun goes down. Come back in the evening.' }]);
      this.transitioning = true;
      await G.ui.fade(true);
      this.cameras.main.centerOn(this.lighthouse.x, this.lighthouse.y - 40);
      flag('lighthouse_lit', true);
      this.lighthouse.setFrame(1);
      G.audio.playMusic('title');
      await G.ui.fade(false);
      this.celebrate();
      this.transitioning = false;
      await G.ui.dialog(DIALOGS.ending);
      bus.emit('interact', 'lighthouse');
      this.npcs.refresh(false);
      this.updateAudio(true);
      saveGame();
      return;
    }
    if (S.flags.lighthouse_lit) return G.ui.dialog([{ s: 'narrator', t: 'The lamp burns warm and gold. Every boat in the isles can find its way home now.' }]);
    return G.ui.dialog([{ s: 'narrator', t: 'The lighthouse door is rusted shut. Its lamp has been dark for twelve years.' }]);
  }
  celebrate() {
    const v = this.cameras.main.worldView;
    const e = this.add.particles(0, 0, 'light', { x: { min: v.x, max: v.right }, y: v.bottom + 10, lifespan: 9000, speedY: { min: -25, max: -12 }, speedX: { min: -6, max: 6 }, scale: { start: 0.16, end: 0.08 }, alpha: { start: 0.9, end: 0 }, tint: [0xffd27a, 0xffa04a, 0xfff2c0], blendMode: 'ADD', frequency: 180, quantity: 2 }).setDepth(9050);
    this.time.delayedCall(30000, () => e.stop());
  }
  async secretInteract(it) {
    const S = G.state, id = it.id;
    const def = SECRETS[id];
    if (id === 'moon_altar' && !isNight(S.time.min)) return G.ui.dialog([{ s: 'narrator', t: def.dayText }]);
    if (id === 'fairy_ring') {
      if (isNight(S.time.min)) {
        if (S.secrets.fairy_ring_night) return G.ui.dialog([{ s: 'narrator', t: 'The ring glows softly. The fairies wave.' }]);
        startQuest('h_fairy', true);
        return this.discover('fairy_ring_night');
      }
      if (!S.secrets.fairy_ring) startQuest('h_fairy');
    }
    if (S.secrets[id] && !def.repeat) return G.ui.dialog([{ s: 'narrator', t: 'Nothing else here.' }]);
    return this.discover(id);
  }
  async discover(id) {
    const S = G.state, def = SECRETS[id];
    if (!def) return;
    const first = !S.secrets[id];
    S.secrets[id] = true;
    if (first) {
      if (def.coins) addCoins(def.coins, true);
      if (def.item) giveItem(def.item);
      G.audio.sfx(def.small ? 'coin' : 'secret');
    }
    if (this.glintSprites[id]) { const g = this.glintSprites[id]; this.tweens.add({ targets: g, alpha: 0, y: g.y - 8, duration: 400, onComplete: () => g.destroy() }); delete this.glintSprites[id]; }
    if (def.small) { G.ui.toast(`${def.text} (${itemCount('shell')}/5)`, 'shell'); bus.emit('secret'); return; }
    await G.ui.dialog([{ s: 'narrator', t: def.text }]);
    if (first) G.ui.banner('Secret Found', def.title);
    if (def.quest && first) startQuest(def.quest);
    bus.emit('secret');
    if (first && def.item && LETTERS[def.item]) Panels.openLetter(def.item);
  }

  // ------------- NPC conversations -------------
  async talkTo(n) {
    const id = n.id, S = G.state, st = S.npcs[id], info = NPCS[id];
    const opp = { down: 'up', up: 'down', left: 'right', right: 'left' }[this.facing];
    n.talking = true; this.npcs.setFacing(n, opp);
    try {
      const firstToday = st.talked !== dayIndex();
      if (firstToday) { st.talked = dayIndex(); addHearts(id, 2); }
      // 1. quest talk objective
      const tt = talkTarget(id);
      if (tt) {
        await G.ui.dialog(DIALOGS[tt.obj.dialog] || []);
        if (tt.obj.dialog === 'm7_keeper') flag('keeper_met', true);
        if (tt.obj.dialog === 'm7b_brask') giveItem('lighthouse_key');
        completeTalk(tt.id);
        return;
      }
      // 2. delivery
      const dv = deliverTarget(id);
      if (dv) {
        const fish = S.inventory.find((f) => f.id === dv.obj.fish);
        const fname = FISH_BY_ID[dv.obj.fish].name;
        if (fish) {
          let give = false;
          await G.ui.dialog([{ s: id, t: `Is that a ${fname}?` }, { choices: [{ t: `Give the ${fname}`, action: () => { give = true; } }, { t: 'Not yet' }] }]);
          if (give) { removeFish(fish.uid); await G.ui.dialog([{ s: id, t: 'Thank you! This means a lot.' }]); completeTalk(dv.id); }
          return;
        }
        await G.ui.dialog([{ s: id, t: `Any luck finding a ${fname}?` }]);
        return;
      }
      // 3. heart events
      const evs = HEART_EVENTS[id] || [];
      const ev = evs.find((e, i) => hearts(id) >= e.hearts && !st.events.includes(i));
      if (ev) { st.events.push(evs.indexOf(ev)); await G.ui.dialog(ev.dialog); return; }
      // 4. offer side quest
      const q = offerFor(id);
      if (q) {
        let accept = false;
        await G.ui.dialog([...q.offer, { choices: [{ t: 'I\'ll do it!', action: () => { accept = true; } }, { t: 'Maybe later' }] }]);
        if (accept) {
          startQuest(q.id);
          if (q.offerGive?.furniture) { S.home.owned.push(...q.offerGive.furniture); G.ui.toast('Received furniture', 'decor'); }
        }
        return;
      }
      // 5. chatter + gift
      const per = period(S.time.min), w = effectiveWeather(S, this.mapId);
      let pool = info.chatter;
      if ((w === 'rain' || w === 'storm') && info.rainLines.length && Math.random() < 0.6) pool = info.rainLines;
      else if (per === 'night' && info.nightLines.length && Math.random() < 0.6) pool = info.nightLines;
      else if (hearts(id) >= 5 && Math.random() < 0.35) pool = info.highLines;
      const line = pool[(dayIndex() + st.pts) % pool.length];
      const canGift = S.inventory.length && st.gifted !== dayIndex();
      const nodes = [{ s: id, t: line }];
      let gift = false;
      if (canGift) nodes.push({ choices: [{ t: 'Give a gift', action: () => { gift = true; } }, { t: 'See you later' }] });
      await G.ui.dialog(nodes);
      if (gift) Panels.chooseFish(`Gift for ${info.name.split(' ')[0]}`, null, (uid) => this.giveGift(n, uid));
    } finally {
      n.talking = false;
    }
  }
  async giveGift(n, uid) {
    const id = n.id, S = G.state, info = NPCS[id];
    const it = removeFish(uid); if (!it) return;
    S.npcs[id].gifted = dayIndex();
    const f = FISH_BY_ID[it.id], tier = RARITY[f.rarity].tier;
    let pts, line;
    if (info.loves.includes(f.id)) { pts = 10; line = `A ${f.name}?! This is my favourite! How did you know?`; }
    else if (tier >= info.likesTier) { pts = 4 + tier; line = `Oh, a ${f.name}! Thank you, {name}.`; }
    else { pts = 2; line = 'A fish. For me? That is... thoughtful.'; }
    addHearts(id, pts);
    G.audio.sfx('coin', { rate: 1.3 });
    await G.ui.dialog([{ s: id, t: line }]);
  }

  dayIdx() { return dayIndex(); }
  easterWord(w) {
    if (w === 'wren' && !G.state.secrets.wren_word) this.discover('wren_word');
    if (w === 'pip') { G.audio.sfx('meow', { rate: 1.6 }); G.ui.toast('Somewhere, Pip sneezes.', 'star'); }
  }
  critterInteract(c) {
    const S = G.state;
    if (c.type === 'cat') {
      G.audio.sfx('meow', { rate: 0.9 + Math.random() * 0.3 });
      this.tweens.add({ targets: c.spr, y: c.spr.y - 3, duration: 120, yoyo: true });
      const heart = this.add.image(c.spr.x, c.spr.y - 18, 'icon_heart').setDepth(9200);
      this.tweens.add({ targets: heart, y: heart.y - 14, alpha: 0, duration: 900, onComplete: () => heart.destroy() });
      const k = 'pet_' + c.name, d = this.dayIdx();
      if (S.flags[k] !== d) { S.flags[k] = d; S.energy = Math.min(S.maxEnergy, S.energy + 5); bus.emit('energy'); return G.ui.toast(`${c.name || 'The cat'} purrs happily. (+5 energy)`, 'heart'); }
      return G.ui.toast(`${c.name || 'The cat'} purrs.`, 'heart');
    }
    if (c.type === 'chicken' && currentObjective('q_chickens')?.target === 'chicken') {
      G.audio.sfx('cluck'); c.flying = true;
      this.tweens.add({ targets: c.spr, x: 5 * 16, y: 22 * 16, alpha: 0, duration: 900, onComplete: () => c.spr.destroy() });
      bus.emit('interact', 'chicken');
      return G.ui.toast('You shoo the chicken back home!', 'star');
    }
    if (c.golden && !S.secrets.golden_gull) { c.golden = false; return this.discover('golden_gull'); }
    if (c.type === 'chicken') { G.audio.sfx('cluck'); this.tweens.add({ targets: c.spr, y: c.spr.y - 4, duration: 100, yoyo: true, repeat: 1 }); return G.ui.toast('Bawk!', 'star'); }
    G.audio.sfx('gull');
  }
  cook(uid) {
    const S = G.state, it = removeFish(uid); if (!it) return;
    const f = FISH_BY_ID[it.id], tier = RARITY[f.rarity].tier;
    const gain = 20 + tier * 12;
    S.energy = Math.min(S.maxEnergy, S.energy + gain); bus.emit('energy');
    G.audio.sfx('sizzle');
    const dish = ['Grilled', 'Pan-fried', 'Herb-baked', 'Golden', 'Legendary'][tier];
    G.ui.dialog([{ s: 'narrator', t: `You cook ${dish} ${f.name}. It smells incredible. (+${gain} energy)` }]);
  }
  radioMenu() {
    const S = G.state;
    const tracks = [['home', 'Cottage Lullaby'], ['village', 'Harbor Morning'], ['forest', 'Whispering Pines'], ['lake', 'Moonlit Water'], ['coast', 'Sunny Shores'], ['highlands', 'Mountain Air'], ['night', 'Starlight'], ['title', 'Little Tide Theme']];
    G.audio.sfx('click');
    return G.ui.dialog([{ s: 'narrator', t: 'Grandma\'s old radio crackles to life. Which station?' }, { choices: [
      ...tracks.slice(S.flags.radioPage ? 4 : 0, S.flags.radioPage ? 8 : 4).map(([id, name]) => ({ t: name, action: () => { S.flags.radio = id; G.audio.playMusic(id); G.ui.toast(`Now playing: ${name}`, 'music'); } })),
      { t: S.flags.radioPage ? 'Previous stations' : 'More stations', action: () => { S.flags.radioPage = !S.flags.radioPage; setTimeout(() => this.radioMenu(), 50); } },
      { t: 'Turn it off', action: () => { S.flags.radio = 'off'; G.audio.playMusic(null); } }
    ] }]);
  }
  refreshPlayerLook() {
    const c = buildCharacterSheet(this, 'player', playerLook(G.state.look));
    G.ui.portraits.player = portraitURL(c);
    this.player.setTexture('player', 0); this.player.play(`player_idle_${this.facing}`);
  }
  applyLamp() {
    if (!this.atmo) return;
    for (const g of this.atmo.glows) { const l = g.getData('l'); if (l.src && l.src.obData?.type === 'nightstand') l.needsFlag = G.state.flags.lampOff ? '__never' : null; }
  }

  // ------------- transitions -------------
  async goto(mapId, spawn) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.fishing.cancel();
    await G.ui.fade(true);
    G.state.map = mapId; G.state.pos = null;
    saveGame();
    this.scene.restart({ map: mapId, spawn });
  }
  async travel(dest) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.fishing.cancel();
    await G.ui.fade(true);
    G.state.pos = null;
    this.scene.start('Travel', { from: this.mapId, to: dest });
  }
  async sleep(passedOut) {
    this.transitioning = true;
    G.audio.sfx('sleep');
    await G.ui.fade(true);
    const pay = newDay();
    G.state.map = 'home'; G.state.pos = null;
    await saveGame();
    this.scene.restart({ map: 'home', spawn: 'bed', afterSleep: { pay, passedOut } });
  }
  async passOut() {
    this.transitioning = true;
    this.fishing.cancel();
    const lost = Math.min(100, Math.floor(G.state.coins * 0.1));
    G.state.coins -= lost;
    this.sleep({ lost });
  }
  morningReport({ pay, passedOut }) {
    const S = G.state, w = S.weather;
    const lines = [];
    if (passedOut) lines.push({ s: 'narrator', t: `You passed out from exhaustion. Hollis found you and carried you home, grumbling the whole way.${passedOut.lost ? ` (You dropped ${passedOut.lost} coins.)` : ''}` });
    if (pay) lines.push({ s: 'narrator', t: `The shipping bin was collected overnight. You earned ${pay} coins.` });
    if (S.flags.deadline_passed && !S.flags.deadline_told) {
      S.flags.deadline_told = true;
      lines.push({ s: 'narrator', t: 'Winter is over. Brinewell Company barges have anchored outside the harbor, waiting.' });
      lines.push({ s: 'mayor', t: 'The deadline has passed, {name}. I have convinced them to wait... for now. But until the harbor is saved, they are charging double for every ferry.' });
    }
    lines.push({ s: 'narrator', t: `Good morning! Today's forecast: ${{ sunny: 'clear skies', cloudy: 'clouds', rain: S.time.season === 3 ? 'snow' : 'rain', storm: 'a storm (rare fish are restless!)', fog: 'thick fog' }[w]}.` });
    G.ui.dialog(lines);
  }
  quitToTitle() {
    this.transitioning = true;
    G.ui.showHUD(false);
    G.ui.prompt(null);
    this.scene.stop('Fishing');
    this.scene.start('Title');
  }
  async intro() {
    await G.ui.dialog([
      { s: 'narrator', t: 'After three days at sea, the little ferry bumps against the docks of Tidehaven.' },
      { s: 'narrator', t: 'Grandma Wren\'s cottage is yours now. So is her old fishing rod... and, it seems, her unfinished business.' },
      { s: 'narrator', t: 'Captain Brask, the harbor master, is waiting just ahead. Walk with WASD / arrow keys (or the joystick) and press E (or Talk) to speak.' }
    ]);
  }
  onPanelClosed() { /* hook for future */ }

  // ------------- audio -------------
  updateAudio(force) {
    const S = G.state, per = period(S.time.min), info = MAP_INFO[this.mapId];
    const night = per === 'night';
    let music = info.music;
    if (night && this.mapId !== 'home') music = 'night';
    if (this.mapId === 'home' && S.flags.radio) music = S.flags.radio === 'off' ? null : S.flags.radio;
    G.audio.playMusic(music);
    let amb = info.ambience;
    if (night && ['tidehaven', 'woods', 'lake'].includes(this.mapId)) amb = 'night';
    G.audio.playAmbience(amb);
  }

  // ------------- home -------------
  buildHome() {
    const S = G.state;
    this.slotMarks = this.add.graphics().setDepth(-14);
    this.buildFurniture();
    // little fish swimming inside the tank sprite
    const tank = this.R.sprites.find((s) => s.obData.type === 'tank');
    this.tankFish = [];
    if (tank) {
      const fish = S.aquarium.fish.slice(0, 6);
      fish.forEach((f, i) => {
        const img = this.add.image(tank.x - 14 + Math.random() * 28, tank.y - 24 + Math.random() * 10, 'fish_' + f.id).setScale(0.42).setDepth(tank.depth + 1);
        img.vx = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 6); img.bx = tank.x; img.by = tank.y;
        this.tankFish.push(img);
      });
    }
  }
  updateHomeFish(dt) {
    if (!this.tankFish) return;
    for (const f of this.tankFish) {
      f.x += f.vx * dt / 1000;
      if (f.x < f.bx - 18 || f.x > f.bx + 18) f.vx *= -1;
      f.setFlipX(f.vx < 0);
      f.y = f.by - 18 + Math.sin(this.time.now / 600 + f.bx) * 3;
    }
  }
  buildFurniture() {
    const S = G.state;
    for (const s of this.furniture) s.destroy();
    this.furniture = [];
    this.blocked = Uint8Array.from(this.R.blocked);
    this.slotMarks.clear();
    this.m.slots.forEach((slot, i) => {
      const id = S.home.slots[i];
      if (!id) {
        this.slotMarks.lineStyle(1, 0xffe8b0, 0.45).strokeRect(slot.x * 16 + 2, slot.y * 16 + 2, 12, 12);
        return;
      }
      const o = OBJ['f_' + id];
      const [x, y] = objPixel({ type: 'f_' + id, x: slot.x, y: slot.y });
      const spr = this.add.sprite(x, slot.wall ? (slot.y + 1) * 16 - 2 : y, 'obj_f_' + id, 0).setOrigin(0.5, 1).setDepth(o.flat ? -15 : (slot.wall ? -5 : y));
      this.furniture.push(spr);
      if (o.block && !slot.wall) this.blocked[slot.y * this.m.w + slot.x] = 1;
      if (o.light) this.atmo?.addLight({ x, y: y + o.light.dy, r: o.light.r, color: o.light.color });
    });
  }
}
