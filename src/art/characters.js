// Procedural 16x24 character sprite sheets: 4 directions x 9 frames.
// Frames: 0-1 idle, 2-5 walk, 6 cast wind-up, 7 cast/hold, 8 interact.
import { makeCanvas, Pix, ramp, shade, outline, mirrorInto, addSheet } from './painter.js';

export const CW = 16, CH = 24, CF = 9;
export const DIRS = ['down', 'left', 'right', 'up'];
// Hand position (for fishing rod) in cell pixel coords at frame 7 (hold) and 6 (wind-up)
export const HAND = {
  down: { 7: [8, 19], 6: [12, 6] }, left: { 7: [2, 15], 6: [10, 7] },
  right: { 7: [13, 15], 6: [5, 7] }, up: { 7: [8, 11], 6: [4, 6] }
};

function drawChar(p, ox, oy, dir, f, L) {
  const R = (x, y, w, h, c) => p.rect(ox + x, oy + y, w, h, c);
  const P = (x, y, c) => p.px(ox + x, oy + y, c);
  const sk = ramp(L.skin), hr = ramp(L.hair), sh = ramp(L.shirt), pa = ramp(L.pants), sho = L.shoes || '#4a3428';
  const bob = f === 1 || f === 3 || f === 5 ? 1 : 0;
  const walkL = f === 2, walkR = f === 4;
  const front = dir === 'down', back = dir === 'up';
  if (front || back) {
    // legs
    const ll = walkL ? -1 : 0, rl = walkR ? -1 : 0;
    R(5, 17, 2, 4 + ll, pa[2]); R(9, 17, 2, 4 + rl, pa[1]);
    R(5, 21 + ll, 2, 2, sho); R(9, 21 + rl, 2, 2, sho);
    if (L.extra === 'dress') { R(4, 16 + bob, 8, 4, sh[2]); R(4, 19 + bob, 8, 1, sh[1]); }
    // torso
    R(4, 12 + bob, 8, 6, sh[2]); R(4, 12 + bob, 1, 6, sh[3]); R(11, 12 + bob, 1, 6, sh[1]);
    R(4, 17 + bob, 8, 1, pa[1]);
    if (L.extra === 'apron' && front) { R(5, 13 + bob, 6, 6, '#f2ead8'); R(5, 13 + bob, 6, 1, '#ffffff'); }
    if (L.extra === 'coat') { R(4, 12 + bob, 8, 8, sh[2]); R(4, 12 + bob, 1, 8, sh[3]); R(11, 12 + bob, 1, 8, sh[1]); if (front) R(7, 13 + bob, 2, 6, sh[1]); }
    if (L.extra === 'scarf') R(4, 12 + bob, 8, 2, L.extraColor || '#c0453a');
    // arms
    if (f === 6) { R(2, 7 + bob, 2, 6, sh[2]); R(12, 7 + bob, 2, 6, sh[1]); R(2, 6 + bob, 2, 1, sk[2]); R(12, 6 + bob, 2, 1, sk[2]); }
    else if (f === 7 && front) { R(4, 15 + bob, 3, 2, sh[2]); R(9, 15 + bob, 3, 2, sh[1]); R(7, 17 + bob, 2, 2, sk[2]); }
    else if (f === 8 && front) { R(3, 12 + bob, 1, 5, sh[3]); R(3, 17 + bob, 1, 1, sk[2]); R(10, 15 + bob, 3, 2, sh[1]); R(8, 17 + bob, 2, 1, sk[2]); }
    else {
      const sa = walkL ? -1 : walkR ? 1 : 0;
      R(3, 12 + bob + sa, 1, 5, sh[3]); R(12, 12 + bob - sa, 1, 5, sh[1]);
      R(3, 17 + bob + sa, 1, 1, sk[2]); R(12, 17 + bob - sa, 1, 1, sk[1]);
    }
    // head
    const hy = 1 + bob;
    R(3, hy + 2, 10, 9, sk[2]); R(3, hy + 2, 1, 9, sk[3]); R(12, hy + 2, 1, 9, sk[1]);
    R(4, hy + 10, 8, 1, sk[1]);
    if (front) {
      R(5, hy + 6, 1, 2, '#2a1d2e'); R(10, hy + 6, 1, 2, '#2a1d2e'); P(5, hy + 6, '#6a5a7a'); P(10, hy + 6, '#6a5a7a');
      P(4, hy + 8, '#f0a0a0'); P(11, hy + 8, '#f0a0a0');
      R(7, hy + 9, 2, 1, shade(L.skin, -0.35));
      if (L.extra === 'glasses') { R(4, hy + 6, 3, 2, 'rgba(200,230,255,0.6)'); R(9, hy + 6, 3, 2, 'rgba(200,230,255,0.6)'); R(7, hy + 6, 2, 1, '#3a3446'); }
      if (L.extra === 'beard') { R(4, hy + 8, 8, 3, hr[2]); R(5, hy + 11, 6, 1, hr[1]); P(7, hy + 9, sk[1]); P(8, hy + 9, sk[1]); }
    }
    // hair
    const hs = L.hairStyle || 'short';
    if (hs !== 'bald') {
      R(3, hy, 10, 3, hr[2]); R(4, hy - 1, 8, 1, hr[3]); R(3, hy, 2, 1, hr[3]);
      if (front) { R(3, hy + 3, 1, 4, hr[1]); R(12, hy + 3, 1, 4, hr[1]); R(5, hy + 3, 3, 1, hr[2]); R(9, hy + 3, 1, 1, hr[1]); }
      else { R(3, hy + 3, 10, 6, hr[2]); R(3, hy + 3, 1, 6, hr[3]); R(12, hy + 3, 1, 6, hr[1]); R(5, hy + 5, 6, 1, hr[1]); }
      if (hs === 'long') { R(2, hy + 3, 2, 9, hr[2]); R(12, hy + 3, 2, 9, hr[1]); if (back) R(3, hy + 9, 10, 3, hr[2]); }
      if (hs === 'bun') { R(6, hy - 3, 4, 3, hr[2]); P(6, hy - 3, hr[3]); }
      if (hs === 'spiky') { P(4, hy - 2, hr[3]); P(7, hy - 2, hr[3]); P(10, hy - 2, hr[2]); P(12, hy - 1, hr[2]); }
      if (hs === 'braid' && back) { R(7, hy + 9, 2, 6, hr[2]); P(7, hy + 15, L.extraColor || '#c0453a'); }
    } else {
      R(3, hy + 3, 1, 3, hr[2]); R(12, hy + 3, 1, 3, hr[2]);
    }
    if (L.hat) {
      const hc = ramp(L.hat);
      if (L.hatStyle === 'cap') { R(3, hy - 1, 10, 3, hc[2]); R(4, hy - 2, 8, 1, hc[3]); if (front) R(2, hy + 2, 12, 1, hc[1]); }
      else { R(1, hy + 1, 14, 2, hc[1]); R(4, hy - 2, 8, 3, hc[2]); R(4, hy - 2, 8, 1, hc[3]); R(4, hy, 8, 1, L.hatBand || '#c0453a'); }
    }
  } else {
    // facing left (right is mirrored)
    let la = 0, ra = 0;
    if (walkL) { la = -2; ra = 2; } else if (walkR) { la = 2; ra = -2; }
    // back leg then front leg
    R(8 + ra / 2, 17, 2, 4, pa[1]); R(8 + ra / 2, 21, 3, 2, sho);
    R(6 + la / 2, 17, 2, 4, pa[2]); R(5 + la / 2, 21, 3, 2, sho);
    if (L.extra === 'dress') { R(5, 16 + bob, 6, 4, sh[2]); }
    R(5, 12 + bob, 6, 6, sh[2]); R(5, 12 + bob, 1, 6, sh[3]); R(10, 12 + bob, 1, 6, sh[1]); R(5, 17 + bob, 6, 1, pa[1]);
    if (L.extra === 'apron') R(5, 13 + bob, 2, 6, '#f2ead8');
    if (L.extra === 'coat') { R(5, 12 + bob, 6, 8, sh[2]); R(10, 12 + bob, 1, 8, sh[1]); }
    if (L.extra === 'scarf') R(5, 12 + bob, 6, 2, L.extraColor || '#c0453a');
    // arm
    if (f === 6) { R(8, 7 + bob, 2, 6, sh[1]); R(9, 6 + bob, 2, 1, sk[2]); }
    else if (f === 7 || f === 8) { R(3, 13 + bob, 5, 2, sh[2]); R(2, 14 + bob, 1, 2, sk[2]); }
    else { R(7 + (walkL ? -1 : walkR ? 1 : 0), 13 + bob, 2, 4, sh[1]); R(7 + (walkL ? -1 : walkR ? 1 : 0), 17 + bob, 2, 1, sk[2]); }
    const hy = 1 + bob;
    R(4, hy + 2, 8, 9, sk[2]); R(4, hy + 2, 1, 9, sk[3]); R(3, hy + 6, 1, 2, sk[2]);
    R(5, hy + 10, 6, 1, sk[1]);
    R(5, hy + 6, 1, 2, '#2a1d2e'); P(5, hy + 8, '#f0a0a0');
    if (L.extra === 'glasses') { R(4, hy + 6, 3, 2, 'rgba(200,230,255,0.6)'); }
    if (L.extra === 'beard') { R(4, hy + 8, 6, 3, hr[2]); }
    const hs = L.hairStyle || 'short';
    if (hs !== 'bald') {
      R(4, hy, 9, 3, hr[2]); R(5, hy - 1, 7, 1, hr[3]);
      R(9, hy + 3, 4, 6, hr[2]); R(12, hy + 3, 1, 6, hr[1]); R(4, hy + 3, 3, 1, hr[2]);
      if (hs === 'long') R(9, hy + 3, 4, 10, hr[2]);
      if (hs === 'bun') R(10, hy - 2, 4, 3, hr[2]);
      if (hs === 'spiky') { P(6, hy - 2, hr[3]); P(9, hy - 2, hr[3]); P(12, hy - 1, hr[2]); }
      if (hs === 'braid') { R(11, hy + 9, 2, 6, hr[2]); P(11, hy + 15, L.extraColor || '#c0453a'); }
    } else { R(10, hy + 3, 2, 4, hr[2]); }
    if (L.hat) {
      const hc = ramp(L.hat);
      if (L.hatStyle === 'cap') { R(4, hy - 1, 9, 3, hc[2]); R(1, hy + 2, 5, 1, hc[1]); }
      else { R(1, hy + 1, 14, 2, hc[1]); R(5, hy - 2, 7, 3, hc[2]); R(5, hy, 7, 1, L.hatBand || '#c0453a'); }
    }
  }
}

