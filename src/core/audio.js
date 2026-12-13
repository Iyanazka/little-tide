// Audio: every sound and music loop in Little Tide is synthesized in code (original, license-free),
// encoded to WAV and played through Howler.js. Real recordings can replace any entry by
// registering a file URL in AUDIO_OVERRIDES (see docs).
import { Howl, Howler } from 'howler';
import { rng } from '../art/painter.js';

const SR = 22050;
export const AUDIO_OVERRIDES = {}; // e.g. { music_village: 'assets/audio/village.ogg' }

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

function wavURL(data) {
  const n = data.length;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, n * 2, true);
  let peak = 0.0001;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(data[i]));
  const g = peak > 0.95 ? 0.95 / peak : 1;
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i] * g)) * 32767, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

// ---------- instruments ----------
function pluck(freq, dur, bright = 0.5, r = Math.random) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  const p = Math.max(2, Math.round(SR / freq));
  const ring = new Float32Array(p);
  for (let i = 0; i < p; i++) ring[i] = (r() * 2 - 1) * 0.8;
  let idx = 0;
  const damp = 0.494 + bright * 0.005;
  for (let i = 0; i < n; i++) {
    const a = ring[idx], b = ring[(idx + 1) % p];
    const v = (a + b) * damp;
    ring[idx] = v; out[i] = a;
    idx = (idx + 1) % p;
  }
  // gentle lowpass
  let y = 0; for (let i = 0; i < n; i++) { y += (out[i] - y) * (0.25 + bright * 0.5); out[i] = y; }
  return out;
}
function bell(freq, dur, decay = 2.2) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, e = Math.exp(-t * decay) * Math.min(1, t * 400);
    out[i] = e * (Math.sin(2 * Math.PI * freq * t) * 0.6 + Math.sin(2 * Math.PI * freq * 2.01 * t) * 0.25 * Math.exp(-t * 3) + Math.sin(2 * Math.PI * freq * 3.98 * t) * 0.12 * Math.exp(-t * 6));
  }
  return out;
}
function marimba(freq, dur) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, e = Math.exp(-t * 7) * Math.min(1, t * 600);
    out[i] = e * (Math.sin(2 * Math.PI * freq * t) + Math.sin(2 * Math.PI * freq * 4 * t) * 0.15 * Math.exp(-t * 20));
  }
  return out;
}
function flute(freq, dur) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  let ph = 0, nz = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t * 8) * Math.min(1, (dur - t) * 5);
    const vib = 1 + Math.sin(2 * Math.PI * 5 * t) * 0.006 * Math.min(1, t * 2);
    ph += 2 * Math.PI * freq * vib / SR;
    nz += ((Math.random() * 2 - 1) - nz) * 0.1;
    out[i] = env * (Math.sin(ph) * 0.7 + Math.sin(ph * 2) * 0.12 + nz * 0.05);
  }
  return out;
}
function bass(freq, dur) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, e = Math.exp(-t * 2.5) * Math.min(1, t * 200) * Math.min(1, (dur - t) * 20);
    out[i] = e * (Math.sin(2 * Math.PI * freq * t) + Math.sin(2 * Math.PI * freq * 2 * t) * 0.2);
  }
  return out;
}
function pad(freqs, dur) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = Math.min(1, t * 1.5) * Math.min(1, (dur - t) * 1.5);
    let s = 0;
    for (const f of freqs) s += Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 1.003 * t) * 0.7;
    out[i] = env * s / freqs.length * 0.5;
  }
  return out;
}
function shaker(dur, r) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  let hp = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const x = r() * 2 - 1; hp = 0.85 * (hp + x - prev); prev = x;
    out[i] = hp * Math.exp(-i / SR * 40);
  }
  return out;
}
function mixIn(dst, src, at, gain) {
  const s = Math.floor(at * SR);
  for (let i = 0; i < src.length; i++) { const j = s + i; if (j < dst.length) dst[j] += src[i] * gain; }
}
function reverb(buf, wet = 0.25) {
  const out = new Float32Array(buf.length);
  const combs = [1116, 1188, 1277, 1356].map((d) => ({ d: Math.round(d * SR / 44100 * 1.6), b: null, i: 0 }));
  for (const c of combs) c.b = new Float32Array(c.d);
  for (let i = 0; i < buf.length; i++) {
    let s = 0;
    for (const c of combs) { const y = c.b[c.i]; c.b[c.i] = buf[i] + y * 0.78; c.i = (c.i + 1) % c.d; s += y; }
    out[i] = buf[i] * (1 - wet) + s * wet * 0.25;
  }
  return out;
}
function loopify(buf, loopLen) {
  const n = Math.floor(loopLen * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < buf.length; i++) out[i % n] += buf[i];
  return out;
}

