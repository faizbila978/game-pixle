const damage = (attack, defense) => Math.max(1, Math.round(attack - defense));

/** Aksi pemain. Mengembalikan null bila tidak bisa dilakukan. */
export function playerTurn(action, p, m) {
  if (action === 'attack') return { hit: damage(p.attack, m.defense), text: 'Arion menyerang' };
  if (action === 'skill' && p.mp >= 15) {
    p.mp -= 15;
    return { hit: damage(p.attack * 2.5, m.defense), text: 'Arion memakai Power Slash', strong: true };
  }
  if (action === 'defend') return { hit: 0, text: 'Arion bertahan', guard: true };
  if (action === 'potion' && p.bag.small > 0 && p.hp < p.maxHp) {
    p.bag.small--;
    p.hp = Math.min(p.maxHp, p.hp + 40);
    return { hit: 0, text: 'Arion meminum potion' };
  }
  if (action === 'escape' && !m.boss) {
    const fled = Math.random() < 0.6;
    return { hit: 0, text: fled ? 'Arion kabur' : 'Gagal kabur', fled };
  }
  return null;
}

/** Serangan balasan; boss memakai jurus khusus tiap giliran ketiga. */
export function enemyTurn(p, m, turn, guard) {
  const strong = Boolean(m.boss) && turn % 3 === 0;
  const crit = !strong && Math.random() < 0.2;
  let hit = damage(m.attack * (strong ? 1.8 : crit ? 2 : 1), p.defense);
  if (guard) hit = Math.ceil(hit / 2);
  p.hp = Math.max(0, p.hp - hit);
  return { hit, strong: strong || crit, text: `${m.name} ${strong ? 'memakai Tebasan Kegelapan' : crit ? 'menyerang KRITIS!' : 'menyerang'}` };
}
