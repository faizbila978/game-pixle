const SPEED = 80;

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'dungeon', 98);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setSize(10, 8).setOffset(3, 8);
    this.setCollideWorldBounds(true);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT');
  }

  /** Gerak 8 arah; animasi langkah dibuat dengan ayunan sprite. */
  move(time) {
    const k = this.keys;
    const x = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    const y = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    const v = new Phaser.Math.Vector2(x, y).normalize().scale(SPEED);
    this.setVelocity(v.x, v.y);
    if (x) this.setFlipX(x < 0);
    this.setAngle(x || y ? Math.sin(time / 70) * 8 : 0);
    this.setDepth(this.y);
  }
}
