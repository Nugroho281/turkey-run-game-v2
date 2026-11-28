// The autopilot that plays DINNER BELL DASH headlessly, and the staged
// scenes the screenshot queries pose. The autopilot reads only the world
// state (the same numbers the browser driver sees) and answers with the
// same three inputs a player has: jump, duck, burst. Staging builds each
// screenshot's frame from a real or hand-placed state so every shot is a
// genuine render of the game's own code.
import {
  FENCE_H,
  FENCE_HALF_HIT,
  FENCE_W,
  GROUND_Y,
  OVEN_HALF_HIT,
  OVEN_W,
  PX_PER_METER,
  STEP,
} from './config.js';

// -- autopilot ---------------------------------------------------------------
export function autopilot(state) {
  const out = { jump: false, duck: false, burst: false };
  const t = state.turkey;
  if (!t || state.over || !t.grounded) return out;
  const tx = t.x;

  // The nearest hazard of each kind still ahead of the turkey.
  const nearestAhead = (list) => {
    let best = null;
    for (const o of list) {
      const sx = o.wx - state.cameraX;
      if (sx > tx - 60 && (best === null || sx < best)) best = sx;
    }
    return best;
  };
  const fenceX = nearestAhead(state.fences);
  const ovenX = nearestAhead(state.ovens);
  const knifeX = nearestAhead(state.knives);

  // A fence or an oven pit in the hop window: hop it — unless an oven
  // sits where the hop would land, in which case burst through the fence
  // instead and hop the oven once it arrives on its own.
  const fenceNear = fenceX !== null && fenceX > tx + 10 && fenceX < tx + 140;
  const ovenNear = ovenX !== null && ovenX > tx + 10 && ovenX < tx + 140;
  if (fenceNear || ovenNear) {
    const landingOven = state.ovens.some((o) => {
      const ox = o.wx - state.cameraX;
      return ox > tx + 160 && ox < tx + 480;
    });
    if (landingOven && state.stamina > 40) out.burst = true;
    else out.jump = true;
    return out;
  }

  // A knife in the duck window: stay low until it has swung past.
  if (knifeX !== null && knifeX > tx - 100 && knifeX < tx + 260) {
    out.duck = true;
    return out;
  }

  // A high corn with nothing threatening: hop up and grab it.
  for (const corn of state.corns) {
    if (corn.taken) continue;
    const cx = corn.wx - state.cameraX;
    if (corn.y < 460 && cx > tx + 60 && cx < tx + 130) {
      out.jump = true;
      break;
    }
  }

  // The farmer breathing down the turkey's neck: burst to shove him back.
  if (state.farmerGap < 110 && state.stamina > 30) out.burst = true;
  return out;
}

// Run the world forward with a pilot until it ends or a limit is hit.
// Returns the world, for chaining.
export function simulate(world, pilot, maxSteps = 20000) {
  for (let i = 0; i < maxSteps && !world.state.over; i += 1) {
    world.step(STEP, pilot(world.state), true);
  }
  return world;
}

const lazyPilot = () => ({ jump: false, duck: false, burst: false });

// -- staged scenes -----------------------------------------------------------
// Each pose mutates the world into one frozen frame and returns the screen
// the frame belongs to. Cover and title are hand-placed for composition;
// play and end are real simulated runs, frozen mid-flight.

function poseCover(world) {
  world.reset();
  const s = world.state;
  // Deep in Act 3 with the gate 163 m out, mid-hop over a fence, an oven
  // glowing and a knife swinging in the same frame.
  s.distanceM = 737;
  s.cameraX = 737 * PX_PER_METER;
  s.cornPoints = 275;
  s.score = 1012;
  s.act = 2;
  s.stamina = 65;
  s.farmerGap = 150;
  s.time = 12.5;
  s.turkey.feet = 140;
  s.turkey.vy = 0;
  s.turkey.grounded = false;
  s.fences.push({ wx: s.cameraX + 560, w: FENCE_W, h: FENCE_H, hw: FENCE_HALF_HIT, passed: false });
  s.ovens.push({ wx: s.cameraX + 760, w: OVEN_W, h: 70, hw: OVEN_HALF_HIT, passed: false });
  s.knives.push({ wx: s.cameraX + 950, phase: 0.6, passed: false });
  s.corns.push(
    { wx: s.cameraX + 566, y: GROUND_Y - 132, taken: false },
    { wx: s.cameraX + 600, y: GROUND_Y - 172, taken: false },
    { wx: s.cameraX + 634, y: GROUND_Y - 132, taken: false },
    { wx: s.cameraX + 420, y: GROUND_Y - 28, taken: false },
  );
  return 'play';
}

function poseTitle(world) {
  world.reset();
  return 'title';
}

function posePlay(world) {
  // A real autopilot run frozen once it passes 550 m, mid-Act 2.
  world.reset();
  for (let i = 0; i < 20000 && !world.state.over && world.state.distanceM < 550; i += 1) {
    world.step(STEP, autopilot(world.state), true);
  }
  return 'play';
}

function poseEnd(world, outcome) {
  if (outcome === 'caught') {
    simulate(world, lazyPilot);
  } else {
    simulate(world, autopilot);
  }
  return 'over';
}

// Stage one of the named shots: 'cover' | 'title' | 'play' | 'end'.
// Returns the screen to render.
export function stageShot(world, name, outcome = 'escaped') {
  if (name === 'cover') return poseCover(world);
  if (name === 'title') return poseTitle(world);
  if (name === 'play') return posePlay(world);
  if (name === 'end') return poseEnd(world, outcome);
  return 'title';
}
