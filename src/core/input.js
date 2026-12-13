// Unified keyboard + touch input. Gameplay scenes read actions from here.
const KEYMAP = {
  up: ['ArrowUp', 'w', 'W'], down: ['ArrowDown', 's', 'S'], left: ['ArrowLeft', 'a', 'A'], right: ['ArrowRight', 'd', 'D'],
  run: ['Shift'], interact: ['e', 'E', 'Enter'], fish: [' '], inventory: ['i', 'I'], journal: ['j', 'J'], map: ['m', 'M'],
  menu: ['Escape'], book: ['b', 'B', 'k', 'K'], gear: ['g', 'G'],
  slot1: ['1'], slot2: ['2'], slot3: ['3'], slot4: ['4'], slot5: ['5'], slot6: ['6'], slot7: ['7'], slot8: ['8'], slot9: ['9']
};
const keyToAction = {};
for (const [a, ks] of Object.entries(KEYMAP)) for (const k of ks) (keyToAction[k] ||= []).push(a);

export const Input = {
  held: new Set(), pressed: new Set(), released: new Set(),
  joy: { x: 0, y: 0, mag: 0 }, touchMode: false,
  init() {
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const acts = keyToAction[e.key];
      if (!acts) return;
      if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
      for (const a of acts) { if (!this.held.has(a)) this.pressed.add(a); this.held.add(a); }
    });
    window.addEventListener('keyup', (e) => {
      const acts = keyToAction[e.key];
      if (!acts) return;
      for (const a of acts) { this.held.delete(a); this.released.add(a); }
    });
    window.addEventListener('blur', () => { this.held.clear(); });
    this._touch();
  },
  _touch() {
    const joy = document.getElementById('joy'), knob = document.getElementById('joy-knob');
    let id = null, cx = 0, cy = 0;
    const R = 50;
    const move = (x, y) => {
      let dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const m = Math.min(1, d / R);
      this.joy = m < 0.18 ? { x: 0, y: 0, mag: 0 } : { x: dx / R, y: dy / R, mag: m };
    };
    joy.addEventListener('pointerdown', (e) => {
      id = e.pointerId; const r = joy.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2; joy.setPointerCapture(id); move(e.clientX, e.clientY);
    });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e.clientX, e.clientY); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; this.joy = { x: 0, y: 0, mag: 0 }; };
    joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
    const bind = (elId, action) => {
      const el = document.getElementById(elId);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('active'); this.pressed.add(action); this.held.add(action); });
      const up = (e) => { el.classList.remove('active'); this.held.delete(action); this.released.add(action); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    };
    bind('t-act', 'interact'); bind('t-fish', 'fish'); bind('t-bag', 'inventory');
  },
  axis() {
    let x = 0, y = 0;
    if (this.held.has('left')) x -= 1; if (this.held.has('right')) x += 1;
    if (this.held.has('up')) y -= 1; if (this.held.has('down')) y += 1;
    let run = this.held.has('run');
    if (this.joy.mag > 0) { x = this.joy.x; y = this.joy.y; run = this.joy.mag > 0.92; }
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x, y, run };
  },
  justPressed(a) { return this.pressed.has(a); },
  isHeld(a) { return this.held.has(a); },
  consume(a) { this.pressed.delete(a); },
  endFrame() { this.pressed.clear(); this.released.clear(); }
};
