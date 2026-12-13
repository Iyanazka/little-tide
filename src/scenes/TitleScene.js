import Phaser from 'phaser';
import { G, newState, loadGame, saveGame } from '../core/game.js';
import { renderMap, TILE } from '../systems/mapRenderer.js';
import { characterCanvas, buildCharacterSheet, portraitURL, playerLook, PLAYER_HAIR, PLAYER_SHIRT, PLAYER_HAIRSTYLE, PLAYER_SKIN } from '../art/characters.js';
import { SaveSystem } from '../core/save.js';
import { evaluate } from '../systems/quests.js';
import { Panels } from '../ui/panels.js';
import { iconHTML } from '../art/icons.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    G.ui.showHUD(false);
    const R = renderMap(this, 'tidehaven', 0);
    this.R = R;
    // lit lighthouse at the title for atmosphere
    for (const s of R.sprites) if (s.obData.type === 'lighthouse') s.setFrame(1);
    const cam = this.cameras.main;
    cam.setBounds(0, 0, R.m.w * TILE, R.m.h * TILE);
    this.fitZoom();
    this.scale.on('resize', this.fitZoom, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.fitZoom, this));
    this.t = 0;
    // warm dusk overlay
    this.add.rectangle(0, 0, R.m.w * TILE, R.m.h * TILE, 0xffb070, 0.18).setOrigin(0).setDepth(9000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.add.particles(0, 0, 'dot', { x: { min: 0, max: R.m.w * TILE }, y: { min: 0, max: R.m.h * TILE }, lifespan: 4000, speedY: { min: -6, max: -2 }, alpha: { start: 0.8, end: 0 }, scale: 0.5, quantity: 1, frequency: 300, tint: 0xfff2b0 }).setDepth(9001);
    G.audio.playMusic('title');
    G.audio.playAmbience('harbor');
    this.showMenu();
  }
  fitZoom() {
    const cam = this.cameras.main;
    const z = Math.max(1, Math.floor(Math.min(this.scale.width / 360, this.scale.height / 220)));
    cam.setZoom(Math.max(2, z));
  }
  update(t, dt) {
    this.t += dt / 1000;
    const cam = this.cameras.main;
    const w = this.R.m.w * TILE, h = this.R.m.h * TILE;
    cam.centerOn(w * 0.5 + Math.sin(this.t * 0.05) * w * 0.28, h * 0.66 + Math.sin(this.t * 0.07) * 40);
  }
  async showMenu() {
    const el = document.getElementById('title-screen');
    el.classList.remove('hidden');
    const save = await loadGame();
    el.innerHTML = `<div class="logo">Little Tide<small>A COZY FISHING TALE</small></div>
      <div class="menu-col frame" style="padding:1em">
        ${save ? `<button class="btn green" data-c>Continue<br><span style="font-size:.7em;font-weight:400">${save.name} &middot; ${save.coins} coins</span></button>` : ''}
        <button class="btn" data-n>New Game</button>
        <button class="btn ghost" data-s>Settings</button>
      </div>
      <div class="title-foot">Original game &middot; procedural pixel art and music &middot; Phaser 3</div>`;
    const go = (fn) => () => { G.audio.sfx('click'); fn(); };
    if (save) el.querySelector('[data-c]').onclick = go(() => this.start(save, false));
    el.querySelector('[data-n]').onclick = go(() => {
      if (save) {
        G.ui.dialog([{ s: 'narrator', t: 'Starting a new game will overwrite your current save.' }, { choices: [{ t: 'Start fresh', action: () => this.newGameForm() }, { t: 'Never mind', action: () => this.showMenu() }] }]);
      } else this.newGameForm();
    });
    el.querySelector('[data-s]').onclick = go(() => {
      G.state = G.state || null;
      this.settingsOnly();
    });
  }
  settingsOnly() {
    const el = document.getElementById('title-screen');
    el.classList.add('hidden');
    const fake = !G.state;
    if (fake) G.state = newState('-', {});
    Panels.openMenu('settings');
    G.ui.panel.el.querySelectorAll('.tab').forEach((t) => { if (t.dataset.t !== 'settings') t.style.display = 'none'; });
    G.ui.panel.onClose = () => { if (fake) G.state = null; this.showMenu(); };
  }
  newGameForm() {
    const el = document.getElementById('title-screen');
    el.classList.remove('hidden');
    const app = { skin: 0, hair: 0, style: 0, shirt: 0 };
    el.innerHTML = `<div class="logo" style="font-size:clamp(28px,6vmin,56px)">Who are you?</div>
      <div class="newgame frame">
        <canvas class="preview" width="16" height="24"></canvas>
        <div class="opts">
          <label>Name</label><input maxlength="12" value="" placeholder="Your name" id="ng-name">
          ${[['skin', 'Skin', PLAYER_SKIN], ['hair', 'Hair', PLAYER_HAIR], ['shirt', 'Shirt', PLAYER_SHIRT]].map(([k, l, arr]) => `<div class="optrow"><span>${l}</span><span class="sw" data-k="${k}">${arr.map((c, i) => `<b style="background:${c}" data-i="${i}" class="${i === 0 ? 'on' : ''}"></b>`).join('')}</span></div>`).join('')}
          <div class="optrow"><span>Style</span><span><button class="btn sm ghost" data-st="-1">&lt;</button> <span id="ng-style">${PLAYER_HAIRSTYLE[0]}</span> <button class="btn sm ghost" data-st="1">&gt;</button></span></div>
          <div style="display:flex;gap:.5em;margin-top:.4em"><button class="btn ghost" data-back>Back</button><button class="btn green" data-go style="flex:1">Set Sail</button></div>
        </div>
      </div>`;
    const cv = el.querySelector('.preview');
    let frame = 0, dir = 0;
    const draw = () => {
      const c = characterCanvas(playerLook(app));
      const g = cv.getContext('2d'); g.clearRect(0, 0, 16, 24);
      g.drawImage(c, (frame % 9) * 16, dir * 24, 16, 24, 0, 0, 16, 24);
      this._pc = c;
    };
    draw();
    const anim = setInterval(() => { frame = frame === 2 ? 3 : frame === 3 ? 4 : frame === 4 ? 5 : 2; if (Math.random() < 0.04) dir = (dir + 1) % 4; if (!document.body.contains(cv)) clearInterval(anim); else { const g = cv.getContext('2d'); g.clearRect(0, 0, 16, 24); g.drawImage(this._pc, frame * 16, dir * 24, 16, 24, 0, 0, 16, 24); } }, 180);
    el.querySelectorAll('.sw').forEach((sw) => sw.querySelectorAll('b').forEach((b) => b.onclick = () => {
      app[sw.dataset.k] = +b.dataset.i; sw.querySelectorAll('b').forEach((x) => x.classList.toggle('on', x === b)); G.audio.sfx('click'); draw();
    }));
    el.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => {
      app.style = (app.style + +b.dataset.st + PLAYER_HAIRSTYLE.length) % PLAYER_HAIRSTYLE.length;
      el.querySelector('#ng-style').textContent = PLAYER_HAIRSTYLE[app.style]; G.audio.sfx('click'); draw();
    });
    el.querySelector('[data-back]').onclick = () => { clearInterval(anim); this.showMenu(); };
    const input = el.querySelector('#ng-name');
    setTimeout(() => input.focus(), 50);
    el.querySelector('[data-go]').onclick = async () => {
      const name = input.value.trim().replace(/[<>]/g, '') || 'Robin';
      clearInterval(anim);
      G.audio.sfx('quest');
      await SaveSystem.remove('slot1');
      this.start(newState(name, app), true);
    };
  }
  async start(state, isNew) {
    document.getElementById('title-screen').classList.add('hidden');
    G.state = state;
    const c = buildCharacterSheet(this, 'player', playerLook(state.look || {}));
    G.ui.portraits.player = portraitURL(c);
    await G.ui.fade(true);
    if (isNew) await saveGame();
    evaluate();
    this.scene.start('World', isNew ? { map: 'tidehaven', spawn: 'boat', intro: true } : { map: state.map, pos: state.pos, facing: state.facing });
  }
}
