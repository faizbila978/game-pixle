import Player from '../entities/Player.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { MONSTERS } from '../data/monsters.js';
import { addAtmosphere } from '../systems/AtmosphereSystem.js';
import { showHud, showPanel } from '../systems/OverlaySystem.js';

const COLS = 40, ROWS = 30, T = 16;

export default class VillageScene extends Phaser.Scene {
  constructor(key = 'Village', map = 'village', title = 'Desa Eldoria', exits = { east: ['forest', 30] }) {
    super(key);
    Object.assign(this, { map, title, exits });
  }

  create(data) {
    this.saveData = data;
    this.leaving = false;
    data.map = this.map;
    data.defeated ??= [];
    data.player.bag ??= { small: 3 };
    this.foeList = [];
    this.facing = { x: this.map === 'village' ? 1 : 1, y: 0 };
    if (!this.textures.exists('dot')) {
      const g = this.make.graphics({ add: false }).fillStyle(0xffffff).fillRect(0, 0, 4, 4);
      g.generateTexture('dot', 4, 4);
      g.destroy();
    }
    if (this.map === 'village') {
      data.defeated = [];
      data.player.hp = data.player.maxHp;
      data.player.mp = data.player.maxMp;
    }
    this.solids = this.physics.add.staticGroup();
    this.buildMap();
    const start = data.position ?? { x: 320, y: 270 };
    this.player = new Player(this, start.x, start.y);
    this.physics.add.collider(this.player, this.solids);
    this.physics.world.setBounds(0, 0, COLS * T, ROWS * T);
    this.cameras.main.setBounds(0, 0, COLS * T, ROWS * T)
      .startFollow(this.player, true, 0.12, 0.12).fadeIn(400);
    this.cameras.main.setZoom(2);
    this.physics.resume();
    addAtmosphere(this, this.map);
    this.panelOpen = false;
    showHud(`${this.title} (v5)`, data.player);
    this.input.keyboard.on('keydown-I', () => this.panelOpen ? this.closePanel() : this.openPanel(false));
    this.input.keyboard.on('keydown-E', () => {
      if (this.merchant && Phaser.Math.Distance.BetweenPoints(this.player, this.merchant) < 40) this.openPanel(true);
    });
    this.input.keyboard.on('keydown-SPACE', () => this.shoot());
    this.events.once('shutdown', () => { document.getElementById('ui').innerHTML = ''; });
    this.input.keyboard.on('keydown-ESC', () => { this.save(); this.scene.start('Menu'); });
    this.time.addEvent({ delay: 2000, loop: true, callback: () => this.save() });
    this.events.once('shutdown', () => this.input.keyboard.clearCaptures());
  }

  /** Monster berpatroli; menyentuhnya memulai pertarungan. */
  foes(list) {
    list.forEach(([type, c, r], i) => {
      const id = `${this.map}-${i}`;
      if (this.saveData.defeated.includes(id)) return;
      const m = MONSTERS[type];
      const foe = this.physics.add.sprite(c * T, r * T, 'dungeon', m.frame).setDepth(r * T);
      if (m.tint) foe.setTint(m.tint).setScale(1.5);
      this.tweens.add({ targets: foe, x: foe.x + (m.boss ? 0 : 32), duration: 1800, yoyo: true, repeat: -1 });
      const skip = this.saveData.fled === id ? 3000 : 500;
      const readyAt = this.time.now + skip;
      foe.readyAt = readyAt;
      foe.info = { id, type };
      this.foeList.push(foe);
      this.time.delayedCall(0, () => this.physics.add.overlap(this.player, foe, () => {
        if (this.time.now >= readyAt) this.battle({ id, type });
      }));
    });
  }

  battle(info) {
    if (this.leaving) return;
    this.leaving = true;
    this.save();
    this.scene.start('Battle', { data: this.saveData, foe: info });
  }

  /** Tembakan sihir: kena monster = pertarungan dimulai dengan damage awal. */
  shoot() {
    const p = this.saveData.player;
    if (this.panelOpen || this.leaving || p.mp < 5) return;
    p.mp -= 5;
    showHud(`${this.title} (v5)`, p);
    const bolt = this.physics.add.sprite(this.player.x, this.player.y, 'dot').setTint(0x66e0ff).setScale(2).setDepth(9000);
    bolt.setVelocity(this.facing.x * 220, this.facing.y * 220);
    const trail = this.add.particles(0, 0, 'dot', { follow: bolt, lifespan: 250, speed: 20, tint: 0x66e0ff, alpha: { start: 1, end: 0 } }).setDepth(8999);
    const end = () => { trail.destroy(); bolt.destroy(); };
    this.physics.add.overlap(bolt, this.foeList, (_, foe) => { end(); this.battle({ ...foe.info, shot: 15 }); });
    this.physics.add.collider(bolt, this.solids, end);
    this.time.delayedCall(900, end);
  }

  openPanel(shop) {
    this.panelOpen = true;
    this.physics.pause();
    this.player.setVelocity(0);
    showPanel(this.saveData.player, shop, () => this.closePanel());
  }

  closePanel() {
    this.panelOpen = false;
    this.physics.resume();
    this.save();
    showHud(`${this.title} (v5)`, this.saveData.player);
  }

