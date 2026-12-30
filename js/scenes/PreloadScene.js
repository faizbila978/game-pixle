import { GAME, SHEETS } from '../config.js';

export default class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  preload() {
    const bar = this.add.rectangle(140, 135, 200, 8, 0xffd45c).setOrigin(0, 0.5).setScale(0, 1);
    this.load.on('progress', v => bar.setScale(v, 1));
    for (const [key, url] of Object.entries(SHEETS)) {
      this.load.spritesheet(key, url, { frameWidth: GAME.tile, frameHeight: GAME.tile });
    }
  }

  create() {
    Object.keys(SHEETS).filter(k => !this.textures.exists(k)).forEach(k => this.makeFallback(k));
    this.scene.start('Menu');
  }

  /** Placeholder 12x11 tile bila PNG gagal dimuat. */
  makeFallback(key) {
    const t = GAME.tile;
    const texture = this.textures.createCanvas(key, 12 * t, 11 * t);
    const c = texture.getContext();
    for (let i = 0; i < 132; i++) {
      const x = (i % 12) * t, y = Math.floor(i / 12) * t;
      c.fillStyle = `hsl(${(i * 37) % 360} 40% 45%)`;
      c.fillRect(x + 1, y + 1, t - 2, t - 2);
      texture.add(i, 0, x, y, t, t);
    }
    texture.refresh();
  }
}
