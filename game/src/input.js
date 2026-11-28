// Keyboard, mouse and touch controls for DINNER BELL DASH. One object
// owns every key: it queues edge-triggered hops, holds ducks and bursts,
// and reports pause/mute presses. The game loop polls it once per frame,
// so a hop is never eaten by a slow frame and never fires twice.
export function createControls(canvas) {
  const held = new Set();
  let hopQueued = false;
  let lastHopAt = 0;
  let burstPulseUntil = 0;
  let pauseQueued = false;
  let muteQueued = false;
  let startQueued = false;

  const HOP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
  const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
  const BURST_KEYS = new Set(['ShiftLeft', 'ShiftRight']);

  function queueHop(now) {
    // A second hop within 300 ms is a double-tap: a GOBBLE BURST pulse.
    if (now - lastHopAt < 300) burstPulseUntil = now + 450;
    lastHopAt = now;
    hopQueued = true;
  }

  function onKeyDown(event) {
    if (HOP_KEYS.has(event.code)) {
      event.preventDefault();
      if (!event.repeat) {
        queueHop(performance.now());
        startQueued = true;
      }
    } else if (DUCK_KEYS.has(event.code)) {
      event.preventDefault();
      held.add(event.code);
    } else if (BURST_KEYS.has(event.code)) {
      held.add(event.code);
    } else if (event.code === 'KeyP') {
      if (!event.repeat) pauseQueued = true;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) muteQueued = true;
    } else if (event.code === 'Enter') {
      if (!event.repeat) startQueued = true;
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  // A tap on the game is a hop; a tap while the game is not running is a
  // start / restart. Touch taps behave the same as clicks.
  function onPointerDown(event) {
    event.preventDefault();
    queueHop(performance.now());
    startQueued = true;
  }

  function attach() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
  }

  function detach() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointerDown);
  }

  // Read the controls once per frame. Edge queues clear on read; held
  // keys report their live state.
  function poll() {
    const now = performance.now();
    const hop = hopQueued;
    hopQueued = false;
    const pause = pauseQueued;
    pauseQueued = false;
    const mute = muteQueued;
    muteQueued = false;
    const start = startQueued;
    startQueued = false;
    let duck = false;
    for (const code of DUCK_KEYS) if (held.has(code)) duck = true;
    let burst = now < burstPulseUntil;
    for (const code of BURST_KEYS) if (held.has(code)) burst = true;
    return { jump: hop, duck, burst, pause, mute, start };
  }

  return { attach, detach, poll };
}
