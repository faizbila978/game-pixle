/** Tombol layar sentuh yang meniru keyboard, sehingga logika game tetap sama. */
export function initTouch() {
  const pad = document.getElementById('pad');
  const buttons = [['▲', 87, 'up'], ['◀', 65, 'left'], ['▶', 68, 'right'], ['▼', 83, 'down'],
    ['SIHIR', 32, 'fire'], ['TAS', 73, 'bag'], ['BELI', 69, 'use'], ['MENU', 27, 'esc']];
  for (const [label, keyCode, name] of buttons) {
    const b = document.createElement('div');
    b.className = name;
    b.textContent = label;
    const send = type => window.dispatchEvent(new KeyboardEvent(type, { keyCode }));
    b.onpointerdown = e => { e.preventDefault(); b.releasePointerCapture(e.pointerId); send('keydown'); };
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => send('keyup');
    b.oncontextmenu = e => e.preventDefault();
    pad.append(b);
  }
}
