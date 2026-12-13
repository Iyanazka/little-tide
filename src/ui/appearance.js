// Shared character customizer (new game + wardrobe).
import { characterCanvas, playerLook, PLAYER_HAIR, PLAYER_SHIRT, PLAYER_PANTS, PLAYER_EYES, PLAYER_HAIRSTYLE, PLAYER_SKIN, PLAYER_GENDER, PLAYER_OUTFIT, PLAYER_ACC } from '../art/characters.js';
import { G } from '../core/game.js';
import { tr } from '../core/i18n.js';

const LABEL = {
  boy: 'Boy', girl: 'Girl', neutral: 'Neutral', tee: 'T-shirt', hoodie: 'Hoodie', overalls: 'Overalls', jacket: 'Jacket', sailor: 'Sailor', dress: 'Dress',
  none: 'None', scarf: 'Scarf', glasses: 'Glasses', cap: 'Cap', beanie: 'Beanie', sunhat: 'Sun hat', flower: 'Flower', bandana: 'Bandana', earrings: 'Earrings',
  short: 'Short', long: 'Long', bun: 'Bun', spiky: 'Spiky', braid: 'Braid', curly: 'Curly', bob: 'Bob', bald: 'Bald'
};

export function appearanceEditor(root, app, onChange) {
  const defaults = { gender: 0, skin: 0, eye: 0, hair: 0, style: 0, outfit: 0, shirt: 0, pants: 0, acc: 1 };
  for (const [k, v] of Object.entries(defaults)) if (app[k] === undefined) app[k] = v;
  let dir = 0, frame = 0, anim;
  const swatches = (k, arr) => `<span class="sw">${arr.map((c, i) => `<b style="background:${c}" data-k="${k}" data-i="${i}" class="${app[k] === i ? 'on' : ''}"></b>`).join('')}</span>`;
  const choices = (k, arr) => `<span class="chips">${arr.map((v, i) => `<button class="btn sm ${app[k] === i ? 'blue' : 'ghost'}" data-k="${k}" data-i="${i}">${tr(LABEL[v] || v)}</button>`).join('')}</span>`;
  const render = () => {
    root.innerHTML = `<div class="appear">
      <div class="appear-prev"><canvas class="preview" width="20" height="26"></canvas>
        <div style="display:flex;gap:4px;justify-content:center"><button class="btn sm ghost" data-rot="-1">&lt;</button><button class="btn sm ghost" data-rot="1">&gt;</button></div></div>
      <div class="opts">
        <div class="optrow"><span>${tr('Body')}</span>${choices('gender', PLAYER_GENDER)}</div>
        <div class="optrow"><span>${tr('Skin')}</span>${swatches('skin', PLAYER_SKIN)}</div>
        <div class="optrow"><span>${tr('Eyes')}</span>${swatches('eye', PLAYER_EYES)}</div>
        <div class="optrow"><span>${tr('Hair')}</span>${swatches('hair', PLAYER_HAIR)}</div>
        <div class="optrow"><span>${tr('Hair style')}</span>${choices('style', PLAYER_HAIRSTYLE)}</div>
        <div class="optrow"><span>${tr('Outfit')}</span>${choices('outfit', PLAYER_OUTFIT)}</div>
        <div class="optrow"><span>${tr('Top colour')}</span>${swatches('shirt', PLAYER_SHIRT)}</div>
        <div class="optrow"><span>${tr('Bottoms')}</span>${swatches('pants', PLAYER_PANTS)}</div>
        <div class="optrow"><span>${tr('Accessory')}</span>${choices('acc', PLAYER_ACC)}</div>
      </div></div>`;
    const cv = root.querySelector('canvas');
    const sheet = characterCanvas(playerLook(app));
    const paint = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, 20, 26); g.drawImage(sheet, frame * 20, dir * 26, 20, 26, 0, 0, 20, 26); };
    clearInterval(anim);
    anim = setInterval(() => { if (!document.body.contains(cv)) return clearInterval(anim); frame = frame >= 5 ? 2 : frame + 1; paint(); }, 170);
    paint();
    root.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { app[b.dataset.k] = +b.dataset.i; G.audio.sfx('click'); render(); onChange?.(); });
    root.querySelectorAll('[data-rot]').forEach((b) => b.onclick = () => { dir = (dir + +b.dataset.rot + 4) % 4; paint(); });
  };
  render();
  return () => clearInterval(anim);
}
