// One frame of DINNER BELL DASH: the bright yard, the chase, the HUD,
// and the title / pause / end screens. The renderer only reads the world
// state and the screen name; it never steps the world, so a staged shot
// and a live frame go through the same code.
import {
  DAYLIGHT,
  FARMER_START_GAP,
  GROUND_Y,
  PX_PER_METER,
  TOTAL_DISTANCE_M,
  VIEW_H,
  VIEW_W,
} from './config.js';
import {
  drawBarn,
  drawCorn,
  drawFarmer,
  drawFence,
  drawGate,
  drawGravy,
  drawKnife,
  drawOven,
  drawPine,
  drawSky,
  drawTurkey,
} from './art.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = DAYLIGHT.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
}

function bigText(ctx, text, x, y, size, color, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawGround(ctx, cameraX) {
  ctx.fillStyle = DAYLIGHT.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 26);
  ctx.fillStyle = DAYLIGHT.dirt;
  ctx.fillRect(0, GROUND_Y + 26, VIEW_W, VIEW_H - GROUND_Y - 26);
  // Dirt speckles scrolling with the yard.
  ctx.fillStyle = DAYLIGHT.dirtDark;
  const offset = cameraX % 90;
  for (let x = -offset; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.ellipse(x + 30, GROUND_Y + 62, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 64, GROUND_Y + 92, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScenery(ctx, cameraX) {
  // The barn and pines drift by slower than the yard (parallax).
  const barnX = 1060 - ((cameraX * 0.15) % 1500);
  drawBarn(ctx, barnX, GROUND_Y, 0.9);
  for (let i = 0; i < 4; i += 1) {
    const span = 1500;
    const pineX = ((i * 380 - cameraX * 0.35) % span + span) % span - 80;
    drawPine(ctx, pineX, GROUND_Y, 0.8 + (i % 2) * 0.25);
  }
}

function drawWorld(ctx, state) {
  drawSky(ctx, state.time);
  drawScenery(ctx, state.cameraX);
  drawGround(ctx, state.cameraX);

  // The Forest Gate, waiting at 900 m.
  const gateX = TOTAL_DISTANCE_M * PX_PER_METER - state.cameraX;
  if (gateX > -260 && gateX < VIEW_W + 260) drawGate(ctx, gateX, GROUND_Y);

  for (const corn of state.corns) {
    if (corn.taken) continue;
    const x = corn.wx - state.cameraX;
    if (x > -40 && x < VIEW_W + 40) drawCorn(ctx, x, corn.y);
  }
  for (const gravy of state.gravies) {
    const x = gravy.wx - state.cameraX;
    if (x > -40 && x < VIEW_W + 40) drawGravy(ctx, x, GROUND_Y);
  }
  for (const fence of state.fences) {
    const x = fence.wx - state.cameraX;
    if (x > -120 && x < VIEW_W + 120) drawFence(ctx, x, GROUND_Y);
  }
  for (const oven of state.ovens) {
    const x = oven.wx - state.cameraX;
    if (x > -140 && x < VIEW_W + 140) drawOven(ctx, x, GROUND_Y, state.time);
  }
  for (const knife of state.knives) {
    const x = knife.wx - state.cameraX;
    if (x > -80 && x < VIEW_W + 80) {
      drawKnife(ctx, x, GROUND_Y, state.time * 2.4 + knife.phase);
    }
  }

  // The farmer, chasing from behind at the current gap.
  const farmerX = state.turkey.x - state.farmerGap;
  if (farmerX > -240 && farmerX < VIEW_W) {
    drawFarmer(ctx, farmerX, GROUND_Y, state.time * 11);
  }

  // GOBBLE BURST: a golden ring and speed lines around the turkey.
  if (state.burst) {
    ctx.strokeStyle = 'rgba(255, 180, 0, 0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(state.turkey.x + 42, GROUND_Y - state.turkey.feet - 90, 96, 84, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i += 1) {
      const y = 180 + i * 86;
      const len = 60 + ((i * 37) % 50);
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(60 + len, y);
      ctx.stroke();
    }
  }

  drawTurkey(ctx, state.turkey.x, GROUND_Y, {
    phase: state.time * 11,
    feet: state.turkey.feet,
    ducking: state.turkey.ducking,
    burst: state.burst,
  });

  // A red flash while the turkey is reeling from a hit.
  if (state.hitFlash > 0) {
    ctx.fillStyle = `rgba(217, 38, 38, ${state.hitFlash * 0.28})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function drawHud(ctx, state) {
  const forestLeft = Math.max(0, TOTAL_DISTANCE_M - Math.floor(state.distanceM));
  panel(ctx, 20, 16, 300, 64);
  bigText(ctx, `SCORE ${state.score}`, 36, 48, 30, DAYLIGHT.hudInk, 'left');
  panel(ctx, 470, 16, 340, 64);
  bigText(ctx, `FOREST ${forestLeft}m`, 640, 40, 30, DAYLIGHT.hudInk);
  bigText(ctx, `ACT ${state.act + 1} — ${['Barnyard', 'Cornfield', 'Forest Gate'][state.act]}`, 640, 66, 15, DAYLIGHT.hudInk);
  panel(ctx, 980, 16, 280, 64);
  ctx.font = '34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < state.lives ? '♥' : '♡';
  ctx.fillStyle = DAYLIGHT.heart;
  ctx.fillText(hearts, 1120, 48);

  // BURST meter, bottom left; the FARMER bar, bottom right.
  panel(ctx, 20, VIEW_H - 64, 320, 44);
  bigText(ctx, 'BURST', 36, VIEW_H - 42, 20, DAYLIGHT.hudInk, 'left');
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.roundRect(120, VIEW_H - 52, 200, 20, 10);
  ctx.fill();
  ctx.fillStyle = state.burst ? '#ff8c00' : DAYLIGHT.burstFill;
  ctx.beginPath();
  ctx.roundRect(120, VIEW_H - 52, Math.max(0, 200 * (state.stamina / 100)), 20, 10);
  ctx.fill();

  panel(ctx, VIEW_W - 360, VIEW_H - 64, 340, 44);
  bigText(ctx, 'FARMER', VIEW_W - 344, VIEW_H - 42, 20, DAYLIGHT.hudInk, 'left');
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 246, VIEW_H - 52, 200, 20, 10);
  ctx.fill();
  const gapRatio = Math.max(0, Math.min(1, state.farmerGap / (FARMER_START_GAP + 140)));
  ctx.fillStyle = DAYLIGHT.farmerFill;
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 246, VIEW_H - 52, 200 * gapRatio, 20, 10);
  ctx.fill();

  if (state.shield) {
    panel(ctx, 360, VIEW_H - 64, 190, 44);
    bigText(ctx, '🛡 GRAVY SHIELD', 455, VIEW_H - 42, 18, DAYLIGHT.hudInk);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'DINNER BELL DASH', 640, 108, 72, '#8a2f1d');
  bigText(ctx, 'The farmer rang the dinner bell. Run 900 m to the Forest Gate!', 640, 168, 26, DAYLIGHT.hudInk);
  bigText(ctx, 'SPACE / ↑ / CLICK — jump the fence and the oven', 640, 232, 24, DAYLIGHT.hudInk);
  bigText(ctx, '↓ / S — duck under the carving knife', 640, 268, 24, DAYLIGHT.hudInk);
  bigText(ctx, 'SHIFT (hold) / double-tap SPACE — GOBBLE BURST', 640, 304, 24, DAYLIGHT.hudInk);
  bigText(ctx, 'Corn refills BURST · Gravy boat blocks one hit · 3 lives', 640, 340, 24, DAYLIGHT.hudInk);
  bigText(ctx, 'P — pause      M — mute', 640, 386, 22, DAYLIGHT.hudInk);
  // The cast, drawn small in a row.
  drawTurkey(ctx, 430, 520, { phase: 0.6, feet: 0, ducking: false, burst: false });
  drawFarmer(ctx, 640, 520, 0.6);
  drawFence(ctx, 780, 520);
  drawOven(ctx, 900, 520, 0);
  drawCorn(ctx, 1060, 480);
  bigText(ctx, 'Press SPACE or click to run!', 640, 620, 30, '#8a2f1d');
}

const END_TITLES = {
  escaped: 'ESCAPED!',
  caught: 'CAUGHT!',
  fence: 'TRIPPED!',
  oven: 'ROASTED!',
  knife: 'CARVED!',
};

const END_LINES = {
  escaped: 'You reached the Forest Gate. Thanksgiving is cancelled!',
  caught: 'The farmer grabbed you. Dinner is served...',
  fence: 'You tripped over a fence and the farmer caught up.',
  oven: 'You fell into the oven. Thanksgiving is served...',
  knife: 'The carving knife caught you. Dinner is served...',
};

function drawEnd(ctx, state) {
  ctx.fillStyle = state.escaped ? 'rgba(38, 90, 40, 0.82)' : 'rgba(90, 30, 20, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const title = END_TITLES[state.cause] ?? 'CAUGHT!';
  bigText(ctx, title, 640, 220, 84, '#ffffff');
  bigText(ctx, END_LINES[state.cause] ?? '', 640, 300, 26, '#ffffff');
  bigText(ctx, `SCORE ${state.score}   ·   ${Math.floor(state.distanceM)} m of 900 m`, 640, 360, 30, '#ffe9a8');
  bigText(ctx, 'Press SPACE or click to run again!', 640, 440, 28, '#ffffff');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'PAUSED', 640, 330, 72, '#ffffff');
  bigText(ctx, 'Press P to keep running', 640, 400, 26, '#ffffff');
}

// Draw one frame. `screen` is 'title' | 'play' | 'paused' | 'over'.
export function renderFrame(ctx, world, screen) {
  const state = world.state;
  drawWorld(ctx, state);
  if (screen === 'play' || screen === 'paused') drawHud(ctx, state);
  if (screen === 'title') drawTitle(ctx, state);
  if (screen === 'over') drawEnd(ctx, state);
  if (screen === 'paused') drawPaused(ctx);
}
