import Phaser from 'phaser';
import { G } from '../core/game.js';
import { buildCharacterSheet, portraitURL } from '../art/characters.js';
import { registerFishTextures } from '../art/fishArt.js';
import { registerIconTextures } from '../art/icons.js';
import { buildLightTexture } from '../art/objects.js';
import { makeCanvas } from '../art/painter.js';
import { FISH } from '../data/fish.js';
import { NPCS } from '../data/npcs.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    // characters
    for (const [id, n] of Object.entries(NPCS)) {
      const c = buildCharacterSheet(this, 'npc_' + id, n.look);
      G.ui.portraits[id] = portraitURL(c);
    }
    registerFishTextures(this, FISH);
    registerIconTextures(this);
    buildLightTexture(this);
    this.makeFx();
    const boot = document.getElementById('boot');
    boot.style.opacity = '0';
    setTimeout(() => boot.remove(), 650);
    this.scene.start('Title');
  }
  makeFx() {
    const mk = (key, w, h, draw) => { const [c, g] = makeCanvas(w, h); draw(g); this.textures.addCanvas(key, c); };
    mk('raindrop', 2, 8, (g) => { g.fillStyle = 'rgba(200,225,255,0.85)'; g.fillRect(1, 0, 1, 8); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(1, 6, 1, 2); });
    mk('snowflake', 3, 3, (g) => { g.fillStyle = '#ffffff'; g.fillRect(1, 0, 1, 3); g.fillRect(0, 1, 3, 1); });
    mk('dot', 2, 2, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 2, 2); });
    mk('leaf', 3, 2, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 2, 1); g.fillRect(1, 1, 2, 1); });
    mk('ripple', 12, 6, (g) => { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1; g.beginPath(); g.ellipse(6, 3, 5.5, 2.5, 0, 0, Math.PI * 2); g.stroke(); });
    mk('bobber', 5, 7, (g) => { g.fillStyle = '#22192c'; g.fillRect(1, 0, 3, 7); g.fillRect(0, 1, 5, 5); g.fillStyle = '#e8453a'; g.fillRect(1, 1, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(1, 4, 3, 2); g.fillStyle = '#ffb0a0'; g.fillRect(1, 1, 1, 1); });
    mk('dust', 3, 3, (g) => { g.fillStyle = 'rgba(230,215,180,0.9)'; g.fillRect(0, 1, 3, 1); g.fillRect(1, 0, 1, 3); });
    // fog: soft blobs
    const [c, g] = makeCanvas(256, 256);
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 256, y = Math.random() * 256, r = 30 + Math.random() * 60;
      for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) {
        const grd = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        grd.addColorStop(0, 'rgba(235,240,248,0.35)'); grd.addColorStop(1, 'rgba(235,240,248,0)');
        g.fillStyle = grd; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
    this.textures.addCanvas('fog', c);
  }
}