const CHORD = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus: [0, 5, 7] };
const TRACKS = {
  village: { bpm: 86, root: 60, prog: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], lead: 'pluck', scale: [0, 2, 4, 7, 9], seed: 11, arp: 'pluck', density: 0.55 },
  title: { bpm: 72, root: 60, prog: [[0, 'M7'], [9, 'm7'], [5, 'M7'], [7, 'sus']], lead: 'bell', scale: [0, 2, 4, 7, 9], seed: 3, arp: 'pluck', density: 0.4, pad: true },
  forest: { bpm: 74, root: 57, prog: [[0, 'm'], [-2, 'M'], [-4, 'M'], [-2, 'M']], lead: 'flute', scale: [0, 3, 5, 7, 10], seed: 21, arp: 'pluck', density: 0.45 },
  lake: { bpm: 62, root: 53, prog: [[0, 'M7'], [-1, 'm7'], [-3, 'm7'], [-5, 'M7']], lead: 'bell', scale: [0, 2, 4, 7, 9], seed: 31, arp: 'bell', density: 0.35, pad: true },
  coast: { bpm: 100, root: 53, prog: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']], lead: 'marimba', scale: [0, 2, 4, 7, 9], seed: 41, arp: 'marimba', density: 0.6 },
  highlands: { bpm: 68, root: 50, prog: [[0, 'm'], [-2, 'M'], [0, 'm'], [-5, 'm']], lead: 'flute', scale: [0, 2, 3, 5, 7, 9], seed: 51, arp: 'pluck', density: 0.4, pad: true },
  night: { bpm: 58, root: 57, prog: [[0, 'm7'], [-4, 'M7'], [-9, 'M7'], [-2, 'sus']], lead: 'bell', scale: [0, 3, 5, 7, 10], seed: 61, arp: 'bell', density: 0.3, pad: true },
  home: { bpm: 70, root: 65, prog: [[0, 'M'], [5, 'M'], [0, 'M'], [7, 'sus']], lead: 'bell', scale: [0, 2, 4, 7, 9], seed: 71, arp: 'pluck', density: 0.45 },
};

function renderTrack(def) {
  const r = rng(def.seed);
  const beat = 60 / def.bpm, bars = def.prog.length * 2, loopLen = bars * 4 * beat;
  const buf = new Float32Array(Math.floor((loopLen + 3) * SR));
  // melody motif (2 bars) reused with variation
  const motif = [];
  for (let s = 0; s < 8; s++) motif.push(r() < def.density ? Math.floor(r() * def.scale.length) : -1);
  for (let bar = 0; bar < bars; bar++) {
    const [off, type] = def.prog[bar % def.prog.length];
    const root = def.root + off, t0 = bar * 4 * beat;
    const tones = CHORD[type].map((x) => root + x);
    mixIn(buf, bass(mtof(root - 24), beat * 1.8), t0, 0.5);
    mixIn(buf, bass(mtof(root - 24 + 7), beat * 1.8), t0 + beat * 2, 0.35);
    if (def.pad) mixIn(buf, pad(tones.map((m) => mtof(m - 12)), 4 * beat + 0.4), t0, 0.22);
    for (let e = 0; e < 8; e++) {
      const m = tones[(e % 2 === 0 ? e / 2 : e) % tones.length] + (e >= 4 ? 12 : 0);
      const t = t0 + e * beat / 2;
      const inst = def.arp === 'bell' ? bell(mtof(m), 1.4, 3) : def.arp === 'marimba' ? marimba(mtof(m), 0.6) : pluck(mtof(m), 1.2, 0.3, r);
      mixIn(buf, inst, t, def.arp === 'bell' ? 0.12 : 0.16);
    }
    if (def.bpm > 80) for (let e = 0; e < 8; e++) mixIn(buf, shaker(0.08, r), t0 + e * beat / 2 + beat / 4, 0.05);
    // melody
    const varied = bar % 4 >= 2;
    for (let s = 0; s < 4; s++) {
      let deg = motif[(bar % 2) * 4 + s];
      if (deg < 0) continue;
      if (varied && r() < 0.4) deg = (deg + 1 + Math.floor(r() * 2)) % def.scale.length;
      const m = def.root + 12 + def.scale[deg];
      const t = t0 + s * beat;
      const len = beat * (r() < 0.3 ? 2 : 1);
      const inst = def.lead === 'flute' ? flute(mtof(m), len * 0.95) : def.lead === 'marimba' ? marimba(mtof(m), 0.7) : def.lead === 'bell' ? bell(mtof(m), 2, 2) : pluck(mtof(m), 1.5, 0.7, r);
      mixIn(buf, inst, t, def.lead === 'flute' ? 0.2 : 0.22);
    }
  }
  return loopify(reverb(buf, 0.3), loopLen);
}

