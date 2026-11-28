// DINNER BELL DASH — side-view ground runner. The turkey auto-runs right
// along a bright farmyard; the player jumps (Space / ↑ / click) over fences
// and oven pits and ducks (↓ / S) under swinging carving knives while the
// farmer closes in from behind. The one named mechanic is GOBBLE BURST: hold
// Shift (or double-tap Space) to burst — the farmer is shoved back ~40 px,
// one fence ahead is smashed, and stamina drains until corn refills it.
// 3 acts, 900 m to the Forest Gate, 3 lives, gravy-boat shield.
// No browser in here: pure state + fixed-step logic, driven by Node tests too.
import {
  ACTS, BURST_CORN_REFILL, BURST_DRAIN_PER_S, BURST_MIN_START, BURST_PUSH_PX,
  BURST_REGEN_PER_S, BURST_SMASH_RANGE_PX, BURST_SPEED_MULT, LIVES, PX_PER_M,
  STEP, TOTAL_DISTANCE_M, VIEW_H, VIEW_W, actAt,
} from './config.js';
import { createRandom } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_SHIELD = 4;
export const EVENT_OVER = 8;
export const EVENT_ACT = 16;
export const EVENT_BURST = 32;

export const TURKEY_X = 560;
export const GROUND_Y = 610;
export const TURKEY_SCALE = 2.3; // hero turkey ~190 px tall
export const FARMER_SCALE = 1.35; // farmer ~200 px tall
const RUN_SPEED = 220; // px/s world scroll — fast enough that one 1.0 s jump (220 px) clears an oven pit with margin
const GRAVITY = 2600;
const JUMP_VEL = -1300; // air time 1.0 s, ~220 px of travel — clears fences and pits
const TURKEY_W = 84; // forgiving hitbox: the drawn bird is wider than its body core
const TURKEY_H = 150;
const INVULN_TIME = 1.2;

