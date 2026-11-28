// Boot and the frame loop for DINNER BELL DASH. This file owns the
// screens (title, play, paused, over), the status line screen readers
// announce, the debug hook the headless QA drives through, and the
// screenshot staging the `?shot=` query poses. The world itself lives in
// world.js and knows nothing about the browser.
import { STEP, VIEW_H, VIEW_W } from './config.js';
import { createWorld, EVENT_BURST, EVENT_CORN, EVENT_HIT, EVENT_OVER } from './world.js';
import { renderFrame } from './render.js';
import { createControls } from './input.js';
import { createSoundboard } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const statusEl = document.querySelector('#status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shotName = params.get('shot');
const shotOutcome = params.get('outcome') ?? 'escaped';

const world = createWorld(seed);
const controls = createControls(canvas);
const sounds = createSoundboard();
controls.attach();

let screen = 'title';
let muted = false;
let lastNow = 0;
let timeLeft = 0;

// The live hook the headless QA reads: the world state, always the same
// object, so a restart never orphans it.
window.__turkeyRun = { state: world.state, world };

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function endStatusText() {
  const s = world.state;
  if (s.escaped) return 'Escaped! The turkey reached the Forest Gate.';
  if (s.cause === 'oven') return 'Roasted! The turkey fell in the oven.';
  if (s.cause === 'knife') return 'Carved! The carving knife caught the turkey.';
  return 'Caught! The farmer grabbed the turkey.';
}

function startRun() {
  world.reset();
  screen = 'play';
  setStatus('Playing — Dinner Bell Dash');
  sounds.click();
}

function togglePause() {
  if (screen === 'play') {
    screen = 'paused';
    setStatus('Paused — press P to resume');
  } else if (screen === 'paused') {
    screen = 'play';
    setStatus('Playing — Dinner Bell Dash');
  }
}

// One frame: poll the controls, step the world in fixed ticks, play the
// sounds the tick reports, and paint.
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  const input = controls.poll();

  if (input.mute) {
    muted = sounds.setMuted(!muted);
  }
  if (input.pause) togglePause();

  if (screen === 'title' || screen === 'over') {
    if (input.start) startRun();
  } else if (screen === 'play') {
    timeLeft += dt;
    while (timeLeft >= STEP) {
      timeLeft -= STEP;
      const events = world.step(STEP, input, false);
      if (events & EVENT_BURST) sounds.burst();
      if (events & EVENT_CORN) sounds.corn();
      if (events & EVENT_HIT) sounds.thud();
      if (events & EVENT_OVER) {
        screen = 'over';
        setStatus(endStatusText());
        if (world.state.escaped) sounds.win();
        else sounds.lose();
        break;
      }
    }
  }

  renderFrame(ctx, world, screen);
  requestAnimationFrame(frame);
}

// Screenshot staging: pose the world, paint once, and tell the QA the
// frame is ready. Nothing steps afterwards; the shot is frozen.
if (shotName) {
  screen = stageShot(world, shotName, shotOutcome);
  if (screen === 'title') setStatus('Dinner Bell Dash — press Space or click to play');
  else if (screen === 'over') setStatus(endStatusText());
  else setStatus('Playing — Dinner Bell Dash');
  renderFrame(ctx, world, screen);
  window.__shotReady = true;
} else {
  setStatus('Dinner Bell Dash — press Space or click to play');
  lastNow = performance.now();
  requestAnimationFrame(frame);
}