// ---------- ambience ----------
function noiseLoop(len, fn, seed = 1) {
  const r = rng(seed);
  const n = Math.floor((len + 1) * SR), out = new Float32Array(n);
  const st = { lp: 0, lp2: 0, hp: 0, prev: 0 };
  for (let i = 0; i < n; i++) out[i] = fn(i / SR, r() * 2 - 1, st, r);
  return loopify(out, len);
}
const AMB = {
  ocean: () => noiseLoop(8, (t, x, s) => { s.lp += (x - s.lp) * 0.04; s.lp2 += (s.lp - s.lp2) * 0.2; const w = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * t / 4) ** 2, 1.5); return s.lp2 * w * 3; }, 2),
  harbor: () => {
    const b = noiseLoop(8, (t, x, s) => { s.lp += (x - s.lp) * 0.03; const w = 0.4 + 0.6 * Math.sin(Math.PI * t / 4) ** 2; return s.lp * w * 2; }, 3);
    for (const at of [1.5, 5.2]) { const g = new Float32Array(Math.floor(0.5 * SR)); for (let i = 0; i < g.length; i++) { const tt = i / SR; g[i] = Math.sin(2 * Math.PI * (1400 + 500 * Math.sin(tt * 30)) * tt) * Math.exp(-tt * 6) * 0.06; } mixIn(b, g, at, 1); }
    mixIn(b, bell(mtof(64), 2.5, 1.2), 3.2, 0.05);
    return b;
  },
  forest: () => {
    const b = noiseLoop(8, (t, x, s) => { s.lp += (x - s.lp) * 0.02; return s.lp * 0.9; }, 4);
    const r = rng(9);
    for (let k = 0; k < 6; k++) {
      const at = r() * 7, f0 = 2500 + r() * 1500;
      const g = new Float32Array(Math.floor(0.25 * SR));
      for (let i = 0; i < g.length; i++) { const tt = i / SR; g[i] = Math.sin(2 * Math.PI * (f0 + Math.sin(tt * 60) * 300) * tt) * Math.sin(Math.PI * tt / 0.25) * 0.05; }
      mixIn(b, g, at, 1);
    }
    return b;
  },
  lake: () => {
    const b = noiseLoop(8, (t, x, s) => { s.lp += (x - s.lp) * 0.015; return s.lp * 0.7; }, 5);
    for (const at of [0.8, 1.1, 3.9, 5.6, 5.85]) mixIn(b, sfxRender(0.18, (t) => Math.sin(2 * Math.PI * (180 + Math.sin(t * 90) * 40) * t) * Math.exp(-t * 14) * 0.25), at, 1);
    return b;
  },
  wind: () => noiseLoop(8, (t, x, s) => { const cut = 0.01 + 0.03 * (0.5 + 0.5 * Math.sin(t * Math.PI / 4)); s.lp += (x - s.lp) * cut; s.lp2 += (s.lp - s.lp2) * 0.3; s.hp = 0.98 * (s.hp + x * 0.02); return s.lp2 * 4 + s.hp * 0.15; }, 6),
  rain: () => noiseLoop(6, (t, x, s, r) => { s.hp = 0.7 * (s.hp + x - s.prev); s.prev = x; s.lp += (s.hp - s.lp) * 0.5; const drop = r() < 0.002 ? (r() * 2 - 1) * 0.6 : 0; return s.lp * 0.45 + drop; }, 7),
  night: () => noiseLoop(8, (t, x, s) => { s.lp += (x - s.lp) * 0.01; const ch = Math.floor(t * 2.5) % 2 === 0 ? Math.sin(2 * Math.PI * 4600 * t) * 0.02 * (Math.sin(2 * Math.PI * 30 * t) > 0 ? 1 : 0) : 0; return s.lp * 0.5 + ch; }, 8),
  indoor: () => noiseLoop(6, (t, x, s, r) => {
    s.lp += (x - s.lp) * 0.04;
    const crackle = r() < 0.0025 ? (r() * 2 - 1) * 0.5 : 0;
    const ph = t % 1, tick = ph < 0.004 ? Math.sin(2 * Math.PI * 2600 * ph) * 0.12 : 0;
    return s.lp * 0.35 + crackle + tick;
  }, 9),
};

