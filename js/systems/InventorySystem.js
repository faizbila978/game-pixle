import { ITEMS } from '../data/items.js';
import { ARION } from '../data/characters.js';

export const addItem = (p, id) => { p.bag[id] = (p.bag[id] ?? 0) + 1; };

export function buy(p, id) {
  const item = ITEMS[id];
  if (p.gold < item.price) return 'Gold tidak cukup.';
  p.gold -= item.price;
  addItem(p, id);
  return `${item.name} dibeli.`;
}

/** Memakai potion atau memasang equipment. */
export function useItem(p, id) {
  const item = ITEMS[id];
  if (!p.bag[id]) return 'Item habis.';
  if (item.slot) {
    p[item.slot] = id;
    const stat = item.slot === 'weapon' ? 'attack' : 'defense';
    p[stat] = ARION[stat] + item[stat];
    return `${item.name} dipasang.`;
  }
  if (!item.hp && !item.mp) return 'Item ini belum bisa dipakai.';
  p.bag[id]--;
  p.hp = Math.min(p.maxHp, p.hp + (item.hp ?? 0));
  p.mp = Math.min(p.maxMp, p.mp + (item.mp ?? 0));
  return `${item.name} dipakai.`;
}
