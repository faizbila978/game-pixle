import { KEYS } from '../config.js';
import { ARION } from '../data/characters.js';

const DEFAULT_SETTINGS = { music: 0.5, sfx: 0.7 };

/** Membaca JSON; mengembalikan null bila tidak ada, rusak, atau diblokir. */
function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export const SaveSystem = {
  load() {
    const data = read(KEYS.save);
    const p = data?.player;
    const valid = data?.version === 1 && typeof data.map === 'string' && p &&
      ['hp', 'maxHp', 'mp', 'maxMp', 'level', 'xp', 'gold'].every(k => Number.isFinite(p[k]));
    return valid ? data : null;
  },
  save(data) { return write(KEYS.save, data); },
  newGame() {
    const data = { version: 1, map: 'village', position: null, player: { ...ARION }, inventory: [], quests: {} };
    return { data, saved: write(KEYS.save, data) };
  },
  settings() { return { ...DEFAULT_SETTINGS, ...read(KEYS.settings) }; },
  saveSettings(s) { write(KEYS.settings, s); }
};