export function characterCanvas(look) {
  const [c, g] = makeCanvas(CW * CF, CH * 4);
  const p = new Pix(g);
  const order = ['down', 'left', null, 'up'];
  for (let row = 0; row < 4; row++) {
    if (row === 2) continue;
    for (let f = 0; f < CF; f++) drawChar(p, f * CW, row * CH, order[row], f, look);
  }
  // mirror left row into right row
  for (let f = 0; f < CF; f++) mirrorInto(g, c, f * CW, CH, CW, CH, f * CW, CH * 2);
  for (let row = 0; row < 4; row++) for (let f = 0; f < CF; f++) outline(g, f * CW, row * CH, CW, CH, '#22192c');
  return c;
}

export function buildCharacterSheet(scene, key, look) {
  const c = characterCanvas(look);
  addSheet(scene, key, c, CW, CH);
  // walking animations
  const A = scene.anims;
  DIRS.forEach((d, row) => {
    const base = row * CF;
    const mk = (name, frames, rate, repeat = -1) => {
      const k = `${key}_${name}_${d}`;
      if (A.exists(k)) A.remove(k);
      A.create({ key: k, frames: frames.map((fr) => ({ key, frame: base + fr })), frameRate: rate, repeat });
    };
    mk('idle', [0, 0, 0, 1, 1, 1], 3);
    mk('walk', [2, 3, 4, 5], 8);
    mk('run', [2, 3, 4, 5], 13);
  });
  return c;
}

