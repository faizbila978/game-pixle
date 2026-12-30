import { SaveSystem } from './SaveSystem.js';

let ctx;
/** Bunyi klik 8-bit dengan Web Audio API (tanpa file audio). */
export function playClick() {
  const volume = SaveSystem.settings().sfx;
  if (!volume) return;
  ctx ??= new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(660, ctx.currentTime);
  osc.frequency.setValueAtTime(990, ctx.currentTime + 0.04);
  gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.1);
}
