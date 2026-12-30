import { MONSTERS } from '../data/monsters.js';
import { playerTurn, enemyTurn } from '../systems/BattleSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { addItem } from '../systems/InventorySystem.js';
import { playClick } from '../systems/AudioSystem.js';

export default class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  create({ data, foe }) {
    this.saveData = data;
    this.foe = foe;
    this.m = MONSTERS[foe.type];
    this.hp = this.m.hp - (foe.shot ?? 0);
    this.turn = 0;
    this.cameras.main.setBackgroundColor('#2b2350').fadeIn(300);
    for (let x = 16; x < 480; x += 32) {
      const dungeon = data.map === 'dungeon';
      for (let y = 176; y < 270; y += 32) this.add.image(x, y, dungeon ? 'dungeon' : 'town', dungeon ? 48 : 0).setScale(2);
      this.add.image(x, 146, dungeon ? 'dungeon' : 'town', dungeon ? 40 : 16).setScale(2);
      this.add.image(x, 114, dungeon ? 'dungeon' : 'town', dungeon ? 40 : 4).setScale(2);
    }
    this.add.ellipse(120, 160, 110, 24, 0x17122f);
    this.add.ellipse(360, 160, 110, 24, 0x17122f);
    this.hero = this.add.image(120, 135, 'dungeon', 98).setScale(4);
    this.enemy = this.add.image(360, 135, 'dungeon', this.m.frame).setScale(this.m.boss ? 5 : 4);
    if (this.m.tint) this.enemy.setTint(this.m.tint);
    this.tweens.add({ targets: [this.hero, this.enemy], y: 130, duration: 500, yoyo: true, repeat: -1 });

    this.ui = document.getElementById('ui');
    this.ui.innerHTML = '<div class="bars"><p></p><p></p></div><div class="actions"><output></output></div>';
    const box = this.ui.querySelector('.actions');
    this.log = box.querySelector('output');
    for (const [id, label] of [['attack', 'ATTACK'], ['skill', 'SKILL (15 MP)'], ['defend', 'DEFEND'], ['potion', 'POTION'], ['escape', 'ESCAPE']]) {
      const b = document.createElement('button');
      b.textContent = label;
      b.disabled = id === 'escape' && this.m.boss;
      b.onclick = () => this.act(id);
      box.append(b);
    }
    this.log.textContent = `${this.m.name} muncul!`;
    this.refresh();
    this.startTimer();
    this.events.once('shutdown', () => { this.ui.innerHTML = ''; });
  }

  /** 6 detik per giliran; telat berarti monster menyerang duluan. */
  startTimer() {
    this.ui.querySelector('.timer')?.remove();
    const bar = document.createElement('i');
    bar.className = 'timer';
    this.ui.querySelector('.actions').prepend(bar);
    this.timer = this.time.delayedCall(6000, () => this.act('wait'));
  }

  refresh() {
    const p = this.saveData.player;
    const [a, b] = this.ui.querySelectorAll('.bars p');
    a.innerHTML = `Arion<meter max="${Number(p.maxHp)}" value="${Number(p.hp)}"></meter>HP ${Number(p.hp)}, MP ${Number(p.mp)}, potion ${Number(p.bag.small ?? 0)}`;
    b.innerHTML = `${this.m.name}<meter max="${this.m.hp}" value="${this.hp}"></meter>HP ${this.hp}`;
  }

  lock(value) {
    this.ui.querySelectorAll('button').forEach(b => { b.disabled = value || (b.textContent === 'ESCAPE' && this.m.boss); });
  }

  /** Animasi maju, angka damage, kedip merah, dan screen shake. */
  strike(from, to, result) {
    if (!result.hit) return;
    this.tweens.add({ targets: from, x: from.x + (to.x - from.x) * 0.6, duration: 150, yoyo: true });
    const tint = to.tintTopLeft;
    to.setTint(0xff5555);
    this.time.delayedCall(250, () => to.setTint(tint));
    const n = this.add.text(to.x, 90, `-${result.hit}`, { fontFamily: 'monospace', fontSize: '20px', color: '#ffdd55' }).setOrigin(0.5);
    this.tweens.add({ targets: n, y: 55, alpha: 0, duration: 800, onComplete: () => n.destroy() });
    this.add.particles(to.x, to.y, 'dot', { speed: { min: 50, max: 160 }, lifespan: 400, tint: [0xffdd55, 0xff6644], emitting: false }).explode(20);
    if (result.strong) this.cameras.main.shake(250, 0.015);
  }

  act(action) {
    const p = this.saveData.player;
    const mine = action === 'wait' ? { hit: 0, text: 'Arion terlambat!' } : playerTurn(action, p, this.m);
    if (!mine) { this.log.textContent = action === 'skill' ? 'MP tidak cukup.' : 'Potion habis atau HP penuh.'; return; }
    playClick();
    this.timer.remove();
    this.ui.querySelector('.timer')?.remove();
    this.lock(true);
    this.turn++;
    this.hp = Math.max(0, this.hp - mine.hit);
    this.strike(this.hero, this.enemy, mine);
    this.log.textContent = mine.text;
    this.refresh();
    if (mine.fled) return this.time.delayedCall(700, () => this.finish('fled'));
    if (this.hp === 0) return this.win();
    this.time.delayedCall(700, () => {
      const theirs = enemyTurn(p, this.m, this.turn, mine.guard);
      this.strike(this.enemy, this.hero, theirs);
      this.log.textContent = theirs.text;
      this.refresh();
      this.time.delayedCall(600, () => {
        if (p.hp === 0) return this.lose();
        if (p.hp < p.maxHp * 0.3) this.cameras.main.flash(300, 150, 0, 0);
        this.lock(false);
        this.startTimer();
      });
    });
  }

  win() {
    const p = this.saveData.player;
    p.xp += this.m.xp;
    p.gold += this.m.gold;
    const drop = { slime: 'gel', goblin: 'coin' }[this.foe.type];
    if (drop) addItem(p, drop);
    this.log.textContent = `Menang! +${this.m.xp} XP, +${this.m.gold} Gold`;
    this.tweens.killTweensOf(this.enemy);
    this.tweens.add({ targets: this.enemy, alpha: 0, angle: 90, duration: 800 });
    this.time.delayedCall(1600, () => this.finish('won'));
  }

  lose() {
    this.log.textContent = 'Arion tumbang...';
    this.tweens.killTweensOf(this.hero);
    this.tweens.add({ targets: this.hero, angle: -90, alpha: 0.3, duration: 700 });
    this.time.delayedCall(1800, () => this.finish('lost'));
  }

  finish(result) {
    const data = this.saveData;
    if (result === 'won') data.defeated.push(this.foe.id);
    if (result === 'lost') { data.map = 'village'; data.position = null; }
    data.fled = result === 'fled' ? this.foe.id : null;
    SaveSystem.save(data);
    this.scene.start({ village: 'Village', forest: 'Forest', dungeon: 'Dungeon' }[data.map], data);
  }
}