function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function createWorld(rngSeed = 1) {
  let rng = createRandom(rngSeed);
  const state = {
    variant: 'C',
    distanceM: 0,
    score: 0,
    cornPoints: 0,
    lives: LIVES,
    shield: false,
    farmerGap: 280,
    act: 0,
    time: 0,
    stamina: 100,
    burst: false,
    turkey: { x: TURKEY_X, y: GROUND_Y - TURKEY_H, vy: 0, grounded: true, ducking: false },
    farmer: { x: TURKEY_X - 280, y: GROUND_Y - 40 },
    fences: [],
    knives: [],
    ovens: [],
    corns: [],
    gravy: [],
    decor: [],
    invuln: 0,
    over: false,
    escaped: false,
    cause: '',
    cameraX: 0,
    obstacleTimer: 1.4,
    cornTimer: 0.6,
    gravyTimer: 10,
    phase: 0,
    flash: 0,
  };

  function spawnObstacle() {
    const act = ACTS[state.act];
    const roll = rng.next();
    const wx = state.cameraX + VIEW_W + 100;
    if (roll < 0.42) {
      // Fence: visual 80 px wide, hitbox 44 px (the posts) so a jump clears it.
      state.fences.push({ wx, w: 80, h: 64, hw: 22, passed: false });
    } else if (roll < 0.72) {
      // A swinging knife at head height: duck under it (or jump clean over the arc).
      state.knives.push({ wx, y: GROUND_Y - 150, vy: 0, vx: -act.knifeSpeed * 0.7, angle: -0.4, spin: 0, kind: 'swing', baseY: GROUND_Y - 150 });
    } else {
      // An oven pit: a narrow hot gap in the ground, jump it (hitbox narrower than the glow).
      state.ovens.push({ wx, w: 110, h: 70, hw: 26, passed: false });
    }
    if (state.act >= 1 && rng.next() < 0.5) {
      state.fences.push({ wx: wx + rng.range(260, 360), w: 80, h: 64, hw: 22, passed: false });
    }
  }

  function spawnCornArc() {
    const wx = state.cameraX + VIEW_W + 80;
    const baseY = GROUND_Y - 280;
    for (let i = 0; i < 4; i += 1) {
      state.corns.push({ wx: wx + i * 48, y: baseY - Math.sin((i / 3) * Math.PI) * 40, taken: false });
    }
  }

  function reset() {
    rng = createRandom(rngSeed);
    state.distanceM = 0;
    state.score = 0;
    state.cornPoints = 0;
    state.lives = LIVES;
    state.shield = false;
    state.farmerGap = 280;
    state.act = 0;
    state.time = 0;
    state.stamina = 100;
    state.burst = false;
    state.turkey.x = TURKEY_X;
    state.turkey.y = GROUND_Y - TURKEY_H;
    state.turkey.vy = 0;
    state.turkey.grounded = true;
    state.turkey.ducking = false;
    state.farmer.x = TURKEY_X - 280;
    state.farmer.y = GROUND_Y - 40;
    state.fences = [];
    state.knives = [];
    state.ovens = [];
    state.corns = [];
    state.gravy = [];
    state.decor = [];
    state.invuln = 0;
    state.over = false;
    state.escaped = false;
    state.cause = '';
    state.cameraX = 0;
    state.obstacleTimer = 1.4;
    state.cornTimer = 0.6;
    state.gravyTimer = 10;
    state.phase = 0;
    state.flash = 0;
    for (let i = 0; i < 40; i += 1) {
      state.decor.push({ wx: i * 340 + rng.range(0, 200), y: rng.range(60, VIEW_H - 40), kind: rng.pick(['fence', 'stalk', 'hay', 'tree']) });
    }
    spawnObstacle();
    spawnCornArc();
  }

  function applyHit(kind) {
    if (state.invuln > 0 || state.over) return 0;
    if (state.shield) {
      state.shield = false;
      state.invuln = INVULN_TIME;
      state.flash = 0.4;
      return EVENT_SHIELD;
    }
    state.lives -= 1;
    state.invuln = INVULN_TIME;
    state.flash = 0.5;
    state.farmerGap -= 55;
    if (state.lives <= 0) {
      state.over = true;
      state.escaped = false;
      state.cause = kind === 'oven' ? 'roasted' : kind === 'fence' ? 'tripped' : 'carved';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  /** Advance one fixed step. `input` = { jump: bool (edge), duck: bool (held), burst: bool (held) }. */
  function step(dt, input, attract = false) {
    if (state.over) return 0;
    state.time += dt;
    state.phase += dt * 11;
    if (state.invuln > 0) state.invuln -= dt;
    if (state.flash > 0) state.flash -= dt;
    const act = ACTS[state.act];
    const t = state.turkey;

    // GOBBLE BURST: while held and stamina remains, run ~2x fast, drain
    // stamina; on activation shove the farmer back and smash one fence ahead.
    const wantBurst = attract ? false : (input?.burst ?? false);
    const wasBurst = state.burst;
    state.burst = wantBurst && (state.stamina > 0 || wasBurst) && state.stamina > 0;
    let events = 0;
    if (state.burst && !wasBurst) {
      if (state.stamina < BURST_MIN_START) {
        state.burst = false;
      } else {
        state.farmerGap = Math.min(340, state.farmerGap + BURST_PUSH_PX);
        // Smash the nearest fence ahead, inside smash range.
        let nearest = null;
        for (const f of state.fences) {
          const fx = f.wx - state.cameraX;
          if (fx > t.x && fx < t.x + BURST_SMASH_RANGE_PX && (nearest === null || f.wx < nearest.wx)) nearest = f;
        }
        if (nearest) state.fences = state.fences.filter((f) => f !== nearest);
        events |= EVENT_BURST;
      }
    }
    if (state.burst) {
      state.stamina = Math.max(0, state.stamina - BURST_DRAIN_PER_S * dt);
      if (state.stamina <= 0) state.burst = false;
    } else if (!wantBurst) {
      state.stamina = Math.min(100, state.stamina + BURST_REGEN_PER_S * dt);
    }

    // Jump / duck. Attract mode hops on its own so the title screen stays alive.
    const wantJump = attract ? (state.time % 2.2 < 0.06 && t.grounded) : (input?.jump ?? false);
    const ducking = attract ? false : (input?.duck ?? false);
    if (wantJump && t.grounded) {
      t.vy = JUMP_VEL;
      t.grounded = false;
    }
    t.ducking = ducking && t.grounded;
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - TURKEY_H) {
      t.y = GROUND_Y - TURKEY_H;
      t.vy = 0;
      t.grounded = true;
    }

    const scroll = RUN_SPEED * (state.burst ? BURST_SPEED_MULT : 1) * dt;
    state.cameraX += scroll;
    state.distanceM += scroll / PX_PER_M;
    state.score = Math.floor(state.distanceM) + state.cornPoints;
    const newAct = actAt(state.distanceM);
    if (newAct !== state.act) { state.act = newAct; events |= EVENT_ACT; }

    state.farmerGap -= act.farmerSpeed * 0.7 * dt;
    state.farmerGap = Math.min(340, state.farmerGap);
    state.farmer.x = state.turkey.x - state.farmerGap;
    state.farmer.y = GROUND_Y - 40 + Math.sin(state.time * 9) * 3;
    if (state.farmerGap <= 0) {
      state.over = true;
      state.escaped = false;
      state.cause = 'caught';
      return events | EVENT_OVER;
    }

    state.obstacleTimer -= dt;
    if (state.obstacleTimer <= 0) { spawnObstacle(); state.obstacleTimer = rng.range(act.spawnMin, act.spawnMax); }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) { spawnCornArc(); state.cornTimer = rng.range(2.2, 3.4); }
    state.gravyTimer -= dt;
    if (state.gravyTimer <= 0) {
      state.gravy.push({ wx: state.cameraX + VIEW_W + 100, y: GROUND_Y - 260, taken: false });
      state.gravyTimer = rng.range(16, 22);
    }

    // Turkey hitbox: ducking drops the height to 45% (knives swing over the head).
    const th = t.ducking ? TURKEY_H * 0.45 : TURKEY_H;
    const tx = t.x - TURKEY_W / 2;
    const ty = t.y + (TURKEY_H - th);

    for (const f of state.fences) {
      const fx = f.wx - state.cameraX;
      if (aabb(tx, ty, TURKEY_W, th, fx - f.hw, GROUND_Y - f.h, f.hw * 2, f.h)) events |= applyHit('fence');
    }
    state.fences = state.fences.filter((f) => f.wx > state.cameraX - 200);

    for (const k of state.knives) {
      k.wx += k.vx * dt;
      k.y = k.baseY + Math.sin(state.time * 2.2 + k.wx * 0.005) * 20;
      const kx = k.wx - state.cameraX;
      if (aabb(tx, ty, TURKEY_W, th, kx - 50, k.y - 12, 100, 24)) events |= applyHit('knife');
    }
    state.knives = state.knives.filter((k) => k.wx > state.cameraX - 200);

    for (const o of state.ovens) {
      const ox = o.wx - state.cameraX;
      // The oven is a pit: touching its hot mouth while on the ground burns.
      if (t.grounded && aabb(tx, ty, TURKEY_W, th, ox - o.hw, GROUND_Y - o.h, o.hw * 2, o.h)) events |= applyHit('oven');
    }
    state.ovens = state.ovens.filter((o) => o.wx > state.cameraX - 200);

    for (const c of state.corns) {
      if (c.taken) continue;
      const cx = c.wx - state.cameraX;
      if (Math.abs(cx - t.x) < 56 && Math.abs(c.y - (t.y + TURKEY_H / 2)) < 60) {
        c.taken = true;
        state.cornPoints += 25;
        state.score = Math.floor(state.distanceM) + state.cornPoints;
        state.farmerGap = Math.min(340, state.farmerGap + 30);
        state.stamina = Math.min(100, state.stamina + BURST_CORN_REFILL);
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((c) => !c.taken && c.wx > state.cameraX - 100);

    for (const g of state.gravy) {
      if (g.taken) continue;
      const gx = g.wx - state.cameraX;
      if (Math.abs(gx - t.x) < 60 && Math.abs(g.y - (t.y + TURKEY_H / 2)) < 64) {
        g.taken = true;
        state.shield = true;
        events |= EVENT_SHIELD;
      }
    }
    state.gravy = state.gravy.filter((g) => !g.taken && g.wx > state.cameraX - 100);

    if (state.distanceM >= TOTAL_DISTANCE_M) {
      state.over = true;
      state.escaped = true;
      state.cause = 'escaped';
      return events | EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}

export { STEP };
