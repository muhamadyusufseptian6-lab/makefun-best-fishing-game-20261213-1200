// Keyboard AND mouse: hold SPACE or the mouse button to charge a cast,
// release to throw, tap to strike, hold to reel. 1-5 pick a spot, Q/W/E/R
// pick bait, L opens the log, B the shop, R restarts the week.
import { panelHit, shopRowAt } from './render.js';

const BAIT_KEYS = { KeyQ: 0, KeyW: 1, KeyE: 2, KeyR: 3 };

export function createInput(canvas, toLogical) {
  const input = { hold: false, press: false, spot: -1, bait: -1, tab: null, buy: null, restart: false };
  let keyHold = false;
  let mouseHold = false;
  function syncHold() {
    const held = keyHold || mouseHold;
    if (held && !input.hold) input.press = true;
    input.hold = held;
  }
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) { keyHold = true; syncHold(); }
      event.preventDefault();
    } else if (/^Digit[1-5]$/.test(event.code)) input.spot = Number(event.code.slice(5)) - 1;
    else if (event.code in BAIT_KEYS && event.code !== 'KeyR') input.bait = BAIT_KEYS[event.code];
    else if (event.code === 'KeyR') { input.bait = 3; input.restart = true; }
    else if (event.code === 'KeyL') input.tab = 'log';
    else if (event.code === 'KeyB') input.tab = 'shop';
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') { keyHold = false; syncHold(); }
  });
  window.addEventListener('blur', () => { keyHold = false; mouseHold = false; syncHold(); });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    const hit = panelHit(p.x, p.y);
    if (hit) {
      if (hit.spot !== undefined) input.spot = hit.spot;
      else if (hit.tab) input.tab = hit.tab;
      else if (hit.bait !== undefined) input.bait = hit.bait;
      else if (hit.row !== undefined) input.buy = shopRowAt(hit.row);
      return;
    }
    mouseHold = true; syncHold();
  });
  window.addEventListener('pointerup', () => { mouseHold = false; syncHold(); });

  return {
    /** The input for one simulation step; one-shot fields clear after reading. */
    take() {
      const taken = { ...input };
      input.press = false; input.spot = -1; input.bait = -1;
      input.tab = null; input.buy = null; input.restart = false;
      return taken;
    },
  };
}
