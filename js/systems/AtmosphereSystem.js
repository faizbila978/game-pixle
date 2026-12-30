const MOOD = { village: [0.35, 0xfff1a8], forest: [0.75, 0x9be36b], dungeon: [0.95, 0xff8a30] };

/** Cahaya di sekitar Arion dan partikel udara sesuai wilayah. */
export function addAtmosphere(scene, map) {
  const [dark, color] = MOOD[map];
  const key = `light-${map}`;
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, 1000, 600);
    const c = t.getContext();
    const g = c.createRadialGradient(500, 300, 30, 500, 300, 200);
    g.addColorStop(0, 'rgba(8,5,25,0)');
    g.addColorStop(1, `rgba(8,5,25,${dark})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 1000, 600);
    t.refresh();
  }
  scene.light = scene.add.image(0, 0, key).setDepth(9500);
  scene.add.particles(0, 0, 'dot', {
    x: { min: 0, max: 640 }, y: { min: 0, max: 480 }, lifespan: 4000, frequency: 90,
    speedX: { min: -12, max: 12 }, speedY: { min: -14, max: 4 }, scale: 0.5,
    alpha: { start: 0.9, end: 0 }, tint: color
  }).setDepth(9600);
}