// small portrait (head crop) as data URL for dialogue UI
export function portraitURL(sheetCanvas) {
  const [c, g] = makeCanvas(16, 15);
  g.drawImage(sheetCanvas, 0, 0, 16, 15, 0, 0, 16, 15);
  return c.toDataURL();
}

export const PLAYER_HAIR = ['#5a3a28', '#2a2230', '#d9a050', '#b8452a', '#e8e0d0', '#4a6ab0'];
export const PLAYER_SHIRT = ['#3a8ac8', '#d9534a', '#5aa04a', '#e8b040', '#8a5ab0', '#f2ead8'];
export const PLAYER_HAIRSTYLE = ['short', 'long', 'bun', 'spiky', 'braid'];
export const PLAYER_SKIN = ['#f6d0b0', '#e8b890', '#c89070', '#9a6a4a', '#6e4a34'];

export function playerLook(app) {
  return {
    skin: PLAYER_SKIN[app.skin ?? 0], hair: PLAYER_HAIR[app.hair ?? 0], hairStyle: PLAYER_HAIRSTYLE[app.style ?? 0],
    shirt: PLAYER_SHIRT[app.shirt ?? 0], pants: '#3a4a6a', shoes: '#5a3a28', extra: 'scarf', extraColor: '#e8c860'
  };
}
