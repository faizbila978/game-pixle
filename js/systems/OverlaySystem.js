import { ITEMS } from '../data/items.js';
import { buy, useItem } from './InventorySystem.js';
import { playClick } from './AudioSystem.js';

const ui = () => document.getElementById('ui');

export function showHud(title, p) {
  ui().innerHTML = `<div class="hud"><b>${title}</b><span>HP ${Number(p.hp)}/${Number(p.maxHp)}  MP ${Number(p.mp)}  ATK ${Number(p.attack)}  DEF ${Number(p.defense)}  Gold ${Number(p.gold)}</span><span>WASD jalan, SPASI tembak (5 MP), I inventory, E belanja, ESC menu</span><span>Monster ada di hutan: ikuti jalan ke kanan</span></div><div id="modal"></div>`;
}

/** Panel inventory (shop=false) atau toko (shop=true). */
export function showPanel(p, shop, close, message = '') {
  const modal = document.getElementById('modal');
  modal.innerHTML = `<section class="panel"><h2>${shop ? 'Toko Merchant' : 'Inventory'}</h2><p>Gold ${Number(p.gold)}. ${message}</p><div class="grid"></div></section>`;
  const grid = modal.querySelector('.grid');
  const add = (label, action) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => { playClick(); action(); };
    grid.append(b);
  };
  for (const [id, item] of Object.entries(ITEMS)) {
    const count = p.bag[id] ?? 0;
    if (shop ? !item.price : !count) continue;
    const equipped = p.weapon === id || p.armor === id ? ' (dipakai)' : '';
    add(shop ? `${item.name}, ${item.price}G: ${item.info}` : `${item.name} x${count}${equipped}: ${item.info}`,
      () => showPanel(p, shop, close, shop ? buy(p, id) : useItem(p, id)));
  }
  add('Tutup', close);
}
