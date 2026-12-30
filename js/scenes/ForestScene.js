import VillageScene from './VillageScene.js';

export default class ForestScene extends VillageScene {
  constructor() {
    super('Forest', 'forest', 'Whispering Forest', { west: ['village', 610], east: ['dungeon', 30] });
  }

  buildMap() {
    this.ground(c => 0, r => r === 16 || r === 17);
    this.border();
    for (let i = 0; i < 70; i++) {
      const c = 3 + (i * 11) % 34, r = 3 + (i * 7) % 23;
      if (r < 13 || r > 19) this.tree(c, r);
    }
    this.foes([['slime', 9, 16], ['slime', 16, 14], ['slime', 22, 18], ['goblin', 28, 15], ['goblin', 34, 18]]);
  }
}
