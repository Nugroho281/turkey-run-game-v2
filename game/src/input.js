// Keyboard + mouse input for DINNER BELL DASH. Held keys duck (↓ / S) or
// burst (Shift); one-shot presses (start/restart, jump, pause) are queued as
// bit flags and taken once by the loop, so a press between frames is never
// lost. Double-tapping Space also fires GOBBLE BURST (a short latch), for
// players on keyboards without a handy Shift — and for touch, a second tap
// within the same window does the same.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const BURST_WINDOW_MS = 350; // double-tap window for Space
const BURST_LATCH_MS = 900; // how long a double-tap burst lasts

export function createInput(target) {
  let up = false;
  let down = false;
  let shift = false;
  let actions = 0;
  let lastSpaceAt = 0;
  let burstLatchUntil = 0;

  window.addEventListener('keydown', (event) => {
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') { shift = true; return; }
    if (UP.has(event.code)) { up = true; if (!event.repeat) actions |= ACTION_JUMP; }
    else if (DOWN.has(event.code)) down = true;
    else if (CONFIRM.has(event.code)) {
      // Space / Enter both confirms (start, restart) and jumps.
      if (!event.repeat) {
        actions |= ACTION_CONFIRM | ACTION_JUMP;
        if (event.code === 'Space') {
          const now = performance.now();
          if (now - lastSpaceAt < BURST_WINDOW_MS) burstLatchUntil = now + BURST_LATCH_MS;
          lastSpaceAt = now;
        }
      }
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') shift = false;
    else if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
  });
  window.addEventListener('blur', () => {
    up = false; down = false; shift = false; burstLatchUntil = 0;
  });
  target.addEventListener('pointerdown', (event) => {
    const now = performance.now();
    if (now - lastSpaceAt < BURST_WINDOW_MS) burstLatchUntil = now + BURST_LATCH_MS;
    lastSpaceAt = now;
    actions |= ACTION_CONFIRM | ACTION_JUMP;
  });

  return {
    duckHeld() { return down; },
    /** Shift held, or a double-tap Space / double-tap latch still running. */
    burstHeld() { return shift || performance.now() < burstLatchUntil; },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
