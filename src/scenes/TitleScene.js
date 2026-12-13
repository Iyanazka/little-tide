import Phaser from 'phaser';
import { G, newState, loadGame, saveGame } from '../core/game.js';
import { renderMap, TILE } from '../systems/mapRenderer.js';
import { characterCanvas, buildCharacterSheet, portraitURL, playerLook, PLAYER_HAIR, PLAYER_SHIRT, PLAYER_HAIRSTYLE, PLAYER_SKIN } from '../art/characters.js';
import { SaveSystem } from '../core/save.js';
import { evaluate } from '../systems/quests.js';
import { Panels } from '../ui/panels.js';
import { appearanceEditor } from '../ui/appearance.js';
import { tr } from '../core/i18n.js';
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
    const z = Math.max(2, Math.round(Math.min(this.scale.width / 420, this.scale.height / 240)));
    cam.setZoom(z);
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
  newGameForm(app = { skin: 0, hair: 0, style: 0, shirt: 0 }, name = '') {
    const el = document.getElementById('title-screen');
    el.classList.remove('hidden');
    el.innerHTML = `<div class="logo" style="font-size:clamp(26px,6vmin,52px)">${tr('Welcome, traveller')}</div>
      <div class="newgame frame" style="flex-direction:column;align-items:stretch;max-width:460px">
        <div class="step-title">${tr('Step 1 of 2')} &middot; ${tr('What is your name?')}</div>
        <p class="muted" style="margin:.2em 0 .4em">Everyone in Tidehaven will call you by this name. It is shown in dialogue and saved with your game.</p>
        <input maxlength="12" value="${name}" placeholder="Type your name" id="ng-name" class="name-big" autocomplete="off" enterkeyhint="next">
        <div class="err" id="ng-err"></div>
        <div style="display:flex;gap:.5em"><button class="btn ghost" data-back>Back</button><button class="btn green" data-next style="flex:1">Next</button></div>
      </div>`;
    const input = el.querySelector('#ng-name');
    setTimeout(() => input.focus(), 60);
    const next = () => {
      const v = input.value.trim().replace(/[<>&"]/g, '');
      if (!v) { el.querySelector('#ng-err').textContent = tr('Please enter a name to continue.'); input.focus(); G.audio.sfx('escape', { vol: 0.4 }); return; }
      if (v.length < 2) { el.querySelector('#ng-err').textContent = tr('Your name needs at least 2 letters.'); return; }
      G.audio.sfx('click');
      this.appearanceForm(app, v);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') next(); });
    el.querySelector('[data-next]').onclick = next;
    el.querySelector('[data-back]').onclick = () => { G.audio.sfx('click'); this.showMenu(); };
  }
  appearanceForm(app, name) {
    const el = document.getElementById('title-screen');
    el.innerHTML = `<div class="logo" style="font-size:clamp(22px,5vmin,46px)">${tr('Nice to meet you')}, ${name}!</div>
      <div class="newgame frame wide" style="flex-direction:column">
        <div class="step-title">${tr('Step 2 of 2')} &middot; ${tr('Your look')}</div>
        <div id="ng-appear"></div>
        <div style="display:flex;gap:.5em;margin-top:.4em"><button class="btn ghost" data-back>${tr('Back')}</button><button class="btn green" data-go style="flex:1">${tr('Set Sail')}</button></div>
      </div>`;
    const stop = appearanceEditor(el.querySelector('#ng-appear'), app);
    el.querySelector('[data-back]').onclick = () => { stop(); this.newGameForm(app, name); };
    el.querySelector('[data-go]').onclick = async () => {
      stop();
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
