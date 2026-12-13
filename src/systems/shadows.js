// Dynamic cast shadows: every standing object and character casts a soft shadow whose
// direction and length follow the sun, and whose strength follows the weather.
import Phaser from 'phaser';
import { G } from '../core/game.js';
import { effectiveWeather, period } from '../core/clock.js';
import { OBJ } from '../art/objects.js';

const STRENGTH = { sunny: 0.2, cloudy: 0.08, rain: 0.03, storm: 0.02, fog: 0.03 };

export class Shadows {
  constructor(scene, sprites) {
    this.scene = scene; this.list = []; this.indoor = scene.mapId === 'home';
    if (this.indoor) return;
    for (const s of sprites) {
      const o = OBJ[s.obData.type];
      if (!o || o.flat || !o.block || o.h < 14) continue;
      this.add(s, false);
    }
  }
  add(src, dynamic) {
    if (this.indoor) return null;
    const sh = this.scene.add.image(src.x, src.y, src.texture.key, src.frame.name).setOrigin(0.5, 1)
      .setTintFill(0x1a1030).setDepth(-13).setAlpha(0);
    const e = { src, sh, dynamic };
    this.list.push(e);
    return e;
  }
  update() {
    if (this.indoor) return;
    const S = G.state, m = S.time.min % 1440, w = effectiveWeather(S, this.scene.mapId);
    const day = m >= 360 && m <= 1200;
    // sun travels from east (morning) to west (evening): angle and length change through the day
    const t = Phaser.Math.Clamp((m - 360) / 840, 0, 1);
    const angle = -55 + t * 110;                 // degrees, shadow leans away from the sun
    const len = 0.3 + Math.abs(t - 0.5) * 0.5;  // long at dawn/dusk, short at noon
    let a = day ? (STRENGTH[w] ?? 0.2) * (0.75 + Math.abs(t - 0.5) * 0.4) : (period(S.time.min) === 'night' && (w === 'sunny' || w === 'cloudy') ? 0.04 : 0);
    if (m > 1140 && m <= 1200) a *= (1200 - m) / 60;
    if (m >= 360 && m < 420) a *= (m - 360) / 60;
    const v = this.scene.cameras.main.worldView;
    for (const e of this.list) {
      const s = e.src;
      if (!s.active) { e.sh.destroy(); continue; }
      if (s.x < v.x - 80 || s.x > v.right + 80 || s.y < v.y - 40 || s.y > v.bottom + 140) { e.sh.setVisible(false); continue; }
      e.sh.setVisible(a > 0.01 && s.visible && s.alpha > 0.5);
      if (e.dynamic) e.sh.setTexture(s.texture.key, s.frame.name).setFlipX(s.flipX);
      e.sh.setPosition(s.x, s.y - 1).setAngle(angle).setScale(1, -len).setAlpha(a * (s.alpha ?? 1));
    }
    this.list = this.list.filter((e) => e.src.active);
  }
}
