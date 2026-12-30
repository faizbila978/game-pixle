import VillageScene from './VillageScene.js';

export default class DungeonScene extends VillageScene {
  constructor() { super('Dungeon', 'dungeon', 'Shadow Dungeon', { west: ['forest', 610] }); }

  buildMap() {
    for (let r = 0; r < 30; r++) {
      for (let c = 0; c < 40; c++) {
        const wall = r < 12 || r > 21 || c === 39 || (c === 0 && (r < 14 || r > 19));
        this.put(c, r, wall ? 40 : 48, wall, 'dungeon');
      }
    }
    for (let c = 4; c < 38; c += 7) {
      const glow = this.add.circle(c * 16 + 8, 12 * 16 + 4, 14, 0xffa030, 0.4).setDepth(500);
      this.tweens.add({ targets: glow, alpha: 0.15, scale: 1.3, duration: 400, yoyo: true, repeat: -1 });
    }
    this.foes([['skeleton', 12, 15], ['skeleton', 21, 19], ['knight', 35, 16]]);
  }
}
