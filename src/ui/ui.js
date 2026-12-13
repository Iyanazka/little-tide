// DOM-based UI layer: HUD, dialogue, toasts, banners and the panel framework.
import { G, bus, hearts } from '../core/game.js';
import { Input } from '../core/input.js';
import { iconHTML, iconURL } from '../art/icons.js';
import { clockText, period, effectiveWeather } from '../core/clock.js';
import { SEASONS } from '../art/palettes.js';
import { NPCS } from '../data/npcs.js';
import { trackedQuest, currentObjective, objectiveProgress } from '../systems/quests.js';
import { QUEST_BY_ID } from '../data/quests.js';
import { MAP_INFO } from '../data/maps.js';
import { tr } from '../core/i18n.js';
const trLabel = (s) => s.startsWith('Talk to ') ? `${tr('Talk to')} ${s.slice(8)}` : s.startsWith('Pet ') ? s : tr(s);

const $ = (id) => document.getElementById(id);
const WEATHER_ICON = { sunny: 'sun', cloudy: 'cloud', rain: 'rain', storm: 'storm', fog: 'fog' };

export class UI {
  constructor() {
    this.portraits = {};
    this.panel = null; this.dlg = null; this.lock = 0;
    this.hud = $('hud');
  }
  init() {
    $('t-bag').innerHTML = `<img src="${iconURL('bag')}" alt="">`;
    G.game.events.on('prestep', () => this.update());
    G.game.events.on('postrender', () => Input.endFrame());
    bus.on('coins', () => this.updateHUD()); bus.on('energy', () => this.updateHUD()); bus.on('state', () => this.updateHUD());
    bus.on('quests', () => this.updateTracker());
    bus.on('heartup', (id, h) => this.toast(`${NPCS[id].name}: ${h} hearts`, 'heart'));
    this.applyTouch();
    window.addEventListener('resize', () => this.applyTouch());
  }
  applyTouch() {
    const t = G.settings.touch;
    const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches || (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches);
    this.touch = t === 'on' || (t === 'auto' && isTouch);
    Input.touchMode = this.touch;
    $('touch').classList.toggle('hidden', !this.touch || this.hud.classList.contains('hidden'));
    document.body.classList.toggle('is-touch', this.touch);
    document.body.classList.toggle('is-desktop', !this.touch);
  }
  blocking() { return !!(this.panel || this.dlg || this.lock > 0); }

  // Called every frame before scenes update
  update() {
    if (this.dlg) {
      const d = this.dlg;
      if (d.choices) {
        if (Input.justPressed('up')) this._selChoice(-1);
        if (Input.justPressed('down')) this._selChoice(1);
        if (Input.justPressed('interact') || Input.justPressed('fish')) this._pickChoice();
      } else if (Input.justPressed('interact') || Input.justPressed('fish')) this._advance();
      this._consumeAll();
    } else if (this.panel) {
      const p = this.panel;
      if (Input.justPressed('menu')) this.closePanel();
      else if (p.toggleKeys) for (const [k, tab] of Object.entries(p.toggleKeys)) if (Input.justPressed(k)) { if (p.tab === tab) this.closePanel(); else p.setTab(tab); }
      if (p.onKey) p.onKey();
      this._consumeAll();
    }
    if (this.hud && !this.hud.classList.contains('hidden')) {
      this._hudTick = (this._hudTick || 0) + 1;
      if (this._hudTick % 15 === 0) this.updateClock();
    }
  }
  _consumeAll() { for (const a of ['interact', 'fish', 'inventory', 'journal', 'map', 'menu', 'book', 'gear', 'up', 'down']) Input.consume(a); }

