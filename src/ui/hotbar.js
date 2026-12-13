// Hotbar: quick-select rods (shown in the player's hands) and carried snacks.
import { G, bus } from '../core/game.js';
import { RODS, FOODS } from '../data/items.js';
import { rodURL } from '../art/rodArt.js';
import { iconURL } from '../art/icons.js';
import { tr } from '../core/i18n.js';

const FOOD = Object.fromEntries([...FOODS.bakery, ...FOODS.inn].map((f) => [f.id, f]));
const SNACK_ICON = { bread: 'snack_bread', bun: 'snack_bun', pie: 'snack_pie', tea: 'snack_tea', stew: 'snack_stew', cocoa: 'snack_cocoa' };

export const Hotbar = {
  el: null,
  init() {
    this.el = document.getElementById('hotbar');
    for (const ev of ['rod', 'state', 'snacks', 'lang']) bus.on(ev, () => this.render());
  },
  slots() {
    const S = G.state; if (!S) return [];
    S.snacks ||= {};
    const rods = [...S.ownedRods].sort((a, b) => a - b).map((r) => ({ type: 'rod', id: r }));
    const snacks = Object.entries(S.snacks).filter(([, n]) => n > 0).map(([id, n]) => ({ type: 'snack', id, n }));
    return [...rods, ...snacks].slice(0, 9);
  },
  show(on) { this.el.classList.toggle('hidden', !on); if (on) this.render(); },
  render() {
    if (!this.el || !G.state) return;
    const S = G.state;
    this.el.innerHTML = this.slots().map((s, i) => {
      if (s.type === 'rod') return `<div class="hslot ${S.rod === s.id ? 'sel' : ''}" data-i="${i}" title="${tr(RODS[s.id].name)}"><span class="k">${i + 1}</span><img src="${rodURL(RODS[s.id])}" alt=""></div>`;
      const f = FOOD[s.id];
      return `<div class="hslot" data-i="${i}" title="${tr(f.name)} (+${f.energy})"><span class="k">${i + 1}</span><img src="${iconURL(SNACK_ICON[s.id] || 'star')}" alt=""><span class="n">${s.n}</span></div>`;
    }).join('');
    this.el.querySelectorAll('.hslot').forEach((d) => d.onclick = () => { if (!G.ui.blocking() && !G.world?.isFishing?.()) this.use(+d.dataset.i); });
  },
  use(i) {
    const s = this.slots()[i]; if (!s) return;
    const S = G.state;
    if (s.type === 'rod') {
      if (S.rod !== s.id) { S.rod = s.id; G.audio.sfx('click'); G.ui.toast(tr(RODS[s.id].name), 'rod'); bus.emit('rod'); }
      return;
    }
    const f = FOOD[s.id];
    if (S.energy >= S.maxEnergy) return G.ui.toast(tr('You are already full of energy!'), 'energy');
    S.snacks[s.id]--; S.energy = Math.min(S.maxEnergy, S.energy + f.energy);
    G.audio.sfx('sizzle', { vol: 0.3, rate: 1.6 });
    G.ui.toast(`${tr(f.name)}: +${f.energy} ${tr('energy')}`, 'energy');
    bus.emit('energy'); bus.emit('snacks');
  }
};
