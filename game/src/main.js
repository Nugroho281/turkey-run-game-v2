// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. DINNER BELL DASH is a
// single side-view runner: Space / ↑ / click jumps, ↓ / S ducks, Shift (or a
// double-tap of Space) fires GOBBLE BURST. Screens: title, play, paused, over
// (caught or escaped), with restart. ?seed=N fixes the spawns. ?shot=cover|
// title|play|end (with &seed= &outcome=escaped|caught) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BURST, EVENT_CORN, EVENT_HIT, EVENT_OVER, EVENT_SHIELD } from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const outcome = params.get('outcome') === 'caught' ? 'caught' : 'escaped';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();
void createRandom;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world, outcome);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let jumpEdge = false;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.gobble();
    announce('Playing. Space to jump, Down to duck, Shift for Gobble Burst. Reach the Forest Gate, 900 metres.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    if (world.state.escaped) {
      audio.escaped();
      announce(`Escaped! Score ${world.state.score}. Best ${best}. Press Space to run again.`);
    } else {
      audio.caught();
      announce(`Caught! Score ${world.state.score}. Best ${best}. Press Space to run again.`);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_JUMP) jumpEdge = true;
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, { jump: false, duck: false, burst: false }, true);
      return;
    }
    const s = world.state;
    const bursting = input.burstHeld();
    const events = world.step(STEP, { jump: jumpEdge, duck: input.duckHeld(), burst: bursting }, false);
    jumpEdge = false;
    if (events & EVENT_CORN) audio.corn();
    if (events & EVENT_SHIELD) audio.shield();
    if (events & EVENT_BURST) audio.burst();
    if (events & EVENT_HIT) {
      audio.hit();
      announce(s.lives === 1 ? 'Hit. 1 life left.' : `Hit. ${s.lives} lives left.`);
    }
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') {
      const muted = audio.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
  });

  announce('Dinner Bell Dash. Press Space or click to start. Escape the farmer and reach the Forest Gate.');
  // Debug hook for headless QA only: read-only view of the live world + screen.
  window.__turkeyRun = {
    get state() { return world.state; },
    get screen() { return screen; },
  };
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