  // ---------------- HUD ----------------
  showHUD(on) {
    this.hud.classList.toggle('hidden', !on);
    this.hotbar?.show(on);
    this.applyTouch();
    if (on) this.buildHUD();
  }
  buildHUD() {
    this.hud.innerHTML = `
      <div class="hud-left">
        <div class="chip frame" id="h-coins">${iconHTML('coin')}<span></span></div>
        <div class="chip frame">${iconHTML('energy')}<div class="energy"><i id="h-energy"></i></div></div>
        <div class="mmwrap frame" style="padding:3px" title="Open map (M)"><canvas class="minimap" id="h-mini"></canvas></div>
      </div>
      <div class="hud-right">
        <div class="clock frame"><div class="t"><img class="ico" id="h-wicon" src=""><span id="h-time"></span></div><div class="d" id="h-day"></div></div>
        <div class="areachip frame-dark" id="h-area"></div>
        <div class="hud-btns">
          ${[['bag', 'bag', 'Inventory (I)'], ['book', 'book', 'Fish Book (B)'], ['journal', 'journal', 'Journal (J)'], ['map', 'map', 'Map (M)'], ['gear', 'gear', 'Settings (Esc)']]
            .map(([id, ic, t]) => `<button class="hbtn frame" data-tab="${id}" title="${t}"><img src="${iconURL(ic)}" alt=""></button>`).join('')}
        </div>
        <div class="tracker frame-dark" id="h-track"></div>
      </div>
      <div class="locname" id="h-loc"></div>`;
    this.hud.querySelectorAll('.hbtn').forEach((b) => b.addEventListener('click', () => {
      if (this.dlg || G.world?.isFishing?.()) return;
      G.audio.sfx('click');
      const tab = b.dataset.tab === 'gear' ? 'settings' : b.dataset.tab;
      this.panels.openMenu(tab);
    }));
    this.hud.querySelector('#h-mini').onclick = () => { if (!this.dlg && !G.world?.isFishing?.()) this.panels.openMenu('map'); };
    this.updateHUD(); this.updateClock(); this.updateTracker();
    if (this._area) this.setArea(...this._area);
  }
  setArea(mapName, area) {
    this._area = [mapName, area];
    const el = $('h-area'); if (!el) return;
    el.innerHTML = `<b>${mapName}</b>${area ? tr(area) : ''}`;
  }
  updateMinimap() {
    const c = $('h-mini'); if (!c || !this.panels?.drawMiniMap) return;
    this.panels.drawMiniMap(c);
  }
  updateHUD() {
    if (!G.state || this.hud.classList.contains('hidden')) return;
    const c = this.hud.querySelector('#h-coins span'); if (c) c.textContent = G.state.coins.toLocaleString();
    const e = $('h-energy'); if (e) e.style.width = (G.state.energy / G.state.maxEnergy * 100) + '%';
  }
  updateClock() {
    if (!G.state) return;
    const t = G.state.time, w = effectiveWeather(G.state, G.state.map);
    const el = $('h-time'); if (!el) return;
    el.textContent = clockText(t.min);
    const ic = period(t.min) === 'night' && (w === 'sunny' || w === 'cloudy') ? 'moon' : (t.season === 3 && w === 'rain' ? 'snow' : WEATHER_ICON[w]);
    $('h-wicon').src = iconURL(ic);
    $('h-day').textContent = `${tr(SEASONS[t.season])} ${t.day}, ${tr('Year')} ${t.year}`;
  }
  updateTracker() {
    const el = $('h-track'); if (!el || !G.state) return;
    const q = trackedQuest();
    if (!q) { el.classList.add('hidden'); return; }
    const o = currentObjective(q.id);
    if (!o) { el.classList.add('hidden'); return; }
    const [a, b] = objectiveProgress(q.id, o, G.state.quests[q.id].step);
    el.classList.remove('hidden');
    const S = G.state;
    const fund = S.quests.m2b?.state === 'done' && !S.flags.fund_done && !S.flags.ending ? `<div class="fundline">${tr('Harbor Fund')}: ${S.fund.amount.toLocaleString()}/20,000 &middot; ${this.panels.fundDaysLeft()} ${tr('days')}</div>` : '';
    el.innerHTML = `<b>${tr(q.title)}</b>${tr(o.text)}${b > 1 ? ` (${a}/${b})` : ''}${fund}`;
  }
  showLocation(mapId) {
    const el = $('h-loc'); if (!el) return;
    el.textContent = MAP_INFO[mapId].name;
    el.classList.add('show');
    clearTimeout(this._locT); this._locT = setTimeout(() => el.classList.remove('show'), 2600);
  }
  prompt(text) {
    const p = $('prompt');
    if (!text || this.blocking()) { p.classList.add('hidden'); return; }
    const key = this.touch ? '' : '[E] ';
    if (p._t !== text) { p.innerHTML = key + text.split(' ').map((w, i, a) => i === 0 && a.length > 2 && text.startsWith('Talk to') ? '' : w).join(' ').trim().replace(/^to /, ''); p.innerHTML = key + trLabel(text); p._t = text; }
    p.className = 'frame-dark';
  }

