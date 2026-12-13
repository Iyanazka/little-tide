// All menu, shop and management panels.
import { G, bus, addCoins, spend, removeFish, addFish, fishValue, gear, speciesCount, saveGame, INV_CAP, itemCount, hearts } from '../core/game.js';
import { iconHTML, iconURL } from '../art/icons.js';
import { fishURL, fishCanvas } from '../art/fishArt.js';
import { FISH, FISH_BY_ID, RARITY } from '../data/fish.js';
import { RODS, UPGRADES, UPGRADE_COST, UPGRADE_MIN_ROD, FURNITURE, AQUA_DECOR, HOME_LEVELS, AQUA_LEVELS, SPECIAL_ITEMS, ROUTES, FOODS, FUND } from '../data/items.js';
import { PLAYER_HAIR, PLAYER_SHIRT, PLAYER_SKIN, PLAYER_HAIRSTYLE } from '../art/characters.js';
import { QUESTS, QUEST_BY_ID, QUEST_TYPES, LETTERS } from '../data/quests.js';
import { NPCS } from '../data/npcs.js';
import { MAP_INFO, buildMap } from '../data/maps.js';
import { objectiveProgress, rewardText, isActive, isDone, offerFor, currentObjective } from '../systems/quests.js';
import { tileColor } from '../art/tiles.js';
import { OBJ } from '../art/objects.js';
import { biome, SEASONS } from '../art/palettes.js';
import { waterLabel } from '../systems/fishing.js';
import { heartsHTML } from './ui.js';
import { appearanceEditor } from './appearance.js';
import { rodURL } from '../art/rodArt.js';
import { LANGS, setLang, tr } from '../core/i18n.js';
const rodImg = (r, size = 2.4) => `<img class="px" src="${rodURL(r)}" style="width:${size}em;height:${size}em" alt="">`;

const ui = () => G.ui;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rarTag = (r) => `<span class="tag" style="background:${RARITY[r].color}">${RARITY[r].label}</span>`;
const coin = (n) => `<span class="price">${iconHTML('coin')}${n.toLocaleString()}</span>`;
const TIMES = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' };
const MAPN = (m) => MAP_INFO[m]?.name || m;

function fishDetail(item, f, extra = '') {
  const rec = G.state.collection[f.id];
  return `<div class="detail">
    <img class="big" src="${fishURL(f)}" alt="">
    <h3>${f.name} ${rarTag(f.rarity)}</h3>
    ${item ? `<div class="muted">Size ${item.size} cm &middot; Value ${coin(fishValue(item))}</div>` : ''}
    <p>${f.desc}</p>
    <dl class="kv">
      <dt>Habitat</dt><dd>${f.maps.map(MAPN).join(', ')} (${f.waters.map(waterLabel).join(', ')})</dd>
      <dt>Season</dt><dd>${f.seasons ? f.seasons.map((s) => SEASONS[s]).join(', ') : 'Any'}</dd>
      <dt>Weather</dt><dd>${f.weather ? f.weather.map((w) => w[0].toUpperCase() + w.slice(1)).join(', ') : 'Any'}</dd>
      <dt>Time</dt><dd>${f.times ? f.times.map((t) => TIMES[t]).join(', ') : 'Any'}</dd>
      <dt>Base price</dt><dd>${coin(f.price)}</dd>
      <dt>Difficulty</dt><dd><div class="progress"><i style="width:${f.difficulty}%"></i></div></dd>
      ${f.minRod ? `<dt>Requires</dt><dd>${RODS[f.minRod].name}</dd>` : ''}
      <dt>Caught</dt><dd>${rec ? rec.n : 0}</dd><dt>Record</dt><dd>${rec ? rec.max + ' cm' : '-'}</dd>
    </dl>${extra}</div>`;
}

function fishCell(item, sel) {
  const f = FISH_BY_ID[item.id];
  return `<div class="cell ${sel ? 'sel' : ''}" data-uid="${item.uid}"><img class="f" src="${fishURL(f)}"><span>${f.name}</span><span class="muted">${fishValue(item)}g</span><i class="rar" style="background:${RARITY[f.rarity].color}"></i></div>`;
}

