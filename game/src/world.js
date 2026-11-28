// The runner itself: no browser in here, only numbers. A world is a seed
// plus a state; step() moves it one tick. The turkey holds a fixed screen
// slot while the farmyard scrolls left under it, the farmer closes in from
// behind, and fences, oven pits, carving knives, corn and gravy boats roll
// by. Distance is the run's life: reach 900 m and the turkey escapes.
import {
  ACT_EDGES_M,
  ACT_SCROLL,
  BURST_DRAIN_PER_S,
  BURST_SHOVE_PX,
  BURST_SMASH_REACH_PX,
  BURST_SPEED_MULT,
  CORN_SCORE,
  CORN_SHOVE_PX,
  CORN_STAMINA,
  FARMER_CLOSE_PER_S,
  FARMER_START_GAP,
  FENCE_H,
  FENCE_HALF_HIT,
  FENCE_W,
  GRAVITY,
  GROUND_Y,
  HIT_GAP_COST,
  INVULN_SECONDS,
  JUMP_SPEED,
  KNIFE_BAND_BOTTOM,
  KNIFE_BAND_TOP,
  KNIFE_HALF_HIT,
  LIVES_START,
  OVEN_HALF_HIT,
  OVEN_W,
  PX_PER_METER,
  STAMINA_MAX,
  STAMINA_MIN_BURST,
  STAMINA_REGEN_PER_S,
  STEP,
  TOTAL_DISTANCE_M,
  TURKEY_DUCK_H,
  TURKEY_HIT_W,
  TURKEY_HOME_X,
  TURKEY_STAND_H,
} from './config.js';
import { makeRng } from './random.js';

export { GROUND_Y } from './config.js';

// Event flags returned by step(): what happened on this tick.
export const EVENT_BURST = 1;
export const EVENT_CORN = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;

// How far ahead of the camera the yard is built, and where the first
// obstacle may appear (the player gets a calm opening stretch).
const BUILD_AHEAD_PX = 1500;
const FIRST_SPAWN_WX = 900;
// How much empty yard follows each spawned pattern.
const GAP_AFTER_PATTERN_MIN = 300;
const GAP_AFTER_PATTERN_SPREAD = 160;

function freshState(seed) {
  return {
    seed,
    time: 0,
    distanceM: 0,
    cameraX: 0,
    score: 0,
    cornPoints: 0,
    lives: LIVES_START,
    stamina: STAMINA_MAX,
    farmerGap: FARMER_START_GAP,
    shield: false,
    burst: false,
    invuln: 0,
    over: false,
    escaped: false,
    cause: '',
    act: 0,
    speed: ACT_SCROLL[0],
    hitFlash: 0,
    nextSpawnX: FIRST_SPAWN_WX,
    turkey: {
      x: TURKEY_HOME_X,
      feet: 0,
      vy: 0,
      grounded: true,
      ducking: false,
    },
    fences: [],
    ovens: [],
    knives: [],
    corns: [],
    gravies: [],
  };
}

