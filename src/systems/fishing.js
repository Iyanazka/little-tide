// Fish selection: availability depends on map, water type, season, weather, time and equipment.
import { G, gear, flag } from '../core/game.js';
import { FISH, RARITY } from '../data/fish.js';
import { period } from '../core/clock.js';
import { effectiveWeather } from '../core/clock.js';

export function available(mapId, water) {
  const s = G.state, per = period(s.time.min), w = effectiveWeather(s, mapId), season = s.time.season;
  return FISH.filter((f) =>
    f.maps.includes(mapId) && f.waters.includes(water) &&
    (!f.seasons || f.seasons.includes(season)) && (!f.times || f.times.includes(per)) &&
    (!f.weather || f.weather.includes(w)) && (!f.flag || flag(f.flag)) && s.rod >= f.minRod
  );
}

export function pickFish(mapId, water, bonusLuck = 0) {
  const g = { ...gear() }; g.luck += bonusLuck;
  const w = effectiveWeather(G.state, mapId);
  let pool = available(mapId, water);
  if (!pool.length) pool = FISH.filter((f) => f.maps.includes(mapId) && f.rarity === 'common');
  if (!pool.length) pool = FISH.filter((f) => f.rarity === 'common');
  const bad = w === 'rain' || w === 'storm' || w === 'fog';
  const weights = pool.map((f) => {
    const r = RARITY[f.rarity];
    let wt = r.weight;
    if (r.tier >= 2) wt *= 1 + g.luck * 8 + (bad ? 0.25 : 0);
    if (r.tier === 4) wt *= 1 + g.luck * 6;
    return wt;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let x = Math.random() * total, fish = pool[0];
  for (let i = 0; i < pool.length; i++) { x -= weights[i]; if (x <= 0) { fish = pool[i]; break; } }
  const [a, b] = fish.size;
  const t = Math.pow(Math.random(), 1.6 - g.luck * 2);
  const size = Math.round((a + (b - a) * t) * 10) / 10;
  let diff = fish.difficulty + (w === 'storm' ? 8 : 0) + (w === 'rain' ? 3 : 0);
  return { fish, size, difficulty: Math.min(100, diff) };
}

export function waterLabel(w) {
  return { ocean: 'Ocean', pond: 'Pond', river: 'River', lake: 'Lake', spring: 'Hidden Spring', lagoon: 'Lagoon', falls: 'Waterfall Pool', tarn: 'Echo Tarn' }[w] || w;
}
