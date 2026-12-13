import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import './ui/style.css';
import Phaser from 'phaser';
import { G, loadSettings, saveGame } from './core/game.js';
import { Input } from './core/input.js';
import { AudioManager } from './core/audio.js';
import { UI } from './ui/ui.js';
import { Panels, drawMiniMap } from './ui/panels.js';
import * as QuestSys from './systems/quests.js';
const { initQuests } = QuestSys;
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { WorldScene } from './scenes/WorldScene.js';
import { FishingScene } from './scenes/FishingScene.js';
import { TravelScene } from './scenes/TravelScene.js';

// Render at device resolution so pixels can be finer on high-DPI phones.
const DPR = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));

async function start() {
  await loadSettings();
  try { await document.fonts.load('16px "Pixelify Sans"'); } catch (e) { /* ignore */ }
  Input.init();
  G.input = Input;
  G.audio = new AudioManager(G.settings);
  G.ui = new UI();
  G.ui.panels = Panels;
  Panels.drawMiniMap = drawMiniMap;
  initQuests();
  G.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#1b1f2e',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.NONE, width: Math.round(window.innerWidth * DPR), height: Math.round(window.innerHeight * DPR), zoom: 1 / DPR },
    input: { activePointers: 3 },
    fps: { target: 60 },
    scene: [BootScene, TitleScene, WorldScene, FishingScene, TravelScene]
  });
  const fit = () => { G.game.scale.resize(Math.round(window.innerWidth * DPR), Math.round(window.innerHeight * DPR)); G.game.scale.setZoom(1 / DPR); };
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 250));
  G.ui.init();
  G.audio.warmup();
  const persist = () => {
    if (G.state && G.world && G.world.scene.isActive()) { G.state.pos = [G.world.player.x, G.world.player.y]; G.state.facing = G.world.facing; saveGame(); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  window.addEventListener('pagehide', persist);
  window.__LT = G; // debug handle
  window.__LTD = { quests: QuestSys, Panels };
}
start();
