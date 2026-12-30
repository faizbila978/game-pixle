import { initTouch } from './systems/TouchControls.js';
import { GAME } from './config.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MenuScene from './scenes/MenuScene.js';
import VillageScene from './scenes/VillageScene.js';
import ForestScene from './scenes/ForestScene.js';
import DungeonScene from './scenes/DungeonScene.js';
import BattleScene from './scenes/BattleScene.js';

initTouch();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME.width,
  height: GAME.height,
  pixelArt: true,
  physics: { default: 'arcade' },
  scene: [BootScene, PreloadScene, MenuScene, VillageScene, ForestScene, DungeonScene, BattleScene]
});
