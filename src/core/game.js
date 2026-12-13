// Global game services and state helpers.
import Phaser from 'phaser';
import { START_MIN, rollWeather, DAYS_PER_SEASON } from './clock.js';
import { SaveSystem } from './save.js';
import { FISH_BY_ID, RARITY } from '../data/fish.js';
import { RODS, UPGRADES, SPECIAL_ITEMS } from '../data/items.js';
import { NPC_IDS } from '../data/npcs.js';

export const bus = new Phaser.Events.EventEmitter();
export const DEFAULT_SETTINGS = { music: 0.6, sfx: 0.8, ambience: 0.6, touch: 'auto', shake: true, lang: 'en' };
export const G = { state: null, settings: { ...DEFAULT_SETTINGS }, audio: null, ui: null, game: null, world: null, busy: false };
export const INV_CAP = 30;

export function newState(name, look) {
  const s = {
    version: 1, name, look,
    coins: 150, energy: 100, maxEnergy: 100,
    map: 'tidehaven', pos: null, facing: 'up',
    time: { day: 1, min: START_MIN + 30, season: 0, year: 1 },
    weather: 'sunny',
    inventory: [], items: {}, storage: [], shipping: [],
    collection: {},
    rod: 0, ownedRods: [0], upgrades: { speed: 0, distance: 0, resist: 0, luck: 0, assist: 0 },
    quests: {}, flags: {}, secrets: {}, visited: ['tidehaven'],
    npcs: Object.fromEntries(NPC_IDS.map((id) => [id, { pts: 0, talked: 0, gifted: 0, events: [] }])),
    unlocked: ['tidehaven'], freeTrips: {},
    home: { level: 0, slots: {}, owned: [] },
    aquarium: { level: 0, fish: [], decor: [], ownedDecor: [] },
    stats: { caught: 0, earned: 0, sold: 0, playMin: 0 },
    fund: { amount: 0, got: [] }, snacks: {}, streak: 0,
    uid: 1
  };
  return s;
}

export const S = () => G.state;

export function addCoins(n, silent) {
  G.state.coins += n;
  if (n > 0) G.state.stats.earned += n;
  bus.emit('coins', n);
  if (!silent && n > 0) G.audio?.sfx('coin');
}
export function spend(n) {
  if (G.state.coins < n) return false;
  G.state.coins -= n; bus.emit('coins', -n); G.audio?.sfx('coin', { rate: 0.8 });
  return true;
}
export function useEnergy(n) {
  G.state.energy = Math.max(0, G.state.energy - n);
  bus.emit('energy');
}
export function flag(k, v) {
  if (v === undefined) return !!G.state.flags[k];
  G.state.flags[k] = v; bus.emit('flag', k, v);
}
export function giveItem(id, n = 1) {
  G.state.items[id] = (G.state.items[id] || 0) + n;
  bus.emit('item', id, n);
  bus.emit('state');
}
export const itemCount = (id) => G.state.items[id] || 0;

export function hearts(id) { return Math.floor((G.state.npcs[id]?.pts || 0) / 10); }
export function addHearts(id, pts) {
  const n = G.state.npcs[id]; if (!n) return;
  const before = Math.floor(n.pts / 10);
  n.pts = Math.max(0, Math.min(100, n.pts + pts));
  const after = Math.floor(n.pts / 10);
  if (after > before) bus.emit('heartup', id, after);
}

export function addFish(fishId, size) {
  const s = G.state;
  if (s.inventory.length >= INV_CAP) return false;
  s.inventory.push({ uid: s.uid++, id: fishId, size });
  bus.emit('state');
  return true;
}
export function removeFish(uid) {
  const i = G.state.inventory.findIndex((f) => f.uid === uid);
  if (i < 0) return null;
  const [f] = G.state.inventory.splice(i, 1);
  bus.emit('state');
  return f;
}
export function fishValue(item) {
  const f = FISH_BY_ID[item.id];
  if (!f) return 0;
  const [a, b] = f.size;
  const q = Math.max(0, Math.min(1, (item.size - a) / (b - a || 1)));
  return Math.round(f.price * (0.9 + q * 0.35));
}
export function recordCatch(fishId, size) {
  const c = G.state.collection;
  const isNew = !c[fishId];
  if (!c[fishId]) c[fishId] = { n: 0, max: 0, first: G.state.time.day + (G.state.time.season * DAYS_PER_SEASON) };
  c[fishId].n++;
  const record = size > c[fishId].max;
  if (record) c[fishId].max = size;
  G.state.stats.caught++;
  return { isNew, record: record && !isNew };
}
export const speciesCount = () => Object.keys(G.state.collection).length;

// Combined equipment stats
export function gear() {
  const s = G.state, rod = RODS[s.rod];
  const u = s.upgrades;
  const per = Object.fromEntries(UPGRADES.map((x) => [x.id, x.per]));
  const charm = itemCount('moss_charm') ? 0.03 : 0;
  return {
    rod,
    zone: 0.24 + rod.zone + u.assist * per.assist,
    resist: Math.min(0.7, rod.resist + u.resist * per.resist),
    luck: rod.luck + u.luck * per.luck + charm,
    dist: rod.dist + u.distance,
    speed: Math.min(0.6, rod.speed + u.speed * per.speed),
  };
}

export function newDay() {
  const s = G.state, t = s.time;
  t.day++; t.min = START_MIN;
  if (t.day > DAYS_PER_SEASON) {
    t.day = 1; t.season = (t.season + 1) % 4;
    if (t.season === 0) t.year++;
    bus.emit('season', t.season);
  }
  s.weather = rollWeather(t.day, t.season, t.year);
  if (t.year >= 2 && !s.flags.deadline_passed && !s.flags.fund_done && !s.flags.ending && s.quests.m2b?.state === 'done') { s.flags.deadline_passed = true; bus.emit('deadline'); }
  s.energy = s.maxEnergy;
  // shipping bin payout
  let pay = 0;
  for (const it of s.shipping) pay += fishValue(it);
  if (s.shipping.length) { s.stats.sold += s.shipping.length; bus.emit('sold', s.shipping.length); }
  s.shipping = [];
  if (pay) addCoins(pay, true);
  bus.emit('newday', pay);
  return pay;
}

export async function saveGame() {
  if (!G.state) return;
  G.state.savedAt = Date.now();
  await SaveSystem.save('slot1', G.state);
  await SaveSystem.save('settings', G.settings);
  bus.emit('saved');
}
export async function loadGame() {
  const s = await SaveSystem.load('slot1');
  if (s) {
    // migrate missing fields from defaults
    const d = newState(s.name, s.look);
    for (const k of Object.keys(d)) if (s[k] === undefined) s[k] = d[k];
    for (const id of NPC_IDS) if (!s.npcs[id]) s.npcs[id] = d.npcs[id];
  }
  return s;
}
export async function loadSettings() {
  const st = await SaveSystem.load('settings');
  if (st) Object.assign(G.settings, st);
  return G.settings;
}

export const rarityOf = (fishId) => RARITY[FISH_BY_ID[fishId]?.rarity] || RARITY.common;
export const itemInfo = (id) => SPECIAL_ITEMS[id];