export function createWorld(seed) {
  let rng = makeRng(seed);
  const state = freshState(seed);

  function reset() {
    rng = makeRng(seed);
    const clean = freshState(seed);
    for (const key of Object.keys(clean)) {
      if (key === 'turkey') {
        Object.assign(state.turkey, clean.turkey);
      } else if (Array.isArray(clean[key])) {
        state[key].length = 0;
      } else {
        state[key] = clean[key];
      }
    }
  }

  // -- spawning ------------------------------------------------------------
  // Every pattern is laid out at world-x `x` and returns the world-x where
  // the next pattern may start (its own end plus a breather gap).
  function spawnCornArc(x, baseY) {
    state.corns.push(
      { wx: x + 6, y: baseY - 132, taken: false },
      { wx: x + 40, y: baseY - 172, taken: false },
      { wx: x + 74, y: baseY - 132, taken: false },
    );
  }

  function spawnCornLine(x) {
    for (let i = 0; i < 5; i += 1) {
      state.corns.push({ wx: x + i * 46, y: GROUND_Y - 28, taken: false });
    }
  }

  function spawnPattern(x) {
    const act = state.act;
    const roll = rng.next();
    let endX = x;
    if (roll < 0.1) {
      spawnCornLine(x);
      endX = x + 5 * 46;
    } else if (roll < 0.16 && act > 0) {
      state.gravies.push({ wx: x, y: GROUND_Y - 34 });
      endX = x + 40;
    } else if (roll < 0.34) {
      state.fences.push({ wx: x, w: FENCE_W, h: FENCE_H, hw: FENCE_HALF_HIT, passed: false });
      if (rng.chance(0.6)) spawnCornArc(x, GROUND_Y);
      endX = x + FENCE_W;
    } else if (roll < 0.5) {
      state.ovens.push({ wx: x, w: OVEN_W, h: 70, hw: OVEN_HALF_HIT, passed: false });
      if (rng.chance(0.6)) spawnCornArc(x + 14, GROUND_Y);
      endX = x + OVEN_W;
    } else if (roll < 0.66) {
      state.knives.push({ wx: x, phase: rng.range(0, Math.PI * 2), passed: false });
      if (rng.chance(0.5)) state.corns.push({ wx: x - 90, y: GROUND_Y - 28, taken: false });
      endX = x + 40;
    } else if (roll < 0.8) {
      // Two fences with one hop's landing between them.
      state.fences.push({ wx: x, w: FENCE_W, h: FENCE_H, hw: FENCE_HALF_HIT, passed: false });
      state.fences.push({ wx: x + 260, w: FENCE_W, h: FENCE_H, hw: FENCE_HALF_HIT, passed: false });
      if (rng.chance(0.5)) spawnCornArc(x + 260, GROUND_Y);
      endX = x + 260 + FENCE_W;
    } else {
      // Fence first, then a knife once the turkey has landed: hop, then duck.
      state.fences.push({ wx: x, w: FENCE_W, h: FENCE_H, hw: FENCE_HALF_HIT, passed: false });
      state.knives.push({ wx: x + 320, phase: rng.range(0, Math.PI * 2), passed: false });
      endX = x + 320 + 40;
    }
    const breather = GAP_AFTER_PATTERN_MIN + rng.range(0, GAP_AFTER_PATTERN_SPREAD) - act * 20;
    return endX + Math.max(240, breather);
  }

  function buildAhead() {
    while (state.nextSpawnX < state.cameraX + BUILD_AHEAD_PX) {
      state.nextSpawnX = spawnPattern(state.nextSpawnX);
    }
  }

  // -- ending --------------------------------------------------------------
  function endRun(cause) {
    state.over = true;
    state.escaped = cause === 'escaped';
    state.cause = cause;
    state.burst = false;
  }

  // -- hits ----------------------------------------------------------------
  // A hit costs a life and pulls the farmer closer; a gravy shield eats
  // the hit instead. Either way the turkey gets a short breather.
  function takeHit(cause) {
    if (state.shield) {
      state.shield = false;
      state.invuln = INVULN_SECONDS;
      state.hitFlash = 0.5;
      return;
    }
    state.lives -= 1;
    state.farmerGap -= HIT_GAP_COST;
    state.invuln = INVULN_SECONDS;
    state.hitFlash = 1;
    if (state.lives <= 0) endRun(cause);
  }

  // Horizontal overlap between the turkey's hitbox and a hazard's hitbox,
  // both measured in screen pixels (world-x minus camera-x).
  function overlaps(hazardLeft, hazardRight) {
    const left = state.turkey.x;
    const right = state.turkey.x + TURKEY_HIT_W;
    return hazardLeft < right && hazardRight > left;
  }

  function step(dt, input, _silent) {
    if (state.over) return EVENT_OVER;
    const t = state.turkey;
    let events = 0;
    state.time += dt;

    // Which act are we in? The yard gets faster as the gate nears.
    state.act = state.distanceM >= ACT_EDGES_M[1] ? 2 : state.distanceM >= ACT_EDGES_M[0] ? 1 : 0;

    // GOBBLE BURST: hold to surge. Firing it shoves the farmer back and
    // smashes the nearest fence ahead; it only fires above the minimum.
    const wantBurst = Boolean(input && input.burst);
    if (wantBurst && state.stamina >= STAMINA_MIN_BURST) {
      if (!state.burst) {
        state.farmerGap += BURST_SHOVE_PX;
        let nearest = null;
        for (const fence of state.fences) {
          const ahead = fence.wx - state.cameraX - t.x;
          if (ahead > 0 && ahead <= BURST_SMASH_REACH_PX && (nearest === null || ahead < nearest.ahead)) {
            nearest = { fence, ahead };
          }
        }
        if (nearest) {
          const at = state.fences.indexOf(nearest.fence);
          if (at !== -1) state.fences.splice(at, 1);
        }
        events |= EVENT_BURST;
      }
      state.burst = true;
      state.stamina = Math.max(0, state.stamina - BURST_DRAIN_PER_S * dt);
      if (state.stamina <= 0) state.burst = false;
    } else {
      state.burst = false;
      state.stamina = Math.min(STAMINA_MAX, state.stamina + STAMINA_REGEN_PER_S * dt);
    }

    // Scroll the yard; distance follows from the camera.
    state.speed = ACT_SCROLL[state.act] * (state.burst ? BURST_SPEED_MULT : 1);
    state.cameraX += state.speed * dt;
    state.distanceM = state.cameraX / PX_PER_METER;

    // The turkey's vertical motion: a hop, then gravity, then the ground.
    t.ducking = Boolean(input && input.duck) && t.grounded;
    if (input && input.jump && t.grounded && !t.ducking) {
      t.vy = JUMP_SPEED;
      t.grounded = false;
    }
    if (!t.grounded) {
      t.vy -= GRAVITY * dt;
      t.feet += t.vy * dt;
      if (t.feet <= 0) {
        t.feet = 0;
        t.vy = 0;
        t.grounded = true;
      }
    }

    buildAhead();

    // The farmer gains while the turkey dawdles.
    state.farmerGap -= FARMER_CLOSE_PER_S * dt;
    if (state.farmerGap <= 0) {
      endRun('caught');
      return events | EVENT_OVER;
    }

    // Turkey's box, for the hazard checks below.
    const turkeyTop = GROUND_Y - t.feet - (t.ducking ? TURKEY_DUCK_H : TURKEY_STAND_H);
    const turkeyBottom = GROUND_Y - t.feet;

    if (state.invuln > 0) state.invuln -= dt;
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt * 2);

    // Fences: a low wooden wall. Clear it by being above its top.
    if (state.invuln <= 0) {
      for (const fence of state.fences) {
        if (fence.passed) continue;
        const left = fence.wx - state.cameraX + (FENCE_W / 2 - fence.hw);
        const right = fence.wx - state.cameraX + (FENCE_W / 2 + fence.hw);
        if (overlaps(left, right) && turkeyBottom > GROUND_Y - FENCE_H) {
          fence.passed = true;
          events |= EVENT_HIT;
          takeHit('fence');
          break;
        }
      }
    }
    // Oven pits: a hole in the ground. Only the ground is dangerous.
    if (state.invuln <= 0 && !state.over) {
      for (const oven of state.ovens) {
        if (oven.passed) continue;
        const left = oven.wx - state.cameraX + (OVEN_W / 2 - oven.hw);
        const right = oven.wx - state.cameraX + (OVEN_W / 2 + oven.hw);
        if (overlaps(left, right) && t.feet < 10) {
          oven.passed = true;
          events |= EVENT_HIT;
          takeHit('oven');
          break;
        }
      }
    }
    // Carving knives: a swinging blade high up. Ducking (or hopping over
    // the band) slips under it.
    if (state.invuln <= 0 && !state.over) {
      for (const knife of state.knives) {
        if (knife.passed) continue;
        const kx = knife.wx - state.cameraX;
        const bandTop = GROUND_Y - KNIFE_BAND_TOP;
        const bandBottom = GROUND_Y - KNIFE_BAND_BOTTOM;
        if (overlaps(kx - KNIFE_HALF_HIT, kx + KNIFE_HALF_HIT)
          && turkeyTop < bandBottom && turkeyBottom > bandTop) {
          knife.passed = true;
          events |= EVENT_HIT;
          takeHit('knife');
          break;
        }
      }
    }

    // Corn: score, stamina and a shove for the farmer.
    if (!state.over) {
      for (const corn of state.corns) {
        if (corn.taken) continue;
        const cx = corn.wx - state.cameraX;
        if (cx > t.x - 26 && cx < t.x + TURKEY_HIT_W + 26
          && corn.y > turkeyTop - 26 && corn.y < turkeyBottom + 26) {
          corn.taken = true;
          state.cornPoints += CORN_SCORE;
          state.stamina = Math.min(STAMINA_MAX, state.stamina + CORN_STAMINA);
          state.farmerGap += CORN_SHOVE_PX;
          events |= EVENT_CORN;
        }
      }
      // Gravy boats: a shield that eats one hit.
      for (const gravy of state.gravies) {
        const gx = gravy.wx - state.cameraX;
        if (gx > t.x - 30 && gx < t.x + TURKEY_HIT_W + 30 && !state.shield) {
          state.shield = true;
          state.gravies.splice(state.gravies.indexOf(gravy), 1);
          break;
        }
      }
    }

    // Sweep away whatever has scrolled off the left edge.
    const cutoff = state.cameraX - 160;
    for (const list of [state.fences, state.ovens, state.knives]) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].wx + (list[i].w ?? 60) < cutoff) list.splice(i, 1);
      }
    }
    for (let i = state.corns.length - 1; i >= 0; i -= 1) {
      if (state.corns[i].taken || state.corns[i].wx < cutoff) state.corns.splice(i, 1);
    }
    for (let i = state.gravies.length - 1; i >= 0; i -= 1) {
      if (state.gravies[i].wx < cutoff) state.gravies.splice(i, 1);
    }

    state.score = Math.floor(state.distanceM) + state.cornPoints;
    if (state.distanceM >= TOTAL_DISTANCE_M) {
      endRun('escaped');
      return events | EVENT_OVER;
    }
    return events;
  }

  return { state, reset, step };
}

// Re-exported for the step size the tests drive with.
export { STEP };