export { drawMiniMap };
function fare(id) { const S = G.state; let c = ROUTES[id].cost; if (S.flags.fund_boats) c = Math.round(c / 2); if (S.flags.deadline_passed && !S.flags.fund_done && !S.flags.ending) c *= 2; return c; }
export function fundDaysLeft() { const t = G.state.time; if (t.year > 1) return 0; return (3 - t.season) * 7 + (7 - t.day) + 1; }
export const Panels = {
  // ====================== MAIN MENU ======================
  openMenu(tab = 'bag') {
    ui().openPanel({
      title: 'Journal & Satchel', icon: 'bag', tab,
      tabs: [['bag', 'Bag', 'bag'], ['book', 'Fish Book', 'book'], ['journal', 'Quests', 'journal'], ['gear', 'Gear', 'rod'], ['map', 'Map', 'map'], ['friends', 'Friends', 'heart'], ['settings', 'Settings', 'gear']],
      toggleKeys: { inventory: 'bag', book: 'book', journal: 'journal', map: 'map', gear: 'gear' },
      render: (p, body, t) => this['tab_' + t](p, body)
    });
  },

  tab_bag(p, body) {
    const S = G.state;
    p.sel = p.sel ?? (S.inventory[0]?.uid ?? null);
    const sel = S.inventory.find((i) => i.uid === p.sel);
    const items = Object.entries(S.items).filter(([, n]) => n > 0);
    body.innerHTML = `<div class="split"><div>
      <div class="section-title">Fish (${S.inventory.length}/${INV_CAP})</div>
      ${S.inventory.length ? `<div class="grid">${S.inventory.map((i) => fishCell(i, i.uid === p.sel)).join('')}</div>` : '<p class="muted">No fish yet. Face the water and hold Space (or the Fish button) to cast!</p>'}
      <div class="section-title">Special Items</div>
      ${items.length ? items.map(([id, n]) => { const it = SPECIAL_ITEMS[id] || { name: id, icon: 'star', desc: '' }; return `<div class="row">${iconHTML(it.icon)}<div class="grow"><b>${it.name}</b>${n > 1 ? ` x${n}` : ''}<div class="sub">${it.desc}</div></div>${LETTERS[id] ? `<button class="btn sm" data-read="${id}">Read</button>` : ''}</div>`; }).join('') : '<p class="muted">Nothing yet.</p>'}
      </div><div>${sel ? fishDetail(sel, FISH_BY_ID[sel.id], `<div style="margin-top:.6em;display:flex;gap:.4em;flex-wrap:wrap"><button class="btn ghost sm" data-release="${sel.uid}">Release</button></div><p class="hint">Sell fish at Mira's Fish Market or the shipping bin by your cottage.</p>`) : '<div class="detail muted">Select a fish to see details.</div>'}</div></div>`;
    body.querySelectorAll('.cell').forEach((c) => c.onclick = () => { p.sel = +c.dataset.uid; G.audio.sfx('click'); p.rerender(); });
    body.querySelectorAll('[data-read]').forEach((b) => b.onclick = () => this.openLetter(b.dataset.read, () => this.openMenu('bag')));
    body.querySelectorAll('[data-release]').forEach((b) => b.onclick = () => { removeFish(+b.dataset.release); G.audio.sfx('splash'); p.sel = null; p.rerender(); });
  },

  tab_book(p, body) {
    const filt = p.filt || 'all';
    const list = FISH.filter((f) => filt === 'all' || f.maps.includes(filt));
    const S = G.state;
    p.fsel = p.fsel || null;
    const sel = p.fsel && FISH_BY_ID[p.fsel];
    const found = speciesCount();
    body.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.4em">
      <div><b>Collection: ${found} / ${FISH.length}</b><div class="progress" style="width:12em"><i style="width:${found / FISH.length * 100}%"></i></div></div>
      <div style="display:flex;gap:.3em;flex-wrap:wrap">${['all', 'tidehaven', 'woods', 'lake', 'coast', 'highlands'].map((m) => `<button class="btn sm ${filt === m ? 'blue' : 'ghost'}" data-f="${m}">${m === 'all' ? 'All' : MAPN(m).split(' ')[0]}</button>`).join('')}</div></div>
      <div class="split" style="margin-top:.6em"><div class="grid">${list.map((f) => {
        const c = S.collection[f.id];
        return `<div class="cell ${p.fsel === f.id ? 'sel' : ''}" data-id="${f.id}"><img class="f" src="${fishURL(f, !c)}"><span>${c ? f.name : '???'}</span><i class="rar" style="background:${c ? RARITY[f.rarity].color : '#8a8398'}"></i></div>`;
      }).join('')}</div>
      <div>${sel ? (S.collection[sel.id] ? fishDetail(null, sel) : `<div class="detail"><img class="big" src="${fishURL(sel, true)}"><h3>??? ${rarTag(sel.rarity)}</h3><p class="muted">Not yet discovered.</p><dl class="kv"><dt>Habitat</dt><dd>${sel.maps.map(MAPN).join(', ')} (${sel.waters.map(waterLabel).join(', ')})</dd><dt>Hint</dt><dd>${sel.times ? 'Active: ' + sel.times.map((t) => TIMES[t]).join(', ') : 'Active any time'}${sel.weather ? '. Weather: ' + sel.weather.join(', ') : ''}${sel.seasons ? '. ' + sel.seasons.map((s) => SEASONS[s]).join('/') : ''}</dd></dl></div>`) : '<div class="detail muted">Select a fish. Undiscovered fish show as silhouettes with habitat hints.</div>'}</div></div>`;
    body.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { p.filt = b.dataset.f; p.rerender(); });
    body.querySelectorAll('.cell').forEach((c) => c.onclick = () => { p.fsel = c.dataset.id; G.audio.sfx('click'); p.rerender(); });
  },

  tab_journal(p, body) {
    const mode = p.jmode || 'active';
    const S = G.state;
    let list;
    if (mode === 'letters') list = [];
    else list = QUESTS.filter((q) => (mode === 'active' ? isActive(q.id) : isDone(q.id)));
    if (!p.qsel || !list.find((q) => q.id === p.qsel)) p.qsel = list[0]?.id;
    const q = QUEST_BY_ID[p.qsel];
    const letters = ['letter_1', 'letter_2', 'letter_3', 'letter_4', 'letter_5', 'bottle_msg'].filter((l) => itemCount(l));
    body.innerHTML = `<div style="display:flex;gap:.3em;margin-bottom:.6em">${[['active', 'Active'], ['done', 'Completed'], ['letters', 'Letters']].map(([m, l]) => `<button class="btn sm ${mode === m ? 'blue' : 'ghost'}" data-m="${m}">${l}</button>`).join('')}</div>
      ${mode === 'letters' ? (letters.length ? letters.map((l) => `<div class="row">${iconHTML('letter')}<div class="grow"><b>${LETTERS[l].title}</b><div class="sub">${SPECIAL_ITEMS[l].name}</div></div><button class="btn sm" data-read="${l}">Read</button></div>`).join('') : '<p class="muted">No letters found yet. Grandma Wren hid them in places she loved.</p>') :
      `<div class="split"><div>${list.length ? list.map((x) => `<div class="row" data-q="${x.id}" style="cursor:pointer;${x.id === p.qsel ? 'background:#fff0d0' : ''}">${iconHTML(x.type === 'main' ? 'star' : x.type === 'hidden' ? 'exclaim' : 'quest')}<div class="grow"><b>${x.title}</b><div class="sub">${QUEST_TYPES[x.type]}${x.giver ? ' &middot; ' + NPCS[x.giver].name : ''}</div></div></div>`).join('') : '<p class="muted">Nothing here yet.</p>'}</div>
      <div>${q ? `<div class="detail"><h3>${q.title}</h3><div class="muted">${QUEST_TYPES[q.type]}${q.giver ? ' &middot; from ' + NPCS[q.giver].name : ''}</div><p>${q.desc}</p>
        <div class="section-title">Objectives</div>
        ${q.objectives.map((o, i) => { const [a, b] = objectiveProgress(q.id, o, i); const done = a >= b; const st = S.quests[q.id]; if (st.state === 'active' && i > st.step) return `<div class="obj muted">${iconHTML('lock')} ???</div>`; return `<div class="obj ${done ? 'done' : ''}">${iconHTML(done ? 'check' : 'pin')}<span>${tr(o.text)}${b > 1 ? ` (${a}/${b})` : ''}</span></div>`; }).join('')}
        <div class="section-title">Rewards</div><div class="muted">${rewardText(q.rewards) || '-'}</div></div>` : ''}</div></div>`}`;
    body.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { p.jmode = b.dataset.m; p.rerender(); });
    body.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { p.qsel = b.dataset.q; G.audio.sfx('click'); p.rerender(); });
    body.querySelectorAll('[data-read]').forEach((b) => b.onclick = () => this.openLetter(b.dataset.read, () => { this.openMenu('journal'); G.ui.panel.jmode = 'letters'; G.ui.panel.rerender(); }));
  },

  tab_gear(p, body) {
    const S = G.state, g = gear();
    const bar = (v, max) => `<div class="progress"><i style="width:${Math.min(100, v / max * 100)}%"></i></div>`;
    body.innerHTML = `<div class="split"><div>
      <div class="detail"><div style="display:flex;gap:.6em;align-items:center">${rodImg(g.rod, 4)}<h3>${g.rod.name}</h3></div><p class="muted">${g.rod.desc}</p>
      <dl class="kv"><dt>Catch zone</dt><dd>${bar(g.zone, 0.55)}</dd><dt>Line strength</dt><dd>${bar(g.resist, 0.7)}</dd><dt>Rare luck</dt><dd>${bar(g.luck, 0.35)}</dd><dt>Cast distance</dt><dd>${g.dist} tiles</dd><dt>Bite speed</dt><dd>${bar(g.speed, 0.6)}</dd></dl></div>
      <div class="section-title">Owned Rods</div>
      ${S.ownedRods.map((r) => `<div class="row">${rodImg(RODS[r])}<div class="grow"><b>${RODS[r].name}</b></div>${S.rod === r ? '<span class="tag" style="background:#5aa04a">Equipped</span>' : `<button class="btn sm" data-eq="${r}">Equip</button>`}</div>`).join('')}
      </div><div><div class="section-title">Upgrades</div>
      ${UPGRADES.map((u) => `<div class="row">${iconHTML(u.icon)}<div class="grow"><b>${u.name}</b> <span class="muted">Lv ${S.upgrades[u.id]}/3</span><div class="sub">${u.desc}</div></div></div>`).join('')}
      <p class="hint">Buy rods and upgrades at Hollis's Tackle Shop in Tidehaven.</p>
      ${itemCount('moss_charm') ? `<div class="row">${iconHTML('luck')}<div class="grow"><b>Moss Charm</b><div class="sub">+3% rare chance</div></div></div>` : ''}
      </div></div>`;
    body.querySelectorAll('[data-eq]').forEach((b) => b.onclick = () => { S.rod = +b.dataset.eq; G.audio.sfx('click'); bus.emit('rod'); p.rerender(); });
  },

  tab_friends(p, body) {
    const S = G.state;
    const met = Object.keys(NPCS).filter((id) => S.npcs[id].talked > 0 || S.npcs[id].pts > 0);
    body.innerHTML = met.length ? met.map((id) => {
      const n = NPCS[id];
      return `<div class="row"><img src="${ui().portraits[id]}" class="px" style="width:3em;border:3px solid #4e3024;background:#fff0d0"><div class="grow"><b>${n.name}</b> <span class="muted">${n.role}</span><div class="sub">${n.personality}</div><div>${heartsHTML(id)}</div><div class="sub"><i>${n.background}</i></div></div></div>`;
    }).join('') : '<p class="muted">You have not met anyone yet. Say hello around the village!</p>';
  },

  tab_map(p, body) {
    const S = G.state;
    body.innerHTML = `<div class="split"><div><div class="section-title">The Isles</div><div class="mapwrap"><canvas id="worldmap" width="240" height="160"></canvas></div><p class="hint">Travel between islands by boat from any dock.</p></div>
      <div><div class="section-title">${MAPN(S.map)}${G.world?.curArea ? ' &middot; ' + G.world.curArea : ''}</div><div class="mapwrap" id="mmwrap"><canvas id="minimap"></canvas></div>
      <p class="hint"><b style="color:#d9453a">Red</b>: you are here. <b>White</b>: boat. <b style="color:#b8860b">Gold</b>: someone has something to say.</p></div></div>`;
    drawWorldMap(body.querySelector('#worldmap'));
    drawMiniMap(body.querySelector('#minimap'));
    const m = buildMap(S.map, S.time.season, S.home.level), wrap = body.querySelector('#mmwrap');
    for (const l of m.labels || []) {
      const el = document.createElement('div');
      el.className = 'maplabel'; el.textContent = l.name;
      el.style.left = ((l.x + 0.5) / m.w * 100) + '%'; el.style.top = ((l.y + 0.5) / m.h * 100) + '%';
      wrap.appendChild(el);
    }
    const pt = G.world?.playerTile?.();
    if (pt) { const el = document.createElement('div'); el.className = 'maplabel you'; el.textContent = 'You'; el.style.left = ((pt[0] + 0.5) / m.w * 100) + '%'; el.style.top = ((pt[1] + 0.5) / m.h * 100) + '%'; wrap.appendChild(el); }
  },

  tab_settings(p, body) {
    const st = G.settings;
    body.innerHTML = `<div class="split"><div>
      <div class="section-title">Audio</div>
      ${[['music', 'Music', 'music'], ['sfx', 'Sound Effects', 'bubble'], ['ambience', 'Ambience', 'fog']].map(([k, l, ic]) => `<div class="slider">${iconHTML(k === 'music' ? 'music' : k === 'sfx' ? 'star' : 'cloud')}<span style="width:7em">${l}</span><input type="range" min="0" max="1" step="0.05" value="${st[k]}" data-k="${k}"></div>`).join('')}
      <div class="section-title">Language</div>
      <div class="row"><div class="grow">Language / Bahasa</div>${LANGS.map(([k, n]) => `<button class="btn sm ${(st.lang || 'en') === k ? 'blue' : 'ghost'}" data-lang="${k}">${n}</button>`).join('')}</div>
      <div class="section-title">Controls</div>
      <div class="row"><div class="grow">Touch controls</div>${['auto', 'on', 'off'].map((v) => `<button class="btn sm ${st.touch === v ? 'blue' : 'ghost'}" data-touch="${v}">${v}</button>`).join('')}</div>
      <div class="row"><div class="grow">Screen shake</div><button class="btn sm ${st.shake ? 'blue' : 'ghost'}" data-shake>${st.shake ? 'On' : 'Off'}</button></div>
      <div class="row"><div class="grow">Fullscreen</div><button class="btn sm ghost" data-fs>Toggle</button></div>
      </div><div>
      <div class="section-title">Game</div>
      <div class="row"><div class="grow">Save your progress<div class="sub">The game also autosaves when you sleep, travel or change areas.</div></div><button class="btn green sm" data-save>${iconHTML('save')} Save</button></div>
      <div class="row"><div class="grow">Return to title</div><button class="btn sm ghost" data-quit>Quit</button></div>
      <div class="section-title">Keyboard</div>
      <div class="muted" style="line-height:1.6">WASD / Arrows: move &middot; Shift: run<br>E: interact &middot; Space: fish / reel<br>I: bag &middot; B: fish book &middot; J: journal<br>M: map &middot; G: gear &middot; Esc: menu</div>
      <p class="hint">Little Tide v1.0. All art and audio are generated in code.</p>
      </div></div>`;
    body.querySelectorAll('input[type=range]').forEach((r) => r.oninput = () => { st[r.dataset.k] = +r.value; G.audio.applyVolumes(); });
    body.querySelectorAll('input[type=range]').forEach((r) => r.onchange = () => { G.audio.sfx('click'); saveGame(); });
    body.querySelectorAll('[data-touch]').forEach((b) => b.onclick = () => { st.touch = b.dataset.touch; ui().applyTouch(); saveGame(); p.rerender(); });
    body.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => { setLang(b.dataset.lang); saveGame(); if (G.state && G.ui.hud && !G.ui.hud.classList.contains('hidden')) G.ui.buildHUD(); G.ui.hotbar?.render(); p.rerender(); });
    body.querySelector('[data-shake]').onclick = () => { st.shake = !st.shake; p.rerender(); };
    body.querySelector('[data-fs]').onclick = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
    body.querySelector('[data-save]').onclick = async () => { await saveGame(); ui().toast('Game saved', 'save'); };
    body.querySelector('[data-quit]').onclick = async () => { await saveGame(); ui().closePanel(); G.world?.quitToTitle(); };
  },

  // ====================== SHOPS ======================
  openFishShop() {
    ui().openPanel({
      title: "Mira's Fish Market", icon: 'sell', narrow: true,
      render: (p, body) => {
        const inv = G.state.inventory;
        const total = inv.reduce((a, i) => a + fishValue(i), 0);
        body.innerHTML = `<div class="row"><img src="${ui().portraits.mira}" class="px" style="width:3em;border:3px solid #4e3024"><div class="grow"><b>Mira</b><div class="sub">"Bigger fish, better coin. Rare ones make me very happy."</div></div></div>
          ${inv.length ? `<div class="row"><div class="grow"><b>${inv.length} fish</b> <span class="muted">worth</span> ${coin(total)}</div><button class="btn green" data-all>Sell All</button></div>` : ''}
          ${inv.map((i) => { const f = FISH_BY_ID[i.id]; return `<div class="row"><img class="f" src="${fishURL(f)}"><div class="grow"><b>${f.name}</b> ${rarTag(f.rarity)}<div class="sub">${i.size} cm</div></div>${coin(fishValue(i))}<button class="btn sm" data-sell="${i.uid}">Sell</button></div>`; }).join('') || '<p class="muted">You have no fish to sell. Come back with a full bucket!</p>'}`;
        body.querySelectorAll('[data-sell]').forEach((b) => b.onclick = () => { this.sell([+b.dataset.sell]); p.rerender(); });
        const all = body.querySelector('[data-all]');
        if (all) all.onclick = () => { this.sell(inv.map((i) => i.uid)); p.rerender(); };
      }
    });
  },
  sell(uids) {
    let total = 0, n = 0;
    for (const uid of uids) { const it = removeFish(uid); if (it) { total += fishValue(it); n++; } }
    if (!n) return;
    addCoins(total);
    G.state.stats.sold += n;
    ui().toast(`Sold ${n} fish for ${total} coins`, 'coin');
    bus.emit('sold', n);
  },

  openTackle() {
    ui().openPanel({
      title: "Hollis's Tackle Shop", icon: 'rod', tabs: [['rods', 'Rods', 'rod'], ['up', 'Upgrades', 'star']],
      render: (p, body, t) => {
        const S = G.state, sc = speciesCount();
        if (t === 'rods') {
          body.innerHTML = RODS.map((r) => {
            const owned = S.ownedRods.includes(r.id);
            let lock = '';
            if (r.req) {
              if (r.req.species && sc < r.req.species) lock = `Discover ${r.req.species} species (${sc}/${r.req.species})`;
              else if (r.req.map && !S.unlocked.includes(r.req.map)) lock = `Unlock ${MAPN(r.req.map)} first`;
              else if (r.req.flag && !S.flags[r.req.flag]) lock = 'Meet the Keeper of the Mist';
            }
            const btn = owned ? (S.rod === r.id ? '<span class="tag" style="background:#5aa04a">Equipped</span>' : `<button class="btn sm" data-eq="${r.id}">Equip</button>`)
              : lock ? `<span class="muted">${iconHTML('lock')} ${lock}</span>` : `<button class="btn sm" data-buy="${r.id}" ${S.coins < r.price ? 'disabled' : ''}>Buy</button>`;
            return `<div class="row">${rodImg(r, 3)}<div class="grow"><b>${r.name}</b> ${r.price ? coin(r.price) : ''}<div class="sub">${r.desc} Zone +${Math.round(r.zone * 100)}%, Strength +${Math.round(r.resist * 100)}%, Luck +${Math.round(r.luck * 100)}%, Range ${r.dist}</div></div>${btn}</div>`;
          }).join('') + '<p class="hint">Better rods widen the catch zone, resist escapes and attract rarer fish. Some legends only bite for strong rods.</p>';
          body.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => {
            const r = RODS[+b.dataset.buy];
            if (spend(r.price)) { S.ownedRods.push(r.id); S.rod = r.id; ui().toast(`Bought ${r.name}!`, 'rod'); bus.emit('rod'); p.rerender(); }
          });
          body.querySelectorAll('[data-eq]').forEach((b) => b.onclick = () => { S.rod = +b.dataset.eq; bus.emit('rod'); p.rerender(); });
        } else {
          const best = Math.max(...S.ownedRods);
          body.innerHTML = UPGRADES.map((u) => {
            const lv = S.upgrades[u.id];
            const pips = [0, 1, 2].map((i) => `<b style="display:inline-block;width:.8em;height:.8em;margin-right:2px;border:2px solid #4e3024;background:${i < lv ? '#f0c040' : '#d8bc8a'}"></b>`).join('');
            let act;
            if (lv >= 3) act = '<span class="tag" style="background:#5aa04a">Max</span>';
            else if (best < UPGRADE_MIN_ROD[lv]) act = `<span class="muted">${iconHTML('lock')} Needs ${RODS[UPGRADE_MIN_ROD[lv]].name}</span>`;
            else act = `${coin(UPGRADE_COST[lv])} <button class="btn sm" data-up="${u.id}" ${S.coins < UPGRADE_COST[lv] ? 'disabled' : ''}>Upgrade</button>`;
            return `<div class="row">${iconHTML(u.icon)}<div class="grow"><b>${u.name}</b> ${pips}<div class="sub">${u.desc}</div></div>${act}</div>`;
          }).join('');
          body.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => {
            const id = b.dataset.up, lv = S.upgrades[id];
            if (spend(UPGRADE_COST[lv])) { S.upgrades[id]++; ui().toast('Upgrade installed!', 'star'); bus.emit('state'); p.rerender(); }
          });
        }
      }
    });
  },

  openDecor() {
    ui().openPanel({
      title: "Juniper's Workshop", icon: 'decor', tabs: [['furn', 'Furniture', 'decor'], ['aqua', 'Aquarium', 'aquarium'], ['home', 'Renovations', 'home']],
      render: (p, body, t) => {
        const S = G.state;
        if (t === 'furn') {
          body.innerHTML = FURNITURE.filter((f) => !f.special).map((f) => {
            const n = S.home.owned.filter((x) => x === f.id).length;
            return `<div class="row"><span style="width:1.4em;height:1.4em;background:${f.color};border:3px solid #4e3024;display:inline-block"></span><div class="grow"><b>${f.name}</b>${n ? ` <span class="muted">(own ${n})</span>` : ''}<div class="sub">${f.desc} ${f.kind === 'wall' ? '(wall)' : ''}</div></div>${coin(f.price)}<button class="btn sm" data-b="${f.id}" ${S.coins < f.price ? 'disabled' : ''}>Buy</button></div>`;
          }).join('') + '<p class="hint">Place furniture by interacting with the glowing slots in your cottage.</p>';
          body.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { const f = FURNITURE.find((x) => x.id === b.dataset.b); if (spend(f.price)) { S.home.owned.push(f.id); ui().toast(`Bought ${f.name}`, 'decor'); p.rerender(); } });
        } else if (t === 'aqua') {
          body.innerHTML = AQUA_DECOR.filter((d) => !d.special).map((d) => {
            const own = S.aquarium.ownedDecor.includes(d.id);
            return `<div class="row"><span style="width:1.4em;height:1.4em;background:${d.color};border:3px solid #4e3024;display:inline-block"></span><div class="grow"><b>${d.name}</b></div>${own ? '<span class="tag" style="background:#5aa04a">Owned</span>' : `${coin(d.price)}<button class="btn sm" data-b="${d.id}" ${S.coins < d.price ? 'disabled' : ''}>Buy</button>`}</div>`;
          }).join('');
          body.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { const d = AQUA_DECOR.find((x) => x.id === b.dataset.b); if (spend(d.price)) { S.aquarium.ownedDecor.push(d.id); ui().toast(`Bought ${d.name}`, 'aquarium'); p.rerender(); } });
        } else {
          const hl = S.home.level, nh = HOME_LEVELS[hl + 1];
          const al = S.aquarium.level, na = AQUA_LEVELS[al + 1];
          body.innerHTML = `<div class="row">${iconHTML('home')}<div class="grow"><b>Cottage: ${HOME_LEVELS[hl].name}</b><div class="sub">${HOME_LEVELS[hl].slots} furniture slots</div></div></div>
            ${nh ? `<div class="row">${iconHTML('home')}<div class="grow"><b>Upgrade to ${nh.name}</b><div class="sub">Bigger room with ${nh.slots} furniture slots.</div></div>${coin(nh.price)}<button class="btn sm" data-h ${S.coins < nh.price ? 'disabled' : ''}>Build</button></div>` : '<p class="muted">Your cottage is fully upgraded.</p>'}
            <div class="row">${iconHTML('aquarium')}<div class="grow"><b>Aquarium: ${AQUA_LEVELS[al].cap} fish, ${AQUA_LEVELS[al].decor} decor</b></div></div>
            ${na ? `<div class="row">${iconHTML('aquarium')}<div class="grow"><b>Bigger Tank</b><div class="sub">Holds ${na.cap} fish and ${na.decor} decorations.</div></div>${coin(na.price)}<button class="btn sm" data-a ${S.coins < na.price ? 'disabled' : ''}>Build</button></div>` : '<p class="muted">Your aquarium is the biggest on the coast.</p>'}`;
          const h = body.querySelector('[data-h]'); if (h) h.onclick = () => { if (spend(nh.price)) { S.home.level++; ui().toast('Cottage upgraded! Visit home to see it.', 'home'); p.rerender(); } };
          const a = body.querySelector('[data-a]'); if (a) a.onclick = () => { if (spend(na.price)) { S.aquarium.level++; ui().toast('Aquarium upgraded!', 'aquarium'); p.rerender(); } };
        }
      }
    });
  },

  openBoat() {
    ui().openPanel({
      title: 'Harbor Boats', icon: 'boat', narrow: true,
      render: (p, body) => {
        const S = G.state;
        body.innerHTML = `<p class="muted">"Where to, sailor?" ${S.map === 'tidehaven' ? '- Capt. Brask' : ''}</p>` + Object.entries(ROUTES).filter(([id]) => id !== S.map).map(([id, r]) => {
          const un = S.unlocked.includes(id);
          const free = S.freeTrips[id];
          const cost = free ? 0 : fare(id);
          return `<div class="row">${iconHTML(un ? 'boat' : 'lock')}<div class="grow"><b>${r.name}</b><div class="sub">${un ? r.desc : 'Not yet charted. Continue the story to unlock.'}</div></div>${un ? `${free ? '<span class="tag" style="background:#5aa04a">Free</span>' : coin(cost)}<button class="btn sm blue" data-go="${id}" ${S.coins < cost ? 'disabled' : ''}>Sail</button>` : ''}</div>`;
        }).join('');
        body.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => {
          const id = b.dataset.go, cost = S.freeTrips[id] ? 0 : fare(id);
          if (cost && !spend(cost)) return;
          delete S.freeTrips[id];
          ui().closePanel();
          G.world.travel(id);
        });
      }
    });
  },

  // ====================== HOME ======================
  openStorage() {
    ui().openPanel({
      title: 'Storage Chest', icon: 'chest',
      render: (p, body) => {
        const S = G.state;
        const list = (arr, act, label) => arr.map((i) => { const f = FISH_BY_ID[i.id]; return `<div class="row"><img class="f" src="${fishURL(f)}"><div class="grow"><b>${f.name}</b><div class="sub">${i.size} cm</div></div><button class="btn sm" data-${act}="${i.uid}">${label}</button></div>`; }).join('') || '<p class="muted">Empty.</p>';
        body.innerHTML = `<div class="split"><div><div class="section-title">Bag (${S.inventory.length}/${INV_CAP})</div>${list(S.inventory, 'put', 'Store')}</div><div><div class="section-title">Chest (${S.storage.length})</div>${list(S.storage, 'take', 'Take')}</div></div>`;
        body.querySelectorAll('[data-put]').forEach((b) => b.onclick = () => { const f = removeFish(+b.dataset.put); if (f) S.storage.push(f); p.rerender(); });
        body.querySelectorAll('[data-take]').forEach((b) => b.onclick = () => {
          if (S.inventory.length >= INV_CAP) return ui().toast('Your bag is full', 'bag');
          const i = S.storage.findIndex((x) => x.uid === +b.dataset.take); const [f] = S.storage.splice(i, 1); S.inventory.push(f); bus.emit('state'); p.rerender();
        });
      }
    });
  },
  openBin() {
    ui().openPanel({
      title: 'Shipping Bin', icon: 'chest', narrow: true,
      render: (p, body) => {
        const S = G.state;
        const val = S.shipping.reduce((a, i) => a + fishValue(i), 0);
        body.innerHTML = `<p class="muted">Fish placed here are collected overnight. You'll be paid the next morning.</p>
          <div class="row"><div class="grow"><b>In the bin:</b> ${S.shipping.length} fish, ${coin(val)}</div>${S.inventory.length ? '<button class="btn green sm" data-all>Ship All</button>' : ''}</div>
          ${S.inventory.map((i) => { const f = FISH_BY_ID[i.id]; return `<div class="row"><img class="f" src="${fishURL(f)}"><div class="grow"><b>${f.name}</b><div class="sub">${i.size} cm</div></div>${coin(fishValue(i))}<button class="btn sm" data-s="${i.uid}">Ship</button></div>`; }).join('')}`;
        body.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { const f = removeFish(+b.dataset.s); if (f) S.shipping.push(f); G.audio.sfx('plop'); p.rerender(); });
        const a = body.querySelector('[data-all]'); if (a) a.onclick = () => { S.shipping.push(...S.inventory); S.inventory = []; bus.emit('state'); G.audio.sfx('plop'); p.rerender(); };
      }
    });
  },
  openAquarium() {
    ui().openPanel({
      title: 'Aquarium', icon: 'aquarium',
      render: (p, body) => {
        const S = G.state, A = S.aquarium, L = AQUA_LEVELS[A.level];
        body.innerHTML = `<canvas class="tank" width="320" height="150"></canvas>
          <div class="split" style="margin-top:.6em"><div>
          <div class="section-title">In the tank (${A.fish.length}/${L.cap})</div>
          ${A.fish.map((i, k) => { const f = FISH_BY_ID[i.id]; return `<div class="row"><img class="f" src="${fishURL(f)}"><div class="grow"><b>${f.name}</b><div class="sub">${i.size} cm</div></div><button class="btn sm ghost" data-rm="${k}">Take out</button></div>`; }).join('') || '<p class="muted">The tank is empty.</p>'}
          <div class="section-title">Decorations (${A.decor.length}/${L.decor})</div>
          ${A.ownedDecor.map((d) => { const o = AQUA_DECOR.find((x) => x.id === d); const on = A.decor.includes(d); return `<div class="row"><span style="width:1.2em;height:1.2em;background:${o.color};border:3px solid #4e3024;display:inline-block"></span><div class="grow">${o.name}</div><button class="btn sm ${on ? 'ghost' : ''}" data-dec="${d}">${on ? 'Remove' : 'Place'}</button></div>`; }).join('') || '<p class="muted">Buy aquarium decor at Juniper\'s Workshop.</p>'}
          </div><div><div class="section-title">From your bag</div>
          ${S.inventory.map((i) => { const f = FISH_BY_ID[i.id]; return `<div class="row"><img class="f" src="${fishURL(f)}"><div class="grow"><b>${f.name}</b></div><button class="btn sm" data-add="${i.uid}" ${A.fish.length >= L.cap ? 'disabled' : ''}>Add</button></div>`; }).join('') || '<p class="muted">No fish in your bag.</p>'}
          </div></div>`;
        body.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => { const f = removeFish(+b.dataset.add); if (f) { A.fish.push(f); G.audio.sfx('splash'); bus.emit('aquarium'); } p.rerender(); });
        body.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => {
          if (S.inventory.length >= INV_CAP) return ui().toast('Your bag is full', 'bag');
          const [f] = A.fish.splice(+b.dataset.rm, 1); S.inventory.push(f); bus.emit('state'); bus.emit('aquarium'); p.rerender();
        });
        body.querySelectorAll('[data-dec]').forEach((b) => b.onclick = () => {
          const d = b.dataset.dec, i = A.decor.indexOf(d);
          if (i >= 0) A.decor.splice(i, 1); else if (A.decor.length < L.decor) A.decor.push(d); else ui().toast('No room for more decor', 'aquarium');
          p.rerender();
        });
        p.cleanup = animateTank(body.querySelector('canvas'), A);
      }
    });
  },
  openSlot(i, slot, onChange) {
    ui().openPanel({
      title: 'Decorate', icon: 'decor', narrow: true,
      render: (p, body) => {
        const S = G.state, cur = S.home.slots[i];
        const placed = Object.values(S.home.slots).filter(Boolean);
        const avail = [...new Set(S.home.owned)].filter((id) => {
          const f = FURNITURE.find((x) => x.id === id);
          const ownedN = S.home.owned.filter((x) => x === id).length, placedN = placed.filter((x) => x === id).length;
          return f && ownedN > placedN && (slot.wall ? f.kind === 'wall' : f.kind !== 'wall');
        });
        body.innerHTML = `<p class="muted">${slot.wall ? 'A spot on the wall.' : 'An empty spot on the floor.'}</p>
          ${cur ? `<div class="row"><b class="grow">Here: ${FURNITURE.find((x) => x.id === cur).name}</b><button class="btn sm ghost" data-rm>Remove</button></div>` : ''}
          ${avail.map((id) => { const f = FURNITURE.find((x) => x.id === id); return `<div class="row"><span style="width:1.2em;height:1.2em;background:${f.color};border:3px solid #4e3024;display:inline-block"></span><div class="grow">${f.name}</div><button class="btn sm" data-put="${id}">Place</button></div>`; }).join('') || `<p class="muted">No ${slot.wall ? 'wall decorations' : 'furniture'} available. Visit Juniper's Workshop in the village.</p>`}`;
        const rm = body.querySelector('[data-rm]'); if (rm) rm.onclick = () => { delete S.home.slots[i]; bus.emit('furniture'); onChange(); p.rerender(); };
        body.querySelectorAll('[data-put]').forEach((b) => b.onclick = () => { S.home.slots[i] = b.dataset.put; G.audio.sfx('door'); bus.emit('furniture'); onChange(); ui().closePanel(); });
      }
    });
  },
  openLetter(id, back) {
    const L = LETTERS[id];
    ui().openPanel({
      title: SPECIAL_ITEMS[id]?.name || 'Letter', icon: 'letter', narrow: true, onClose: back ? () => setTimeout(back, 0) : null,
      render: (p, body) => { body.innerHTML = `<div class="letter"><h3>${tr(L.title)}</h3>${esc(tr(L.body))}</div>`; }
    });
  },
  openBoard() {
    const S = G.state;
    const main = QUESTS.find((q) => q.type === 'main' && isActive(q.id));
    const offers = Object.keys(NPCS).map((n) => offerFor(n)).filter(Boolean);
    ui().openPanel({
      title: 'Village Notice Board', icon: 'scroll', narrow: true,
      render: (p, body) => {
        body.innerHTML = `<div class="letter" style="white-space:normal">
          <h3>Tidehaven Notices</h3>
          ${main ? `<p><b>Current story:</b> ${tr(main.title)} - ${tr(currentObjective(main.id)?.text || '')}</p>` : '<p>The harbor is peaceful today.</p>'}
          ${offers.length ? `<p><b>Help wanted:</b></p><ul>${offers.map((q) => `<li>${NPCS[q.giver].name} (${MAPN(NPCS[q.giver].map)}) has a request.</li>`).join('')}</ul>` : ''}
          <p><b>Angler's tips:</b></p><ul>
          <li>Rare fish bite more in rain, storms and fog.</li><li>Some fish only appear at night, or in certain seasons.</li>
          <li>Talk to villagers every day and give them fish they love to build friendship.</li>
          <li>Look for glints and strange objects on every island.</li><li>Sleep in your bed to save and restore energy.</li></ul>
          <p class="muted">Today: ${SEASONS[S.time.season]} ${S.time.day}. Weather: ${S.weather}.</p></div>`;
      }
    });
  },
  openFood(kind) {
    const npc = kind === 'bakery' ? 'bram' : 'lena';
    const line = kind === 'bakery' ? '"Fresh from the oven! Eat up, you look hungry."' : `"${NPCS.lena.chatter[(G.state.time.day + G.state.time.season) % NPCS.lena.chatter.length]}"`;
    ui().openPanel({
      title: kind === 'bakery' ? 'Oakley Bakery' : 'The Salty Lantern Inn', icon: kind === 'bakery' ? 'star' : 'home', narrow: true,
      render: (p, body) => {
        const S = G.state;
        body.innerHTML = `<div class="row"><img src="${ui().portraits[npc]}" class="px" style="width:3em;border:3px solid #4e3024"><div class="grow"><b>${NPCS[npc].name}</b><div class="sub">${line}</div></div></div>
          <div class="row">${iconHTML('energy')}<div class="grow">Energy ${Math.round(S.energy)} / ${S.maxEnergy}</div></div>
          ${FOODS[kind].map((f) => `<div class="row">${iconHTML('star')}<div class="grow"><b>${f.name}</b> <span class="muted">+${f.energy} energy</span><div class="sub">${f.desc}</div></div>${coin(f.price)}<span class="muted">x${(S.snacks || {})[f.id] || 0}</span><button class="btn sm" data-f="${f.id}" ${S.coins < f.price ? 'disabled' : ''}>Buy</button></div>`).join('')}
          <p class="hint">Snacks go to your hotbar. Tap or press their number key to eat them anywhere.</p>`;
        body.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => {
          const f = FOODS[kind].find((x) => x.id === b.dataset.f);
          if (spend(f.price)) { G.state.snacks ||= {}; G.state.snacks[f.id] = (G.state.snacks[f.id] || 0) + 1; bus.emit('snacks'); ui().toast(`${f.name} added to your hotbar`, 'bag'); p.rerender(); }
        });
      }
    });
  },
  openFund() {
    ui().openPanel({
      title: 'Harbor Fund', icon: 'coin', narrow: true,
      render: (p, body) => {
        const S = G.state, F = S.fund, pct = Math.min(100, F.amount / FUND.goal * 100), days = fundDaysLeft();
        body.innerHTML = `<p class="muted">${tr('Mayor Pike wants to sell the harbor because Tidehaven is broke.')} ${tr('Goal')}: ${FUND.goal.toLocaleString()}</p>
          <div class="row"><div class="grow"><b>${F.amount.toLocaleString()} / ${FUND.goal.toLocaleString()}</b><div class="progress"><i style="width:${pct}%"></i></div></div><div class="tag" style="background:${days > 7 ? '#5aa04a' : '#c8453a'}">${S.flags.fund_done ? tr('Saved!') : days ? days + ' ' + tr('days left') : tr('Deadline passed')}</div></div>
          ${FUND.milestones.map((m) => `<div class="row">${iconHTML(F.amount >= m.at ? 'check' : 'lock')}<div class="grow"><b>${m.at.toLocaleString()}: ${tr(m.name)}</b><div class="sub">${m.desc}</div></div></div>`).join('')}
          ${S.flags.fund_done ? '' : `<div class="row" style="justify-content:flex-end;gap:.4em">${[100, 500, 1000].map((v) => `<button class="btn sm" data-d="${v}" ${S.coins < v ? 'disabled' : ''}>${tr('Donate')} ${v}</button>`).join('')}<button class="btn sm green" data-d="all" ${S.coins < 1 ? 'disabled' : ''}>Donate all</button></div>`}`;
        body.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => {
          const v = b.dataset.d === 'all' ? Math.min(S.coins, FUND.goal - F.amount) : Math.min(+b.dataset.d, FUND.goal - F.amount);
          if (v <= 0 || !spend(v)) return;
          F.amount += v; G.audio.sfx('quest', { vol: 0.5 });
          for (const m of FUND.milestones) if (F.amount >= m.at && !F.got.includes(m.id)) {
            F.got.push(m.id); S.flags[m.id] = true;
            if (m.id === 'fund_choir') { S.maxEnergy += 20; bus.emit('energy'); }
            ui().banner('Harbor Fund', m.name, m.desc);
          }
          bus.emit('state'); p.rerender();
        });
      }
    });
  },
  openWardrobe(onChange) {
    let stop;
    ui().openPanel({
      title: 'Wardrobe & Mirror', icon: 'gear',
      onClose: () => stop?.(),
      render: (p, body) => {
        body.innerHTML = `<p class="muted">You look at yourself in Grandma's old mirror. Change anything you like.</p><div id="wd-appear"></div>`;
        stop = appearanceEditor(body.querySelector('#wd-appear'), G.state.look, onChange);
      }
    });
  },
  chooseFish(title, filter, onPick, verb = 'Give') {
    ui().openPanel({
      title, icon: 'fish', narrow: true,
      render: (p, body) => {
        const list = G.state.inventory.filter(filter || (() => true));
        body.innerHTML = list.map((i) => { const f = FISH_BY_ID[i.id]; return `<div class="row"><img class="f" src="${fishURL(f)}"><div class="grow"><b>${f.name}</b> ${rarTag(f.rarity)}<div class="sub">${i.size} cm</div></div><button class="btn sm" data-g="${i.uid}">${verb}</button></div>`; }).join('') || '<p class="muted">You have no fish to give.</p>';
        body.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { ui().closePanel(true); onPick(+b.dataset.g); });
      }
    });
  },
  showCatch(info) {
    return new Promise((resolve) => {
      const f = info.fish;
      ui().openPanel({
        bare: true,
        onClose: () => resolve(),
        onKey: () => {},
        render: (p, body) => {
          body.innerHTML = `<div class="frame catchcard">
            <div class="muted">${info.isNew ? '<span class="tag" style="background:#e07a4a">NEW SPECIES</span> ' : ''}${info.record ? '<span class="tag" style="background:#5aa04a">NEW RECORD</span>' : ''}</div>
            <img src="${fishURL(f)}" alt=""><h2>${f.name}</h2><div>${rarTag(f.rarity)}</div>
            <p class="muted">${info.size} cm &middot; worth ${coin(fishValue({ id: f.id, size: info.size }))}${info.full ? '<br><b style="color:#c8453a">Bag full! The fish was released.</b>' : ''}</p>
            <p style="font-size:.85em">${f.desc}</p><button class="btn" data-ok>Nice!</button></div>`;
          body.querySelector('[data-ok]').onclick = () => ui().closePanel();
          const t0 = performance.now();
          p.onKey = () => { if (performance.now() - t0 > 400 && (G.input.justPressed('interact') || G.input.justPressed('fish'))) ui().closePanel(); };
        }
      });
    });
  }
};