// ---------- sfx ----------
function sfxRender(len, fn, seed = 1) {
  const r = rng(seed); const n = Math.floor(len * SR), out = new Float32Array(n); const st = { lp: 0, hp: 0, prev: 0, ph: 0 };
  for (let i = 0; i < n; i++) out[i] = fn(i / SR, r() * 2 - 1, st, r);
  return out;
}
const SFX = {
  cast: () => sfxRender(0.35, (t, x, s) => { const c = 0.05 + t * 1.2; s.lp += (x - s.lp) * Math.min(0.9, c); return s.lp * Math.sin(Math.PI * t / 0.35) * 0.6; }),
  splash: () => sfxRender(0.5, (t, x, s) => { s.lp += (x - s.lp) * (0.5 - t * 0.8); return s.lp * Math.exp(-t * 8) * 0.9 + Math.sin(2 * Math.PI * (300 - t * 400) * t) * Math.exp(-t * 20) * 0.3; }),
  plop: () => sfxRender(0.2, (t) => Math.sin(2 * Math.PI * (500 - t * 1500) * t) * Math.exp(-t * 25) * 0.6),
  bite: () => sfxRender(0.3, (t) => (Math.sin(2 * Math.PI * (t < 0.12 ? 880 : 1175) * t)) * Math.exp(-((t % 0.12)) * 18) * 0.5),
  reel: () => sfxRender(0.05, (t, x) => x * Math.exp(-t * 120) * 0.4 + Math.sin(2 * Math.PI * 2000 * t) * Math.exp(-t * 90) * 0.2),
  catch: () => { const b = new Float32Array(Math.floor(1.2 * SR)); [72, 76, 79, 84].forEach((m, i) => mixIn(b, bell(mtof(m), 1, 3), i * 0.09, 0.35)); return b; },
  escape: () => sfxRender(0.6, (t) => Math.sin(2 * Math.PI * (500 - t * 500) * t) * Math.exp(-t * 4) * 0.35),
  snap: () => sfxRender(0.25, (t, x) => x * Math.exp(-t * 30) * 0.8 + Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 40) * 0.3),
  coin: () => { const b = new Float32Array(Math.floor(0.5 * SR)); mixIn(b, bell(mtof(88), 0.4, 8), 0, 0.3); mixIn(b, bell(mtof(93), 0.4, 8), 0.07, 0.3); return b; },
  click: () => sfxRender(0.06, (t) => Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t * 80) * 0.3),
  open: () => sfxRender(0.15, (t) => Math.sin(2 * Math.PI * (600 + t * 1500) * t) * Math.exp(-t * 20) * 0.25),
  close: () => sfxRender(0.15, (t) => Math.sin(2 * Math.PI * (900 - t * 1500) * t) * Math.exp(-t * 20) * 0.25),
  talk: () => sfxRender(0.04, (t) => Math.sin(2 * Math.PI * 520 * t) * Math.exp(-t * 60) * 0.2),
  quest: () => { const b = new Float32Array(Math.floor(1.6 * SR)); [67, 72, 76, 79, 84].forEach((m, i) => mixIn(b, pluck(mtof(m), 1.2, 0.8), i * 0.1, 0.4)); return b; },
  horn: () => sfxRender(1.6, (t) => { const f = 110 * (1 + Math.sin(t * 30) * 0.004); const e = Math.min(1, t * 6) * Math.min(1, (1.6 - t) * 3); return (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 2 * t) * 0.5 + Math.sin(2 * Math.PI * f * 3 * t) * 0.25) * e * 0.3; }),
  thunder: () => sfxRender(2.5, (t, x, s) => { s.lp += (x - s.lp) * 0.03; return s.lp * Math.exp(-t * 1.6) * (1 + Math.sin(t * 9) * 0.5) * 3; }),
  bubble: () => sfxRender(0.12, (t) => Math.sin(2 * Math.PI * (400 + t * 3000) * t) * Math.exp(-t * 30) * 0.25),
  door: () => sfxRender(0.3, (t, x, s) => { s.lp += (x - s.lp) * 0.1; return s.lp * Math.exp(-t * 12) + Math.sin(2 * Math.PI * 140 * t) * Math.exp(-t * 15) * 0.4; }),
  step: () => sfxRender(0.06, (t, x, s) => { s.lp += (x - s.lp) * 0.2; return s.lp * Math.exp(-t * 60) * 0.5; }),
  step_grass: () => sfxRender(0.11, (t, x, s) => { s.hp = 0.6 * (s.hp + x - s.prev); s.prev = x; return s.hp * Math.exp(-t * 35) * 0.5 * Math.min(1, t * 200); }, 21),
  step_dirt: () => sfxRender(0.09, (t, x, s) => { s.lp += (x - s.lp) * 0.35; return s.lp * Math.exp(-t * 45) * 0.9; }, 22),
  step_sand: () => sfxRender(0.13, (t, x, s, r) => { s.lp += (x - s.lp) * 0.5; return s.lp * Math.exp(-t * 28) * (r() < 0.3 ? 1 : 0.4) * 0.8; }, 23),
  step_wood: () => sfxRender(0.14, (t, x, s) => { s.lp += (x - s.lp) * 0.15; return s.lp * Math.exp(-t * 50) * 0.8 + Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 40) * 0.35 + Math.sin(2 * Math.PI * 340 * t) * Math.exp(-t * 60) * 0.12; }, 24),
  step_stone: () => sfxRender(0.07, (t, x, s) => { s.hp = 0.5 * (s.hp + x - s.prev); s.prev = x; return s.hp * Math.exp(-t * 80) * 0.7 + Math.sin(2 * Math.PI * 1400 * t) * Math.exp(-t * 120) * 0.08; }, 25),
  step_snow: () => sfxRender(0.16, (t, x, s, r) => { s.lp += (x - s.lp) * 0.25; return s.lp * Math.exp(-t * 20) * (r() < 0.5 ? 1 : 0.2) * 0.9; }, 26),
  step_soft: () => sfxRender(0.1, (t, x, s) => { s.lp += (x - s.lp) * 0.06; return s.lp * Math.exp(-t * 40) * 1.2; }, 27),
  rustle: () => sfxRender(0.35, (t, x, s, r) => { s.hp = 0.7 * (s.hp + x - s.prev); s.prev = x; const e = Math.sin(Math.PI * t / 0.35) * (0.6 + 0.4 * Math.sin(t * 90)); return s.hp * e * 0.45 * (r() < 0.6 ? 1 : 0.3); }, 28),
  meow: () => sfxRender(0.5, (t) => { const f = 700 + Math.sin(Math.PI * t / 0.5) * 380 - t * 300; const e = Math.sin(Math.PI * Math.min(1, t / 0.5)) ; return (Math.sin(2 * Math.PI * f * t) * 0.5 + Math.sin(4 * Math.PI * f * t) * 0.2 + Math.sin(6 * Math.PI * f * t) * 0.08) * e * 0.35; }),
  cluck: () => { const b = new Float32Array(Math.floor(0.4 * SR)); for (const at of [0, 0.12, 0.22]) mixIn(b, sfxRender(0.08, (t) => Math.sin(2 * Math.PI * (900 - t * 3000) * t) * Math.exp(-t * 40) * 0.4), at, 1); return b; },
  gull: () => sfxRender(0.6, (t) => { const f = 1500 + Math.sin(t * 30) * 300 - t * 600; return Math.sin(2 * Math.PI * f * t) * Math.sin(Math.PI * t / 0.6) * (0.5 + 0.5 * Math.sin(t * 60)) * 0.18; }),
  fire: () => sfxRender(1.2, (t, x, s, r) => { s.lp += (x - s.lp) * 0.05; const pop = r() < 0.004 ? (r() * 2 - 1) : 0; return s.lp * 0.6 + pop * 0.7; }, 29),
  page: () => sfxRender(0.3, (t, x, s) => { s.hp = 0.8 * (s.hp + x - s.prev); s.prev = x; return s.hp * Math.sin(Math.PI * t / 0.3) * 0.35; }, 30),
  sizzle: () => sfxRender(1.2, (t, x, s, r) => { s.hp = 0.9 * (s.hp + x - s.prev); s.prev = x; return s.hp * Math.min(1, t * 10) * Math.min(1, (1.2 - t) * 3) * 0.3 * (0.7 + 0.3 * Math.sin(t * 70)) + (r() < 0.003 ? 0.3 : 0); }, 31),
  tick: () => { const b = new Float32Array(Math.floor(1.1 * SR)); for (const at of [0, 0.5]) mixIn(b, sfxRender(0.03, (t) => Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 200) * 0.3), at, 1); return b; },
  sleep: () => { const b = new Float32Array(Math.floor(2.4 * SR)); [79, 76, 72, 67].forEach((m, i) => mixIn(b, bell(mtof(m), 1.5, 2), i * 0.3, 0.3)); return b; },
  secret: () => { const b = new Float32Array(Math.floor(1.6 * SR)); [76, 80, 83, 88, 91].forEach((m, i) => mixIn(b, bell(mtof(m), 1.2, 2.5), i * 0.12, 0.25)); return b; },
};

