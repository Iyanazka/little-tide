// Persistent world clock: time of day, days, seasons, daily weather.
import { rng } from '../art/painter.js';
export const DAYS_PER_SEASON = 7;
export const START_MIN = 6 * 60;
export const END_MIN = 26 * 60; // 2:00 next morning -> forced sleep
export const GAME_MIN_PER_SEC = 1.0;
export const WEATHERS = ['sunny', 'cloudy', 'rain', 'storm', 'fog'];
const WEIGHTS = [
  { sunny: 40, cloudy: 25, rain: 25, storm: 4, fog: 6 },
  { sunny: 55, cloudy: 18, rain: 12, storm: 11, fog: 4 },
  { sunny: 30, cloudy: 25, rain: 20, storm: 8, fog: 17 },
  { sunny: 35, cloudy: 30, rain: 20, storm: 5, fog: 10 },
];

export function period(min) {
  const m = min % 1440;
  if (m >= 360 && m < 720) return 'morning';
  if (m >= 720 && m < 1020) return 'afternoon';
  if (m >= 1020 && m < 1260) return 'evening';
  return 'night';
}
export const isNight = (min) => period(min) === 'night';

export function clockText(min) {
  const m = min % 1440;
  let h = Math.floor(m / 60); const mm = Math.floor(m % 60 / 10) * 10;
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12; if (h === 0) h = 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ap}`;
}

export function rollWeather(day, season, year) {
  if (day === 1 && year === 1) return 'sunny';
  const r = rng(day * 7919 + season * 131 + year * 17)();
  const w = WEIGHTS[season];
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  let acc = 0;
  for (const k of WEATHERS) { acc += w[k] / total; if (r <= acc) return k; }
  return 'sunny';
}

// Map-specific weather tweaks (the highlands are often foggy)
export function effectiveWeather(state, mapId) {
  const w = state.weather;
  if (state.quests?.m6b?.state === 'active' && (mapId === 'tidehaven' || mapId === 'home')) return 'storm';
  if (mapId === 'home') return w;
  if (mapId === 'highlands' && (w === 'sunny' || w === 'cloudy') && rng(state.time.day * 31 + 7)() < 0.55) return 'fog';
  if (mapId === 'coast' && w === 'fog') return 'cloudy';
  return w;
}

// Lighting tint per minute (multiply colour) and darkness amount 0..1
const KEYS = [
  // smooth, gentle day curve: soft blue night, warm-but-mild dawn/dusk
  [0, [112, 122, 178], 0.62], [300, [118, 128, 182], 0.58], [360, [236, 212, 200], 0.2], [450, [255, 248, 238], 0.0],
  [960, [255, 250, 238], 0.0], [1080, [250, 224, 196], 0.1], [1170, [212, 188, 200], 0.3], [1260, [130, 138, 188], 0.52],
  [1440, [112, 122, 178], 0.62], [1560, [112, 122, 178], 0.62]
]
export function lightAt(min) {
  const m = min >= 1440 ? min : min;
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [a, ca, da] = KEYS[i], [b, cb, db] = KEYS[i + 1];
    if (m >= a && m <= b) {
      const t = (m - a) / (b - a || 1);
      return { color: ca.map((v, k) => Math.round(v + (cb[k] - v) * t)), dark: da + (db - da) * t };
    }
  }
  return { color: [255, 255, 255], dark: 0 };
}