  // ---------------- toasts & banners ----------------
  _deferred(fn) {
    if (this.panel || this.dlg || this.lock > 0) { (this.queue ||= []).push(fn); return true; }
    return false;
  }
  flushQueue() {
    const q = this.queue || []; this.queue = [];
    q.forEach((fn, i) => setTimeout(fn, i * 450));
  }
  toast(text, icon = 'star') {
    if (this._deferred(() => this.toast(text, icon))) return;
    const el = document.createElement('div');
    el.className = 'toast frame';
    el.innerHTML = `${iconHTML(icon)}<span>${tr(text)}</span>`;
    $('toasts').appendChild(el);
    while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }, 2600);
  }
  banner(kicker, title, sub = '') {
    if (this._deferred(() => this.banner(kicker, title, sub))) return;
    const b = $('banner');
    b.className = 'frame';
    b.innerHTML = `<div class="k">${tr(kicker).toUpperCase()}</div><div class="v">${tr(title)}</div>${sub ? `<div class="muted">${tr(sub)}</div>` : ''}`;
    clearTimeout(this._bT);
    this._bT = setTimeout(() => b.classList.add('hidden'), 3200);
  }
  fade(on) {
    $('fade').classList.toggle('on', on);
    return new Promise((r) => setTimeout(r, 470));
  }

  // ---------------- dialogue ----------------
  speakerInfo(s) {
    if (s === 'player') return { name: G.state.name, portrait: this.portraits.player };
    if (s === 'narrator') return { name: '', portrait: null };
    const n = NPCS[s];
    return { name: n ? n.name : s, portrait: this.portraits[s] };
  }
  condOk(c) {
    if (!c) return true;
    const neg = c.startsWith('!'); const k = neg ? c.slice(1) : c;
    const v = !!G.state.flags[k];
    return neg ? !v : v;
  }
  async dialog(nodes) {
    this.lock++;
    try {
      for (const n of nodes) {
        if (!this.condOk(n.cond)) continue;
        if (n.choices) {
          const ch = await this._choose(n.choices);
          if (ch.set) for (const [k, v] of Object.entries(ch.set)) G.state.flags[k] = v;
          if (ch.hearts) for (const [k, v] of Object.entries(ch.hearts)) { const st = G.state.npcs[k]; if (st) st.pts = Math.max(0, Math.min(100, st.pts + v)); }
          if (ch.then) await this.dialog(ch.then);
          if (ch.action) await ch.action();
        } else await this._say(n.s, n.t);
      }
    } finally {
      this.lock--;
      if (this.lock <= 0) { this.lock = 0; $('dialog').classList.add('hidden'); this.dlg = null; setTimeout(() => { if (!this.panel && !this.dlg) this.flushQueue(); }, 60); }
    }
  }
  _render(s, html) {
    const d = $('dialog');
    const info = this.speakerInfo(s);
    d.className = 'frame';
    d.innerHTML = `${info.portrait ? `<div class="portrait"><img src="${info.portrait}" alt=""></div>` : ''}
      <div class="body"><div class="name">${info.name}</div>${html}</div>`;
    return d;
  }
  _say(s, t) {
    return new Promise((resolve) => {
      const text = tr(t).replace(/\{name\}/g, G.state?.name || 'Traveller');
      const d = this._render(s, '<div class="text"></div><div class="next">&#9660;</div>');
      const tx = d.querySelector('.text');
      let i = 0, done = false;
      const step = () => {
        if (done || this.dlg !== st) return;
        i = Math.min(text.length, i + 2);
        tx.textContent = text.slice(0, i);
        if (i % 6 === 0 && s !== 'narrator') G.audio.sfx('talk', { vol: 0.35, rate: 0.9 + Math.random() * 0.2 });
        if (i < text.length) st.timer = setTimeout(step, 22); else done = true;
      };
      const st = { resolve, advance: () => { if (!done) { done = true; clearTimeout(st.timer); tx.textContent = text; } else { this.dlg = null; resolve(); } } };
      this.dlg = st;
      d.onclick = () => this._advance();
      step();
    });
  }
  _advance() { if (this.dlg?.advance) { G.audio.sfx('click', { vol: 0.5 }); this.dlg.advance(); } }
  _choose(choices) {
    return new Promise((resolve) => {
      const d = this._render('player', '<div class="choices"></div>');
      const box = d.querySelector('.choices');
      const st = { choices, sel: 0, resolve };
      choices.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'btn ghost'; b.textContent = tr(c.t).replace(/\{name\}/g, G.state.name);
        b.onclick = (e) => { e.stopPropagation(); st.sel = i; this._pickChoice(); };
        box.appendChild(b);
      });
      this.dlg = st;
      this._selChoice(0);
    });
  }
  _selChoice(dir) {
    const st = this.dlg; if (!st?.choices) return;
    st.sel = (st.sel + dir + st.choices.length) % st.choices.length;
    $('dialog').querySelectorAll('.choices .btn').forEach((b, i) => b.classList.toggle('blue', i === st.sel));
  }
  _pickChoice() {
    const st = this.dlg; if (!st?.choices) return;
    G.audio.sfx('click');
    this.dlg = null;
    st.resolve(st.choices[st.sel]);
  }

  // ---------------- panels ----------------
  openPanel({ title, icon = 'book', tabs, tab, render, narrow, onClose, toggleKeys, onKey, bare }) {
    this.closePanel(true);
    const root = $('panel-root');
    root.classList.add('open');
    const el = document.createElement('div');
    el.className = bare ? '' : 'panel frame' + (narrow ? ' narrow' : '');
    const p = { el, tab, toggleKeys, onKey, onClose };
    if (bare) { root.appendChild(el); p.body = el; }
    else {
      el.innerHTML = `<div class="panel-head">${iconHTML(icon)}<h2>${title}</h2><button class="x" title="Close">${iconHTML('close')}</button></div>
        ${tabs ? `<div class="tabs">${tabs.map(([id, label, ic]) => `<div class="tab" data-t="${id}">${ic ? iconHTML(ic) : ''}${label}</div>`).join('')}</div>` : ''}
        <div class="panel-body"></div>`;
      root.appendChild(el);
      el.querySelector('.x').onclick = () => this.closePanel();
      p.body = el.querySelector('.panel-body');
      if (tabs) el.querySelectorAll('.tab').forEach((t) => t.onclick = () => { G.audio.sfx('click'); p.setTab(t.dataset.t); });
    }
    p.setTab = (t) => {
      p.tab = t;
      el.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x.dataset.t === t));
      p.body.scrollTop = 0;
      p.rerender();
    };
    p.rerender = () => { if (p.cleanup) { p.cleanup(); p.cleanup = null; } render(p, p.body, p.tab); };
    root.onclick = (e) => { if (e.target === root && !bare) this.closePanel(); };
    this.panel = p;
    G.audio?.sfx('open');
    if (tabs) p.setTab(tab || tabs[0][0]); else p.rerender();
    return p;
  }
  closePanel(silent) {
    if (!this.panel) return;
    const p = this.panel;
    this.panel = null;
    if (p.cleanup) p.cleanup();
    p.el.remove();
    $('panel-root').classList.remove('open');
    if (!silent) G.audio?.sfx('close');
    if (p.onClose) p.onClose();
    bus.emit('panelclosed');
    Input.consume('menu');
    setTimeout(() => { if (!this.panel && !this.dlg) this.flushQueue(); }, 60);
  }
}

export function heartsHTML(npcId) {
  const h = hearts(npcId);
  let s = '';
  for (let i = 0; i < 10; i++) s += iconHTML(i < h ? 'heart' : 'heartempty');
  return s;
}
export { QUEST_BY_ID };
