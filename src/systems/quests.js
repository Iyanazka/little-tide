// Quest engine: tracks objectives, listens to gameplay events, grants rewards.
import { G, bus, addCoins, giveItem, addHearts, itemCount, speciesCount, flag } from '../core/game.js';
import { QUESTS, QUEST_BY_ID } from '../data/quests.js';
import { FISH_BY_ID, RARITY } from '../data/fish.js';

const st = () => G.state.quests;

function qs(id) { return st()[id]; }
export function isDone(id) { return qs(id)?.state === 'done'; }
export function isActive(id) { return qs(id)?.state === 'active'; }
function reqMet(q) { return (q.requires || []).every(isDone); }

export function startQuest(id, silent) {
  if (qs(id)) return;
  const q = QUEST_BY_ID[id]; if (!q) return;
  st()[id] = { state: 'active', step: 0, prog: 0, seen: [] };
  if (!silent) { G.ui?.toast(`New quest: ${q.title}`, 'quest'); G.audio?.sfx('open'); }
  bus.emit('quests');
  evaluate();
}

export function currentObjective(id) {
  const q = QUEST_BY_ID[id], s = qs(id);
  if (!q || !s || s.state !== 'active') return null;
  return q.objectives[s.step] || null;
}

function stateValue(o) {
  const S = G.state;
  switch (o.kind) {
    case 'item': return itemCount(o.item);
    case 'species': return speciesCount();
    case 'aquarium': return S.aquarium.fish.length;
    case 'furniture': return Object.values(S.home.slots).filter(Boolean).length;
    case 'visitedCount': return S.visited.length;
    case 'secrets': return Object.keys(S.secrets).filter((k) => !k.startsWith('shell_')).length;
    case 'rod': return S.ownedRods.some((r) => r >= o.tier) ? 1 : 0;
    case 'visit': return S.visited.includes(o.map) ? 1 : 0;
    case 'secret': return S.secrets[o.id] ? 1 : 0;
    case 'fund': return S.fund?.amount || 0;
    default: return null;
  }
}
export function objectiveProgress(id, o, idx) {
  const s = qs(id);
  const need = o.count || 1;
  if (!s) return [0, need];
  if (s.state === 'done' || idx < s.step) return [need, need];
  if (idx > s.step) return [0, need];
  const sv = stateValue(o);
  if (sv !== null) return [Math.min(need, sv), need];
  return [Math.min(need, s.prog), need];
}

function advance(id) {
  const q = QUEST_BY_ID[id], s = qs(id);
  s.step++; s.prog = 0; s.seen = [];
  if (s.step >= q.objectives.length) complete(id);
  else { bus.emit('quests'); evaluate(); }
}

export function complete(id) {
  const q = QUEST_BY_ID[id], s = qs(id);
  s.state = 'done';
  const r = q.rewards || {};
  if (r.coins) addCoins(r.coins, true);
  for (const [k, n] of Object.entries(r.items || {})) giveItem(k, n);
  for (const [k, n] of Object.entries(r.hearts || {})) addHearts(k, n);
  for (const f of r.furniture || []) G.state.home.owned.push(f);
  for (const d of r.decor || []) G.state.aquarium.ownedDecor.push(d);
  if (r.unlock && !G.state.unlocked.includes(r.unlock)) { G.state.unlocked.push(r.unlock); G.state.freeTrips[r.unlock] = true; }
  for (const [k, v] of Object.entries(r.set || {})) flag(k, v);
  G.audio?.sfx('quest');
  G.ui?.banner('Quest Complete', q.title, rewardText(r));
  bus.emit('questdone', id);
  bus.emit('quests');
  evaluate();
}

export function rewardText(r = {}) {
  const parts = [];
  if (r.coins) parts.push(`${r.coins} coins`);
  if (r.unlock) parts.push('New boat route');
  if (r.items) parts.push(...Object.keys(r.items).map((k) => k.replace(/_/g, ' ')));
  if (r.furniture) parts.push('Furniture');
  if (r.decor) parts.push('Aquarium decor');
  if (r.hearts) parts.push('Friendship');
  return parts.join(' + ');
}

let evaluating = false;
export function evaluate() {
  if (!G.state || evaluating) return;
  evaluating = true;
  try {
    let changed = true, guard = 0;
    while (changed && guard++ < 20) {
      changed = false;
      for (const q of QUESTS) {
        if (!qs(q.id) && q.auto && reqMet(q)) { startQuest(q.id, false); changed = true; }
      }
      for (const q of QUESTS) {
        const s = qs(q.id);
        if (!s || s.state !== 'active') continue;
        const o = q.objectives[s.step];
        if (!o) continue;
        const v = stateValue(o);
        if (v !== null && v >= (o.count || 1)) { evaluating = false; advance(q.id); evaluating = true; changed = true; }
      }
    }
  } finally { evaluating = false; }
}

function matchesCatch(o, e) {
  if (o.map && o.map !== e.map) return false;
  if (o.fish && o.fish !== e.fish) return false;
  if (o.minTier !== undefined && RARITY[FISH_BY_ID[e.fish].rarity].tier < o.minTier) return false;
  if (o.night && !e.night) return false;
  if (o.weather && !o.weather.includes(e.weather)) return false;
  return true;
}

export function onEvent(kind, e) {
  for (const q of QUESTS) {
    const s = qs(q.id);
    if (!s || s.state !== 'active') continue;
    const o = q.objectives[s.step];
    if (!o || o.kind !== kind) continue;
    if (kind === 'catch') {
      if (!matchesCatch(o, e)) continue;
      if (o.distinct) { if (s.seen.includes(e.fish)) continue; s.seen.push(e.fish); }
      s.prog++;
    } else if (kind === 'sell') s.prog += e.count;
    else if (kind === 'interact') { if (o.target !== e.target) continue; s.prog++; }
    else continue;
    if (s.prog >= (o.count || 1)) advance(q.id); else bus.emit('quests');
  }
}

// Talk objective for this NPC (returns {id, obj})
export function talkTarget(npc) {
  for (const q of QUESTS) {
    const o = currentObjective(q.id);
    if (o && o.kind === 'talk' && o.npc === npc) return { id: q.id, obj: o };
  }
  return null;
}
export function deliverTarget(npc) {
  for (const q of QUESTS) {
    const o = currentObjective(q.id);
    if (o && o.kind === 'deliver' && o.npc === npc) return { id: q.id, obj: o };
  }
  return null;
}
export function completeTalk(id) { advance(id); }
export function offerFor(npc) {
  return QUESTS.find((q) => q.giver === npc && !q.auto && !q.hidden && !qs(q.id) && reqMet(q)) || null;
}
export function npcHasMarker(npc) {
  return !!(talkTarget(npc) || offerFor(npc) || deliverTarget(npc));
}
export function trackedQuest() {
  const order = ['main', 'request', 'side', 'hidden', 'exploration', 'challenge', 'collection'];
  const act = QUESTS.filter((q) => isActive(q.id));
  act.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  return act[0] || null;
}

export function initQuests() {
  bus.on('catch', (e) => onEvent('catch', e));
  bus.on('sold', (n) => onEvent('sell', { count: n }));
  bus.on('interact', (t) => onEvent('interact', { target: t }));
  for (const ev of ['state', 'item', 'secret', 'visit', 'flag', 'aquarium', 'furniture', 'rod']) bus.on(ev, () => evaluate());
}