// ---------------- maps ----------------
function drawWorldMap(c) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const S = G.state;
  g.fillStyle = '#2f6a9a'; g.fillRect(0, 0, 240, 160);
  for (let y = 0; y < 160; y += 4) for (let x = (y / 4) % 2 * 4; x < 240; x += 12) { g.fillStyle = '#3a78aa'; g.fillRect(x, y, 3, 1); }
  const isles = { tidehaven: [120, 118, 26, 16, '#6aae4f'], woods: [50, 60, 26, 20, '#3d7f3a'], lake: [118, 42, 22, 15, '#5c9a78'], coast: [196, 92, 22, 26, '#f3e3b2'], highlands: [190, 30, 26, 18, '#8f9196'] };
  for (const [id, [x, y, rx, ry, col]] of Object.entries(isles)) {
    const un = S.unlocked.includes(id);
    for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
      const d = (i / rx) ** 2 + (j / ry) ** 2 + Math.sin(i * 0.7 + j) * 0.08;
      if (d < 1) { g.fillStyle = d > 0.82 ? '#e8d8a0' : (un ? col : '#7a7a8a'); g.fillRect(x + i, y + j, 1, 1); }
    }
    g.fillStyle = '#22192c'; g.font = '8px monospace'; g.textAlign = 'center';
    g.fillStyle = '#fff6dc'; g.fillText(un ? MAPN(id).split(' ')[0] : '???', x, y + ry + 9);
    if (id === S.map || (S.map === 'home' && id === 'tidehaven')) { g.fillStyle = '#d9453a'; g.fillRect(x - 2, y - 4, 5, 5); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 3, 1, 1); }
  }
}
function drawMiniMap(c) {
  const S = G.state;
  const m = buildMap(S.map, S.time.season, S.home.level);
  c.width = m.w; c.height = m.h;
  const g = c.getContext('2d');
  const b = biome(S.map, S.time.season);
  const img = g.createImageData(m.w, m.h);
  if (!m._bset) {
    m._bset = new Set();
    for (const ob of m.objs) { const o = OBJ[ob.type]; if (o?.windows || ob.type === 'lighthouse') { const [l, r, h] = o.block; for (let y = ob.y - h + 1; y <= ob.y; y++) for (let x = ob.x - l; x <= ob.x + r; x++) m._bset.add(y * m.w + x); } }
  }
  for (let i = 0; i < m.w * m.h; i++) {
    let col = tileColor(m.g[i], b);
    if (m._bset.has(i)) col = '#b8604a';
    else if (m.blocked[i] && !m.wk[i] && m.g[i] !== 10) col = '#3a5a32';
    const n = parseInt(col.slice(1), 16);
    img.data[i * 4] = n >> 16; img.data[i * 4 + 1] = (n >> 8) & 255; img.data[i * 4 + 2] = n & 255; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (const it of m.inter) if (it.kind === 'boat') { g.fillStyle = '#ffffff'; g.fillRect(it.x, it.y, 1, 1); }
  for (const s of G.world?.npcMarkers?.() || []) { g.fillStyle = '#f0c040'; g.fillRect(s[0], s[1], 2, 2); }
  const pp = G.world?.playerTile?.();
  if (pp) { g.fillStyle = '#ffffff'; g.fillRect(pp[0] - 2, pp[1] - 2, 5, 5); g.fillStyle = (Date.now() / 400 | 0) % 2 ? '#ff2a1a' : '#d9453a'; g.fillRect(pp[0] - 1, pp[1] - 1, 3, 3); }
}

function animateTank(c, A) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const W = 320, H = 150;
  const fish = A.fish.map((i, k) => ({ f: FISH_BY_ID[i.id], x: 30 + Math.random() * 260, y: 20 + Math.random() * 90, vx: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.35), ph: Math.random() * 6 }));
  const bubbles = Array.from({ length: 12 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 0.5 + 0.3 }));
  let raf, t = 0;
  const decorDraw = {
    aq_plant: (x) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#3a8a3a' : '#5ab04a'; for (let y = 0; y < 40; y++) g.fillRect(x + i * 3 + Math.round(Math.sin((y + t * 0.05 * 20) / 6) * 2), H - 14 - y, 2, 1); } },
    aq_rock: (x) => { g.fillStyle = '#8a8a98'; g.fillRect(x, H - 24, 26, 12); g.fillStyle = '#a8a8b8'; g.fillRect(x + 3, H - 28, 16, 6); },
    aq_coral: (x) => { g.fillStyle = '#f08aa8'; for (const [dx, h] of [[0, 20], [6, 30], [12, 24], [18, 16]]) g.fillRect(x + dx, H - 14 - h, 4, h); },
    aq_castle: (x) => { g.fillStyle = '#c8b898'; g.fillRect(x, H - 50, 36, 38); g.fillRect(x - 4, H - 60, 12, 48); g.fillRect(x + 28, H - 60, 12, 48); g.fillStyle = '#3a3446'; g.fillRect(x + 13, H - 32, 10, 20); },
    aq_chest: (x) => { g.fillStyle = '#8a5a2a'; g.fillRect(x, H - 28, 26, 16); g.fillStyle = '#f0c040'; g.fillRect(x, H - 24, 26, 2); g.fillRect(x + 11, H - 26, 4, 6); },
    aq_shell: (x) => { g.fillStyle = '#f8d8d0'; g.beginPath(); g.ellipse(x + 14, H - 18, 16, 10, 0, Math.PI, 0); g.fill(); g.fillStyle = '#e8b8b0'; for (let i = 0; i < 5; i++) g.fillRect(x + 3 + i * 6, H - 26, 2, 8); },
  };
  const loop = () => {
    t++;
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#7ac8f0'); grd.addColorStop(1, '#2a6aa8');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 4; i++) { const x = (i * 90 + t * 0.2) % (W + 60) - 30; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 0); g.lineTo(x + 70, H); g.lineTo(x + 40, H); g.fill(); }
    g.fillStyle = '#d9c28a'; g.fillRect(0, H - 14, W, 14); g.fillStyle = '#c8b078'; for (let x = 0; x < W; x += 7) g.fillRect(x, H - 14 + (x % 3), 3, 2);
    A.decor.forEach((d, i) => decorDraw[d]?.(20 + i * 52));
    for (const f of fish) {
      f.x += f.vx; f.ph += 0.05; f.y += Math.sin(f.ph) * 0.15;
      if (f.x < 16 || f.x > W - 16) f.vx *= -1;
      const img = fishCanvas(f.f);
      g.save(); g.translate(Math.round(f.x), Math.round(f.y));
      if (f.vx < 0) g.scale(-1, 1);
      g.drawImage(img, -16, -12);
      g.restore();
    }
    for (const b of bubbles) { b.y -= b.s; if (b.y < 0) { b.y = H; b.x = Math.random() * W; } g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(Math.round(b.x), Math.round(b.y), 2, 2); }
    if (!fish.length) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = '12px monospace'; g.textAlign = 'center'; g.fillText('Add fish from your bag', W / 2, H / 2); }
    raf = requestAnimationFrame(loop);
  };
  loop();
  return () => cancelAnimationFrame(raf);
}