  label(col, row, text) {
    this.add.text(col * T + 8, row * T - 4, text, { fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', backgroundColor: '#14112b' })
      .setOrigin(0.5, 1).setResolution(3).setDepth(9999);
  }

  /** Monster yang melihat Arion akan mengejar. */
  chase() {
    for (const foe of this.foeList) {
      if (this.time.now < foe.readyAt || Phaser.Math.Distance.BetweenPoints(foe, this.player) > 100) {
        foe.setVelocity(0);
        continue;
      }
      if (!foe.alerted) {
        foe.alerted = true;
        this.tweens.killTweensOf(foe);
        this.physics.add.collider(foe, this.solids);
        this.cameras.main.shake(150, 0.006);
        const mark = this.add.text(foe.x, foe.y - 16, '!', { fontSize: '18px', color: '#ff4444', fontStyle: 'bold' }).setOrigin(0.5).setDepth(9999);
        this.time.delayedCall(600, () => mark.destroy());
      }
      this.physics.moveToObject(foe, this.player, 58);
    }
  }

  ground(_, isRoad) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        this.put(c, r, (c * 7 + r * 13) % 11 === 0 ? 1 : 0).setDepth(-2);
        if (isRoad(r)) this.put(c, r, 25);
      }
    }
  }

  border() {
    for (let c = 0; c < COLS; c += 2) { this.tree(c, 0); this.tree(c, ROWS - 2); }
    for (let r = 2; r < ROWS - 3; r += 2) {
      if (r < 14 || r > 18) { this.tree(0, r); this.tree(COLS - 1, r); }
    }
  }

  /** Menaruh satu tile; solid = tidak bisa ditembus. */
  put(col, row, frame, solid = false, sheet = 'town') {
    const x = col * T + T / 2, y = row * T + T / 2;
    const img = solid ? this.solids.create(x, y, sheet, frame) : this.add.image(x, y, sheet, frame);
    return img.setDepth(solid ? y : -1);
  }

  house(col, row, frames) {
    frames.forEach((line, r) => line.forEach((frame, c) => this.put(col + c, row + r, frame, true)));
  }

  tree(col, row) {
    this.put(col, row, 4).setDepth(row * T + 24);
    this.put(col, row + 1, 16, true);
  }

  buildMap() {
    this.time.delayedCall(0, () => {
      for (let i = 0; i < 60; i++) {
        const c = 2 + (i * 17) % 36, r = 3 + (i * 11) % 11;
        if (c < 17 || c > 22) this.add.image(c * T, r * T, 'town', i % 4 ? 2 : 29).setDepth(-0.5);
      }
    });
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        this.put(c, r, (c * 7 + r * 13) % 11 === 0 ? 1 : (c * 5 + r * 3) % 29 === 0 ? 2 : 0).setDepth(-2);
        const road = r === 16 || r === 17 || ((c === 19 || c === 20) && r > 7);
        if (road) this.put(c, r, 25);
      }
    }
    for (let c = 0; c < COLS; c += 2) { this.tree(c, 0); this.tree(c, ROWS - 2); }
    for (let r = 2; r < ROWS - 3; r += 2) {
      this.tree(0, r);
      if (r < 14 || r > 18) this.tree(COLS - 1, r);
    }
    const red = [[52, 53, 54], [64, 65, 66], [72, 85, 75]];
    const blue = [[48, 49, 50], [60, 61, 62], [76, 89, 79]];
    this.house(7, 7, red);
    this.house(27, 7, blue);
    this.house(8, 21, blue);
    this.house(28, 21, red);
    [[4, 13], [13, 4], [24, 4], [34, 12], [15, 24], [24, 23], [35, 20]].forEach(([c, r]) => this.tree(c, r));
    this.put(18, 14, 83, true);
    this.put(34, 6, 89, true, 'dungeon');
    this.put(17, 8, 84, true, 'dungeon');
    this.put(12, 15, 86, true, 'dungeon');
    this.put(27, 15, 100, true, 'dungeon');
    this.merchant = { x: 27 * T + 8, y: 15 * T + 8 };
    this.label(27, 15, 'MERCHANT (E)');
    this.label(17, 8, 'Elder Aldric');
    this.label(12, 15, 'Blacksmith');
    this.label(36, 16, 'HUTAN >>>');
  }

  update(time) {
    if (this.leaving || this.panelOpen) return;
    this.player.move(time);
    this.light.setPosition(this.player.x, this.player.y);
    this.chase();
    const v = this.player.body.velocity;
    if (v.x || v.y) this.facing = { x: Math.sign(v.x), y: Math.sign(v.y) };
    const side = this.player.x > 626 ? 'east' : this.player.x < 14 ? 'west' : null;
    if (!side || !this.exits[side]) return;
    const [map, x] = this.exits[side];
    this.leaving = true;
    Object.assign(this.saveData, { map, position: { x, y: 270 } });
    SaveSystem.save(this.saveData);
    this.scene.start({ village: 'Village', forest: 'Forest', dungeon: 'Dungeon' }[map], this.saveData);
  }

  save() {
    this.saveData.position = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
    SaveSystem.save(this.saveData);
  }
}
