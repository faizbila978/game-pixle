import { SaveSystem } from '../systems/SaveSystem.js';
import { playClick } from '../systems/AudioSystem.js';

export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    this.ui = document.getElementById('ui');
    this.drawWorld();
    this.showMenu();
    this.input.keyboard.on('keydown-ESC', () => this.showMenu());
    this.cameras.main.fadeIn(600);
  }

  /** Latar desa saat senja dengan kunang-kunang. */
  drawWorld() {
    const sky = this.add.graphics();
    [0x14112b, 0x241b45, 0x3d2a5e, 0x6b3a68, 0xa85566, 0xe08a62]
      .forEach((color, i) => sky.fillStyle(color).fillRect(0, i * 36, 480, 36));
    const tile = (x, y, sheet, frame) => this.add.image(x, y, sheet, frame).setOrigin(0).setScale(2);
    for (let x = 0; x < 480; x += 32) {
      tile(x, 206, 'town', x % 96 ? 0 : 2);
      tile(x, 238, 'town', 25);
    }
    [8, 40, 408, 440].forEach((x, i) => {
      const top = i % 2 ? 3 : 4;
      tile(x, 144, 'town', top);
      tile(x, 176, 'town', top + 12);
    });
    [[52, 53, 54], [64, 65, 66], [72, 85, 75]].forEach((row, r) =>
      row.forEach((frame, c) => tile(80 + c * 32, 110 + r * 32, 'town', frame)));
    const hero = tile(350, 176, 'dungeon', 98);
    const elder = tile(312, 176, 'dungeon', 84);
    this.tweens.add({ targets: [hero, elder], y: 174, duration: 600, yoyo: true, repeat: -1, ease: 'Stepped' });
    for (let i = 0; i < 25; i++) {
      const fly = this.add.rectangle(Phaser.Math.Between(0, 480), Phaser.Math.Between(20, 220), 2, 2, 0xfff1a8);
      this.tweens.add({ targets: fly, x: fly.x + Phaser.Math.Between(-20, 20), y: fly.y - 16, alpha: 0.1,
        duration: Phaser.Math.Between(1500, 3500), yoyo: true, repeat: -1 });
    }
  }

  button(parent, label, action, disabled = false) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.disabled = disabled;
    el.addEventListener('click', () => { playClick(); action(); });
    parent.append(el);
  }

  showMenu() {
    this.ui.innerHTML = '<nav class="menu"><h1>PIXEL QUEST</h1><p>The Lost Kingdom</p></nav>';
    const nav = this.ui.firstChild;
    const save = SaveSystem.load();
    this.button(nav, 'NEW GAME', () => save ? this.confirmNew() : this.startNew());
    this.button(nav, 'CONTINUE', () => this.play(SaveSystem.load()), !save);
    this.button(nav, 'SETTINGS', () => this.showSettings());
    this.button(nav, 'CREDITS', () => this.showPanel('Credits',
      '<p>Asset: Tiny Town dan Tiny Dungeon oleh Kenney (CC0).</p><p>Engine: Phaser 3 (MIT).</p>'));
  }

  showPanel(title, html, back = 'Kembali') {
    this.ui.innerHTML = `<section class="panel"><h2>${title}</h2>${html}</section>`;
    const panel = this.ui.firstChild;
    this.button(panel, back, () => this.showMenu());
    return panel;
  }

  confirmNew() {
    const panel = this.showPanel('Mulai dari awal?', '<p>Save lama akan diganti.</p>', 'Batal');
    this.button(panel, 'Ganti save', () => this.startNew());
  }

  startNew() { this.play(SaveSystem.newGame().data); }

  /** Masuk ke dunia permainan. */
  play(data) {
    if (!data) return this.showMenu();
    this.ui.innerHTML = '';
    this.scene.start({ village: 'Village', forest: 'Forest', dungeon: 'Dungeon' }[data.map] ?? 'Village', data);
  }

  showSettings() {
    const s = SaveSystem.settings();
    const slider = (key, label) =>
      `<label>${label}<input type="range" min="0" max="1" step="0.1" name="${key}" value="${Number(s[key])}"></label>`;
    const panel = this.showPanel('Settings',
      slider('music', 'Musik (aktif di Phase 7)') + slider('sfx', 'Efek suara'));
    panel.querySelectorAll('input').forEach(input => input.addEventListener('change', () => {
      s[input.name] = Number(input.value);
      SaveSystem.saveSettings(s);
      playClick();
    }));
    this.button(panel, 'Fullscreen', () => {
      const request = document.fullscreenElement
        ? document.exitFullscreen()
        : document.getElementById('frame').requestFullscreen();
      request.catch(() => { panel.querySelector('h2').textContent = 'Fullscreen ditolak browser'; });
    });
  }
}