export class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.urls = {}; this.howls = {};
    this.music = null; this.musicId = null; this.amb = null; this.ambId = null; this.weatherAmb = null; this.weatherId = null;
    Howler.autoUnlock = true;
  }
  _url(kind, id) {
    const k = kind + '_' + id;
    if (AUDIO_OVERRIDES[k]) return AUDIO_OVERRIDES[k];
    if (!this.urls[k]) {
      const data = kind === 'music' ? renderTrack(TRACKS[id] || TRACKS.village) : kind === 'amb' ? (AMB[id] || AMB.wind)() : (SFX[id] || SFX.click)();
      this.urls[k] = wavURL(data);
    }
    return this.urls[k];
  }
  _howl(kind, id, loop) {
    const k = kind + '_' + id;
    if (!this.howls[k]) this.howls[k] = new Howl({ src: [this._url(kind, id)], format: ['wav'], loop, volume: 0, html5: false });
    return this.howls[k];
  }
  warmup() {
    // pre-render sfx in idle time
    const ids = Object.keys(SFX);
    let i = 0;
    const step = () => { if (i < ids.length) { this._howl('sfx', ids[i++], false); setTimeout(step, 10); } };
    step();
  }
  sfx(id, opts = {}) {
    try {
      const h = this._howl('sfx', id, false);
      const sid = h.play();
      h.volume((opts.vol ?? 1) * this.settings.sfx * 0.8, sid);
      if (opts.rate) h.rate(opts.rate, sid);
    } catch (e) { /* audio unavailable */ }
  }
  playMusic(id) {
    if (this.musicId === id) return;
    const old = this.music;
    this.musicId = id;
    if (old) { old.fade(old.volume(), 0, 1200); setTimeout(() => old.stop(), 1300); }
    if (!id) { this.music = null; return; }
    setTimeout(() => {
      if (this.musicId !== id) return;
      const h = this._howl('music', id, true);
      this.music = h;
      if (!h.playing()) h.play();
      h.fade(0, this.settings.music * 0.55, 1800);
    }, 30);
  }
  playAmbience(id) {
    if (this.ambId === id) return;
    const old = this.amb; this.ambId = id;
    if (old) { old.fade(old.volume(), 0, 1000); setTimeout(() => old.stop(), 1100); }
    if (!id) { this.amb = null; return; }
    setTimeout(() => {
      if (this.ambId !== id) return;
      const h = this._howl('amb', id, true); this.amb = h;
      if (!h.playing()) h.play();
      h.fade(0, this.settings.ambience * 0.5, 1500);
    }, 60);
  }
  playWeather(id, vol = 0.5) {
    if (this.weatherId === id) { if (this.weatherAmb) this.weatherAmb.volume(this.settings.ambience * vol); return; }
    const old = this.weatherAmb; this.weatherId = id;
    if (old) { old.fade(old.volume(), 0, 1500); setTimeout(() => old.stop(), 1600); }
    if (!id) { this.weatherAmb = null; return; }
    setTimeout(() => {
      if (this.weatherId !== id) return;
      const h = this._howl('amb', id, true); this.weatherAmb = h;
      if (!h.playing()) h.play();
      h.fade(0, this.settings.ambience * vol, 2000);
    }, 90);
  }
  applyVolumes() {
    if (this.music) this.music.volume(this.settings.music * 0.55);
    if (this.amb) this.amb.volume(this.settings.ambience * 0.5);
    if (this.weatherAmb) this.weatherAmb.volume(this.settings.ambience * 0.5);
  }
}
