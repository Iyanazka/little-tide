// Procedural 20x32 character sprite sheets: 4 directions x 9 frames, detailed shading.
// Frames: 0-1 idle (breathing), 2-5 walk, 6 cast wind-up, 7 cast/hold, 8 interact.
import { makeCanvas, Pix, ramp, shade, mix, outline, mirrorInto, addSheet } from './painter.js';

export const CW = 20, CH = 26, CF = 10;
export const DIRS = ['down', 'left', 'right', 'up'];
// Hand position in cell pixels (frame 7 = holding rod, frame 6 = wind-up)
export const HAND = {
  down: { 7: [10, 19], 6: [16, 5] }, left: { 7: [2, 16], 6: [12, 5] },
  right: { 7: [17, 16], 6: [7, 5] }, up: { 7: [10, 14], 6: [4, 5] }
};

function drawChar(p, ox, oy, dir, f, L) {
  const blink = f === 9; if (blink) f = 0;
  const R = (x, y, w, h, c) => { if (w > 0 && h > 0) p.rect(ox + x, oy + y, w, h, c); };
  const P = (x, y, c) => p.px(ox + x, oy + y, c);
  const sk = ramp(L.skin), hr = ramp(L.hair), sh = ramp(L.shirt), pa = ramp(L.pants || '#3a4a6a');
  const shoe = ramp(L.shoes || '#5a3a28');
  const eye = L.eye || '#2a2240';
  const bob = f === 1 || f === 3 || f === 5 ? 1 : 0;
  const wl = f === 2, wr = f === 4;
  const hs = L.hairStyle || 'short';
  const front = dir === 'down', back = dir === 'up', side = !front && !back;
  const hy = 2 + bob;               // head top
  const ty = 13 + bob;              // torso top
  const coat = L.extra === 'coat', dress = L.extra === 'dress';
  const tb = coat ? 7 : 6;
  const belt = !coat && !dress;

  if (!side) {
    // ---- legs & shoes ----
    const ll = wl ? 1 : 0, rl = wr ? 1 : 0;
    R(6, 19, 4, 3 - ll, pa[2]); R(6, 19, 1, 3 - ll, pa[3]);
    R(10, 19, 4, 3 - rl, pa[1]); R(13, 19, 1, 3 - rl, pa[0]); R(9, 19, 1, 2, pa[0]);
    R(5, 22 - ll, 5, 2, shoe[2]); R(5, 24 - ll, 5, 1, shoe[0]); R(6, 22 - ll, 2, 1, shoe[4]);
    R(10, 22 - rl, 5, 2, shoe[1]); R(10, 24 - rl, 5, 1, shoe[0]); R(11, 22 - rl, 2, 1, shoe[3]);
    if (dress) { R(5, ty + 4, 10, 5, sh[2]); R(5, ty + 4, 2, 5, sh[3]); R(13, ty + 4, 2, 5, sh[1]); R(5, ty + 8, 10, 1, sh[0]); }
    // ---- torso ----
    R(5, ty, 10, tb, sh[2]); R(5, ty, 2, tb, sh[3]); R(13, ty, 2, tb, sh[1]); R(14, ty, 1, tb, sh[0]);
    R(7, ty + 2, 1, tb - 3, sh[1]);
    if (front) { if (coat) { R(9, ty + 1, 2, tb - 1, sh[0]); P(8, ty + 3, '#e8c860'); P(8, ty + 5, '#e8c860'); } else { R(8, ty, 4, 1, sh[4]); P(9, ty + 1, sh[0]); P(10, ty + 1, sh[0]); } }
    if (belt) { R(5, ty + 5, 10, 1, shade(L.pants || '#3a4a6a', -0.35)); if (front) R(9, ty + 5, 2, 1, '#e0c060'); }
    if (L.extra === 'apron' && front) { R(6, ty + 1, 8, 7, '#f4eedc'); R(6, ty + 1, 8, 1, '#ffffff'); R(8, ty + 3, 4, 2, '#e8e0c8'); }
    if (L.extra === 'scarf') { const sc = ramp(L.extraColor || '#c0453a'); R(5, ty, 10, 2, sc[2]); R(5, ty, 10, 1, sc[3]); if (front) { R(12, ty + 2, 2, 3, sc[1]); P(12, ty + 5, sc[0]); } }
    if (L.outfit === 'hoodie') { R(5, ty, 10, 1, sh[1]); if (front) { P(8, ty + 1, '#f4f0e8'); P(11, ty + 1, '#f4f0e8'); R(7, ty + 3, 6, 2, sh[1]); R(7, ty + 3, 6, 1, sh[3]); } else { R(6, ty - 1, 8, 3, sh[1]); R(7, ty, 6, 1, sh[0]); } }
    if (L.outfit === 'overalls') { const ov = ramp(L.pants || '#3a6ab0'); if (front) { R(7, ty + 2, 6, 4, ov[2]); R(7, ty + 2, 6, 1, ov[3]); R(7, ty, 1, 2, ov[1]); R(12, ty, 1, 2, ov[1]); P(7, ty + 2, '#e0c060'); P(12, ty + 2, '#e0c060'); } else { R(7, ty, 1, 6, ov[1]); R(12, ty, 1, 6, ov[1]); R(6, ty + 3, 8, 3, ov[2]); } }
    if (L.outfit === 'jacket' && front) { R(9, ty, 2, tb, '#f4f0e8'); R(8, ty, 1, tb, sh[0]); R(11, ty, 1, tb, sh[0]); }
    if (L.outfit === 'sailor') { const cl = ramp(L.accent || '#2a4a8a'); R(5, ty, 10, 2, cl[2]); if (front) { R(8, ty + 2, 4, 1, cl[2]); R(9, ty + 3, 2, 1, '#e0453a'); } else R(5, ty, 10, 3, cl[2]); }
    // ---- arms ----
    if (f === 6) { R(3, hy + 5, 2, 8, sh[3]); R(15, hy + 5, 2, 8, sh[1]); R(3, hy + 3, 2, 2, sk[2]); R(15, hy + 3, 2, 2, sk[1]); }
    else if (f === 7 && front) { R(4, ty + 1, 2, 3, sh[3]); R(14, ty + 1, 2, 3, sh[1]); R(5, ty + 3, 3, 2, sh[2]); R(12, ty + 3, 3, 2, sh[1]); R(8, ty + 5, 4, 2, sk[2]); }
    else if (f === 8 && front) { R(3, ty + 1, 2, 5, sh[3]); R(3, ty + 6, 2, 2, sk[2]); R(14, ty + 1, 2, 3, sh[1]); R(13, ty + 3, 3, 2, sh[1]); R(12, ty + 5, 3, 2, sk[2]); }
    else {
      const sa = wl ? -1 : wr ? 1 : 0;
      R(3, ty + 1 + sa, 2, 5, sh[3]); R(3, ty + 1 + sa, 1, 5, sh[4]); R(3, ty + 6 + sa, 2, 2, sk[2]);
      R(15, ty + 1 - sa, 2, 5, sh[1]); R(16, ty + 1 - sa, 1, 5, sh[0]); R(15, ty + 6 - sa, 2, 2, sk[1]);
    }
    // ---- head (chibi: big round head) ----
    R(4, hy + 2, 12, 8, sk[2]); R(5, hy + 1, 10, 1, sk[2]); R(5, hy + 10, 10, 1, sk[1]);
    R(4, hy + 2, 1, 8, sk[3]); R(15, hy + 2, 1, 8, sk[1]); R(5, hy + 9, 10, 1, sk[1]);
    R(3, hy + 5, 1, 3, sk[1]); R(16, hy + 5, 1, 3, sk[0]);
    if (front) {
      if (blink) { R(6, hy + 6, 2, 1, eye); R(12, hy + 6, 2, 1, eye); }
      else { R(6, hy + 5, 2, 2, eye); R(12, hy + 5, 2, 2, eye); P(6, hy + 5, '#ffffff'); P(12, hy + 5, '#ffffff'); P(7, hy + 6, mix(eye, '#7a9ae0', 0.45)); P(13, hy + 6, mix(eye, '#7a9ae0', 0.45)); }
      if (L.lashes) { P(5, hy + 4, eye); P(14, hy + 4, eye); }
      R(6, hy + 4, 2, 1, hr[0]); R(12, hy + 4, 2, 1, hr[0]);
      R(5, hy + 7, 2, 1, '#f2a0a0'); R(13, hy + 7, 2, 1, '#f2a0a0');
      R(9, hy + 8, 2, 1, L.lashes ? '#d86a7a' : sk[0]);
      if (L.acc === 'earrings') { P(3, hy + 7, '#f0c040'); P(16, hy + 7, '#f0c040'); }
      if (L.extra === 'glasses' || L.glasses) { R(5, hy + 5, 4, 2, 'rgba(210,235,255,0.55)'); R(11, hy + 5, 4, 2, 'rgba(210,235,255,0.55)'); R(5, hy + 5, 4, 1, '#3a3446'); R(11, hy + 5, 4, 1, '#3a3446'); R(9, hy + 5, 2, 1, '#3a3446'); }
      if (L.extra === 'beard') { R(5, hy + 7, 10, 4, hr[2]); R(6, hy + 11, 8, 1, hr[1]); R(5, hy + 7, 1, 3, hr[3]); R(8, hy + 8, 4, 1, sk[0]); }
    }
    // ---- hair ----
    if (hs !== 'bald') {
      R(4, hy - 1, 12, 4, hr[2]); R(5, hy - 2, 10, 1, hr[2]); R(3, hy + 1, 1, 4, hr[1]); R(16, hy + 1, 1, 4, hr[0]);
      R(6, hy - 1, 5, 1, hr[4]); R(5, hy, 3, 1, hr[3]); R(13, hy, 2, 1, hr[1]);
      if (front) {
        R(4, hy + 3, 2, 2, hr[2]); R(14, hy + 3, 2, 2, hr[1]);
        R(6, hy + 3, 4, 1, hr[2]); R(10, hy + 3, 3, 1, hr[1]); P(7, hy + 4, hr[2]); P(11, hy + 4, hr[1]);
        if (hs === 'spiky') { P(5, hy - 3, hr[3]); P(8, hy - 3, hr[3]); P(11, hy - 3, hr[2]); P(14, hy - 2, hr[2]); }
      } else {
        R(4, hy + 3, 12, 7, hr[2]); R(4, hy + 3, 2, 7, hr[3]); R(14, hy + 3, 2, 7, hr[1]);
        for (let x = 6; x < 14; x += 3) R(x, hy + 5, 1, 4, hr[1]);
        if (hs === 'spiky') { P(5, hy - 3, hr[3]); P(9, hy - 3, hr[3]); P(13, hy - 3, hr[2]); }
      }
      if (hs === 'long') { R(2, hy + 3, 2, 10, hr[2]); R(16, hy + 3, 2, 10, hr[1]); R(2, hy + 3, 1, 10, hr[3]); if (back) R(4, hy + 10, 12, 3, hr[2]); }
      if (hs === 'bun') { if (back) { R(7, hy + 4, 6, 4, hr[2]); R(8, hy + 4, 3, 1, hr[4]); } else { R(6, hy - 3, 8, 2, hr[2]); R(7, hy - 3, 3, 1, hr[4]); } }
      if (hs === 'braid') { if (back) { R(9, hy + 10, 2, 7, hr[2]); for (let y = 11; y < 17; y += 2) P(9, hy + y, hr[1]); R(9, hy + 17, 2, 1, L.extraColor || '#c0453a'); } else { R(15, hy + 3, 2, 8, hr[1]); R(15, hy + 11, 2, 1, L.extraColor || '#c0453a'); } }
      if (hs === 'curly') { for (let x = 3; x <= 16; x += 2) P(x, hy - 2 + (x % 4 === 1 ? 0 : 1), hr[3]); R(3, hy + 3, 2, 5, hr[2]); R(15, hy + 3, 2, 5, hr[1]); }
      if (hs === 'bob') { R(3, hy + 2, 2, 8, hr[2]); R(15, hy + 2, 2, 8, hr[1]); R(3, hy + 9, 3, 1, hr[1]); R(14, hy + 9, 3, 1, hr[0]); }
    } else { R(4, hy + 3, 1, 3, hr[2]); R(15, hy + 3, 1, 3, hr[1]); P(7, hy + 1, sk[4]); if (back) R(5, hy + 5, 10, 2, hr[2]); }
    if (L.acc === 'flower') { const fx = front ? 14 : 4; P(fx, hy - 1, '#f293b0'); P(fx + 1, hy, '#f293b0'); P(fx - 1, hy, '#f293b0'); P(fx, hy + 1, '#f293b0'); P(fx, hy, '#fff2a0'); }
    if (L.acc === 'bandana') { const bc = ramp(L.accent || '#d9453a'); R(4, hy + 1, 12, 2, bc[2]); R(4, hy + 1, 12, 1, bc[3]); if (back) R(9, hy + 3, 2, 3, bc[1]); }
    if (L.hat) {
      const hc = ramp(L.hat);
      if (L.hatStyle === 'cap') { R(4, hy - 2, 12, 4, hc[2]); R(5, hy - 3, 10, 1, hc[3]); R(6, hy - 2, 3, 1, hc[4]); if (front) R(3, hy + 2, 14, 1, hc[0]); }
      else if (L.hatStyle === 'beanie') { R(4, hy - 3, 12, 5, hc[2]); R(4, hy + 1, 12, 1, hc[1]); for (let x = 5; x < 16; x += 2) P(x, hy, hc[3]); R(9, hy - 4, 2, 1, hc[4]); }
      else { R(1, hy + 1, 18, 2, hc[1]); R(1, hy + 2, 18, 1, hc[0]); R(5, hy - 3, 10, 4, hc[2]); R(5, hy - 3, 10, 1, hc[3]); R(5, hy, 10, 1, L.hatBand || '#c0453a'); }
    }
  } else {
    // ================= side (left; right is mirrored) =================
    let la = 0, ra = 0;
    if (wl) { la = -2; ra = 2; } else if (wr) { la = 2; ra = -2; }
    R(9 + ra / 2, 19, 3, 3, pa[1]); R(9 + ra / 2, 22, 4, 2, shoe[1]); R(9 + ra / 2, 24, 4, 1, shoe[0]);
    R(7 + la / 2, 19, 3, 3, pa[2]); R(7 + la / 2, 19, 1, 3, pa[3]); R(5 + la / 2, 22, 5, 2, shoe[2]); R(5 + la / 2, 24, 5, 1, shoe[0]); R(6 + la / 2, 22, 2, 1, shoe[4]);
    if (dress) { R(6, ty + 4, 8, 5, sh[2]); R(6, ty + 4, 2, 5, sh[3]); R(6, ty + 8, 8, 1, sh[0]); }
    R(6, ty, 8, tb, sh[2]); R(6, ty, 2, tb, sh[3]); R(12, ty, 2, tb, sh[1]);
    if (belt) R(6, ty + 5, 8, 1, shade(L.pants || '#3a4a6a', -0.35));
    if (L.extra === 'apron') { R(6, ty + 1, 3, 7, '#f4eedc'); R(6, ty + 1, 1, 7, '#ffffff'); }
    if (L.extra === 'scarf') { const sc = ramp(L.extraColor || '#c0453a'); R(6, ty, 8, 2, sc[2]); R(12, ty + 2, 2, 3, sc[1]); }
    if (L.outfit === 'hoodie') { R(10, ty - 1, 5, 3, sh[1]); R(11, ty, 3, 1, sh[0]); }
    if (L.outfit === 'overalls') { const ov = ramp(L.pants || '#3a6ab0'); R(6, ty + 2, 6, 4, ov[2]); R(9, ty, 1, 2, ov[1]); }
    if (L.outfit === 'jacket') R(6, ty, 1, tb, '#f4f0e8');
    if (L.outfit === 'sailor') { const cl = ramp(L.accent || '#2a4a8a'); R(9, ty, 5, 3, cl[2]); }
    if (f === 6) { R(10, hy + 5, 3, 8, sh[1]); R(11, hy + 3, 2, 2, sk[2]); }
    else if (f === 7 || f === 8) { R(3, ty + 2, 7, 2, sh[2]); R(3, ty + 2, 7, 1, sh[3]); R(1, ty + 2, 2, 3, sk[2]); }
    else { const s = wl ? -2 : wr ? 2 : 0; R(9 + s / 2, ty + 1, 3, 5, sh[1]); R(9 + s / 2, ty + 1, 1, 5, sh[2]); R(9 + s / 2, ty + 6, 3, 2, sk[1]); }
    R(5, hy + 2, 10, 8, sk[2]); R(6, hy + 1, 8, 1, sk[2]); R(6, hy + 10, 8, 1, sk[1]);
    R(5, hy + 2, 1, 8, sk[3]); R(4, hy + 6, 1, 2, sk[2]); P(4, hy + 7, sk[1]);
    if (blink) R(6, hy + 6, 2, 1, eye); else { R(6, hy + 5, 2, 2, eye); P(6, hy + 5, '#ffffff'); }
    R(6, hy + 4, 2, 1, hr[0]); R(6, hy + 7, 2, 1, '#f2a0a0'); P(6, hy + 8, sk[0]);
    R(11, hy + 5, 2, 3, sk[1]); P(11, hy + 6, sk[0]);
    if (L.lashes) P(5, hy + 4, eye);
    if (L.extra === 'glasses' || L.glasses) { R(5, hy + 5, 4, 2, 'rgba(210,235,255,0.55)'); R(5, hy + 5, 4, 1, '#3a3446'); R(9, hy + 5, 3, 1, '#3a3446'); }
    if (L.extra === 'beard') { R(5, hy + 7, 7, 4, hr[2]); R(5, hy + 7, 1, 3, hr[3]); }
    if (hs !== 'bald') {
      R(5, hy - 1, 11, 4, hr[2]); R(6, hy - 2, 9, 1, hr[2]); R(7, hy - 1, 5, 1, hr[4]);
      R(11, hy + 3, 5, 6, hr[2]); R(15, hy + 3, 1, 6, hr[0]); R(12, hy + 4, 1, 4, hr[1]);
      R(5, hy + 3, 4, 1, hr[2]);
      if (hs === 'long') { R(11, hy + 3, 5, 11, hr[2]); R(15, hy + 3, 1, 11, hr[0]); }
      if (hs === 'bun') { R(13, hy - 2, 4, 4, hr[2]); P(14, hy - 2, hr[4]); }
      if (hs === 'spiky') { P(7, hy - 3, hr[3]); P(10, hy - 3, hr[3]); P(13, hy - 2, hr[2]); P(16, hy, hr[2]); }
      if (hs === 'braid') { R(13, hy + 9, 2, 7, hr[2]); R(13, hy + 16, 2, 1, L.extraColor || '#c0453a'); }
      if (hs === 'curly') { for (let x = 5; x <= 16; x += 2) P(x, hy - 2, hr[3]); R(15, hy + 3, 2, 5, hr[1]); }
      if (hs === 'bob') { R(11, hy + 3, 6, 7, hr[2]); R(15, hy + 9, 2, 1, hr[0]); }
    } else R(12, hy + 3, 3, 3, hr[2]);
    if (L.acc === 'flower') { P(13, hy - 1, '#f293b0'); P(14, hy, '#f293b0'); P(12, hy, '#f293b0'); P(13, hy + 1, '#f293b0'); P(13, hy, '#fff2a0'); }
    if (L.acc === 'bandana') { const bc = ramp(L.accent || '#d9453a'); R(5, hy + 1, 11, 2, bc[2]); R(15, hy + 3, 2, 3, bc[1]); }
    if (L.acc === 'earrings') P(12, hy + 8, '#f0c040');
    if (L.hat) {
      const hc = ramp(L.hat);
      if (L.hatStyle === 'cap') { R(5, hy - 2, 11, 4, hc[2]); R(6, hy - 3, 9, 1, hc[3]); R(1, hy + 2, 6, 1, hc[0]); }
      else if (L.hatStyle === 'beanie') { R(5, hy - 3, 11, 5, hc[2]); R(5, hy + 1, 11, 1, hc[1]); R(10, hy - 4, 2, 1, hc[4]); }
      else { R(1, hy + 1, 18, 2, hc[1]); R(6, hy - 3, 9, 4, hc[2]); R(6, hy, 9, 1, L.hatBand || '#c0453a'); }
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
  for (let f = 0; f < CF; f++) mirrorInto(g, c, f * CW, CH, CW, CH, f * CW, CH * 2);
  for (let row = 0; row < 4; row++) for (let f = 0; f < CF; f++) outline(g, f * CW, row * CH, CW, CH, '#24182c');
  return c;
}

export function buildCharacterSheet(scene, key, look) {
  const c = characterCanvas(look);
  addSheet(scene, key, c, CW, CH);
  const A = scene.anims;
  DIRS.forEach((d, row) => {
    const base = row * CF;
    const mk = (name, frames, rate) => {
      const k = `${key}_${name}_${d}`;
      if (A.exists(k)) A.remove(k);
      A.create({ key: k, frames: frames.map((fr) => ({ key, frame: base + fr })), frameRate: rate, repeat: -1 });
    };
    mk('idle', [0, 0, 0, 1, 1, 1, 0, 0, 9, 0, 1, 1], 4);
    mk('walk', [2, 3, 4, 5], 8);
    mk('run', [2, 3, 4, 5], 13);
  });
  return c;
}

export function portraitURL(sheetCanvas) {
  const [c, g] = makeCanvas(20, 18);
  g.drawImage(sheetCanvas, 0, 0, 20, 18, 0, 0, 20, 18);
  return c.toDataURL();
}

export const PLAYER_HAIR = ['#5a3a28', '#2a2230', '#d9a050', '#b8452a', '#e8e0d0', '#4a6ab0', '#c86a9a', '#5aa070'];
export const PLAYER_SHIRT = ['#3a8ac8', '#d9534a', '#5aa04a', '#e8b040', '#8a5ab0', '#f2ead8', '#2a3a5a', '#e07aa0'];
export const PLAYER_PANTS = ['#3a4a6a', '#5a4a3a', '#2a2a30', '#6a8ab0', '#8a5a4a', '#4a6a4a'];
export const PLAYER_EYES = ['#2a2a48', '#3a6ab0', '#5a8a3a', '#7a4a2a', '#6a4a8a'];
export const PLAYER_HAIRSTYLE = ['short', 'long', 'bun', 'spiky', 'braid', 'curly', 'bob', 'bald'];
export const PLAYER_SKIN = ['#f6d0b0', '#e8b890', '#c89070', '#9a6a4a', '#6e4a34'];
export const PLAYER_GENDER = ['boy', 'girl', 'neutral'];
export const PLAYER_OUTFIT = ['tee', 'hoodie', 'overalls', 'jacket', 'sailor', 'dress'];
export const PLAYER_ACC = ['none', 'scarf', 'glasses', 'cap', 'beanie', 'sunhat', 'flower', 'bandana', 'earrings'];

export function playerLook(app) {
  const acc = PLAYER_ACC[app.acc ?? 1];
  const outfit = PLAYER_OUTFIT[app.outfit ?? 0];
  const L = {
    skin: PLAYER_SKIN[app.skin ?? 0], hair: PLAYER_HAIR[app.hair ?? 0], hairStyle: PLAYER_HAIRSTYLE[app.style ?? 0],
    shirt: PLAYER_SHIRT[app.shirt ?? 0], pants: PLAYER_PANTS[app.pants ?? 0], shoes: '#5a3a28', eye: PLAYER_EYES[app.eye ?? 0],
    lashes: (app.gender ?? 0) === 1, outfit, acc, accent: '#2a4a8a'
  };
  if (outfit === 'dress') L.extra = 'dress';
  if (acc === 'scarf') { L.extra = L.extra || 'scarf'; L.extraColor = '#e8c860'; }
  if (acc === 'glasses') L.glasses = true;
  if (acc === 'cap') { L.hat = PLAYER_SHIRT[(app.shirt ?? 0 + 3) % PLAYER_SHIRT.length]; L.hatStyle = 'cap'; }
  if (acc === 'beanie') { L.hat = '#c0453a'; L.hatStyle = 'beanie'; }
  if (acc === 'sunhat') { L.hat = '#e8d090'; L.hatStyle = 'wide'; L.hatBand = '#e07aa0'; }
  return L;
}
