// Everything the player sees: a bright daylight farmyard, a ~190 px turkey,
// a ~200 px farmer right behind it, glowing ovens, glinting knives, corn, a
// big thick HUD, title and end screens. One canvas, one coherent daylight
// palette, all art from art.js. Screens: title / play / paused / over.
import { ACTS, COLORS, FONT, TOTAL_DISTANCE_M, VIEW_H, VIEW_W } from './config.js';
import {
  drawBarn, drawCorn, drawCornStalk, drawFarmer, drawFence, drawForestGate,
  drawGravyBoat, drawHayBale, drawHeart, drawKnife, drawOven, drawTree, drawTurkey,
} from './art.js';
import { FARMER_SCALE, GROUND_Y, TURKEY_SCALE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Bright sun, top right, with a soft glow.
  const sunX = 1060;
  const sunY = 110;
  const sun = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  sun.addColorStop(0, COLORS.sunGlow);
  sun.addColorStop(1, 'rgba(255,217,77,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();
  // White clouds drifting slowly.
  ctx.fillStyle = COLORS.cloud;
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 320 - state.cameraX * 0.05) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    const cy = 60 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 78, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48, cy + 8, 46, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, state) {
  // Rolling green hills on the horizon.
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin((x + state.cameraX * 0.1) * 0.006) * 22);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Bright grass band, then the dirt track the turkey runs on.
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 26);
  ctx.fillStyle = COLORS.grassDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  ctx.fillStyle = COLORS.dirt;
  ctx.fillRect(0, GROUND_Y + 26, VIEW_W, VIEW_H - GROUND_Y - 26);
  // Dirt clods scrolling by.
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 211 - state.cameraX) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
    ctx.beginPath();
    ctx.ellipse(x, 668 + (i % 3) * 16, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackdrop(ctx, state) {
  // Barn in act 1, corn rows in act 2, pines in act 3 — parallax, slow.
  if (state.act === 0) {
    drawBarn(ctx, 1080 - (state.cameraX * 0.12) % 1500, GROUND_Y, 1);
    drawBarn(ctx, 260 - (state.cameraX * 0.12) % 1500, GROUND_Y, 0.65);
  } else if (state.act === 1) {
    for (let i = 0; i < 9; i += 1) {
      const x = ((i * 170 - state.cameraX * 0.3) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      drawCornStalk(ctx, x, GROUND_Y, 1.5, state.time * 1.2 + i);
    }
  } else {
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 220 - state.cameraX * 0.3) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      drawTree(ctx, x, GROUND_Y, 1.6);
    }
  }
  // The Forest Gate glows on the horizon as the turkey nears it.
  const remaining = TOTAL_DISTANCE_M - state.distanceM;
  if (remaining < 160) {
    const gateX = VIEW_W - 120 - remaining * 2;
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, 1 - remaining / 160);
    drawForestGate(ctx, gateX, GROUND_Y, 0.9, state.time);
    ctx.restore();
  }
}

function drawDecor(ctx, state) {
  for (const d of state.decor) {
    const x = d.wx - state.cameraX;
    if (x < -80 || x > VIEW_W + 80) continue;
    if (d.kind === 'fence') drawFence(ctx, x, GROUND_Y, 0.9);
    else if (d.kind === 'stalk') drawCornStalk(ctx, x, GROUND_Y, 0.9, state.time + d.wx);
    else if (d.kind === 'tree') drawTree(ctx, x, GROUND_Y, 0.9);
    else drawHayBale(ctx, x, GROUND_Y + 8, 0.9);
  }
}

function drawHud(ctx, state) {
  const remaining = Math.max(0, Math.ceil(TOTAL_DISTANCE_M - state.distanceM));
  // Big white panel, dark text — thick and readable at thumbnail size.
  ctx.fillStyle = COLORS.hudPanel;
  ctx.beginPath();
  ctx.roundRect(14, 12, 1252, 72, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(28,43,18,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 32px ${FONT}`;
  ctx.fillText(`SCORE ${state.score}`, 32, 48);
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillStyle = remaining < 120 ? '#c0392b' : COLORS.hudText;
  ctx.fillText(`FOREST ${remaining}m`, 330, 48);
  // Lives: three big hearts.
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('LIVES', 620, 48);
  for (let i = 0; i < 3; i += 1) drawHeart(ctx, 700 + i * 40, 48, 1.1, i < state.lives);
  if (state.shield) {
    ctx.fillStyle = '#8a6d1a';
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText('GRAVY SHIELD', 830, 48);
  }
  // Act label, right side.
  ctx.textAlign = 'right';
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(ACTS[state.act].name, 1248, 38);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = '#5a6b4a';
  ctx.fillText(ACTS[state.act].tag, 1248, 64);
  // GOBBLE BURST stamina meter, under the score.
  ctx.fillStyle = COLORS.hudPanelDark;
  ctx.beginPath();
  ctx.roundRect(14, 92, 340, 26, 13);
  ctx.fill();
  ctx.fillStyle = state.burst ? '#ffd94d' : COLORS.burst;
  ctx.beginPath();
  ctx.roundRect(16, 94, 336 * (state.stamina / 100), 22, 11);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(state.burst ? 'GOBBLE BURST!' : 'GOBBLE BURST · SHIFT', 24, 105);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(state.stamina)}%`, 344, 105);
  // Farmer threat meter: how close the net is.
  const threat = 1 - state.farmerGap / 340;
  ctx.fillStyle = COLORS.hudPanelDark;
  ctx.beginPath();
  ctx.roundRect(14, 126, 340, 26, 13);
  ctx.fill();
  ctx.fillStyle = threat > 0.66 ? COLORS.danger : threat > 0.33 ? '#ff9a3d' : '#5da83a';
  ctx.beginPath();
  ctx.roundRect(16, 128, 336 * threat, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 24, 139);
  ctx.textAlign = 'right';
  ctx.fillText(threat > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : threat > 0.33 ? 'CLOSING IN…' : 'FAR BEHIND', 344, 139);
}

function drawWorld(ctx, state) {
  drawSky(ctx, state);
  drawBackdrop(ctx, state);
  drawGround(ctx, state);
  drawDecor(ctx, state);
  for (const g of state.gravy) {
    const x = g.wx - state.cameraX;
    if (x > -60 && x < VIEW_W + 60) drawGravyBoat(ctx, x, g.y, 1.2, state.time * 2);
  }
  for (const c of state.corns) {
    const x = c.wx - state.cameraX;
    if (x > -40 && x < VIEW_W + 40) drawCorn(ctx, x, c.y, 1.15, state.time * 3 + c.wx);
  }
  for (const o of state.ovens) {
    const x = o.wx - state.cameraX;
    if (x > -160 && x < VIEW_W + 160) {
      // Oven pit: flames licking out of a hole, the oven body standing behind it.
      ctx.save();
      ctx.translate(x, GROUND_Y);
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.ellipse(0, 8, o.w / 2, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      drawOven(ctx, 0, -o.h + 14, 1.25, state.time);
      ctx.restore();
    }
  }
  for (const f of state.fences) {
    const x = f.wx - state.cameraX;
    if (x > -100 && x < VIEW_W + 100) drawFence(ctx, x, GROUND_Y, 1.4);
  }
  for (const k of state.knives) {
    const x = k.wx - state.cameraX;
    if (x > -140 && x < VIEW_W + 140) drawKnife(ctx, x, k.y, 1.6, k.angle);
  }
  // The chase, poster-style: farmer big behind, turkey big ahead.
  const t = state.turkey;
  const blink = state.invuln > 0 && Math.floor(state.time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  drawFarmer(ctx, state.farmer.x, state.farmer.y, FARMER_SCALE, state.phase);
  if (t.ducking) {
    ctx.save();
    ctx.translate(t.x, GROUND_Y);
    ctx.scale(1.5, 0.5);
    ctx.translate(-t.x, -GROUND_Y);
    drawTurkey(ctx, t.x, t.y + 81, TURKEY_SCALE, state.phase, 1);
    ctx.restore();
  } else {
    drawTurkey(ctx, t.x, t.y + 81, TURKEY_SCALE, t.grounded ? state.phase : 0.6, 1);
  }
  ctx.restore();
  if (state.burst) {
    // Speed lines + a golden burst ring while bursting.
    ctx.strokeStyle = 'rgba(255,217,77,0.9)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const lx = t.x - 90 - i * 34 - ((state.time * 900) % 34);
      ctx.beginPath();
      ctx.moveTo(lx, t.y + 30 + i * 42);
      ctx.lineTo(lx + 52, t.y + 30 + i * 42);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,217,77,0.7)';
    ctx.beginPath();
    ctx.arc(t.x, t.y + 75, 108 + Math.sin(state.time * 14) * 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.shield) {
    ctx.strokeStyle = 'rgba(247,232,201,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(t.x, t.y + 75, 104, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(226,59,46,${state.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(28,43,18,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx, state, best) {
  panel(ctx, 150, 100, 980, 520);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c0392b';
  ctx.font = `bold 78px ${FONT}`;
  ctx.fillText('DINNER BELL DASH', 640, 200);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('One turkey. One farmyard. One dinner bell.', 640, 244);
  ctx.fillStyle = '#5a6b4a';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Thanksgiving is tonight. The farmer, his oven and his carving', 640, 282);
  ctx.fillText('knife all want you on the table. Reach the Forest Gate — 900 m.', 640, 310);
  // The cast, drawn live on the title — clear of the text lines.
  drawTurkey(ctx, 400, 440, 1.6, state.phase, 1);
  drawFarmer(ctx, 250, 445, 1.1, state.phase);
  drawOven(ctx, 920, 480, 1.0, state.time);
  drawKnife(ctx, 810, 400, 1.1, -0.5);
  drawCorn(ctx, 540, 445, 1.1, state.time * 2);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('SPACE / ↑ / CLICK — jump  ·  ↓ / S — duck  ·  SHIFT — GOBBLE BURST', 640, 520);
  ctx.fillStyle = '#c0392b';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 566);
  if (best > 0) {
    ctx.fillStyle = '#5a6b4a';
    ctx.font = `18px ${FONT}`;
    ctx.fillText(`Best score: ${best}`, 640, 600);
  }
}

function drawOver(ctx, state, best) {
  const escaped = state.escaped;
  panel(ctx, 220, 110, 840, 500);
  ctx.textAlign = 'center';
  if (escaped) {
    drawForestGate(ctx, 880, 420, 0.75, state.time);
    drawTurkey(ctx, 430, 425, 1.5, state.phase, 1);
    ctx.fillStyle = '#3d8a2a';
    ctx.font = `bold 72px ${FONT}`;
    ctx.fillText('ESCAPED!', 640, 205);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = `24px ${FONT}`;
    ctx.fillText('You made it to the Forest Gate. No turkey dinner tonight!', 640, 490);
  } else {
    drawFarmer(ctx, 540, 400, 1.3, 0);
    drawTurkey(ctx, 730, 420, 1.1, 0, -1);
    ctx.fillStyle = COLORS.danger;
    ctx.font = `bold 72px ${FONT}`;
    const title = state.cause === 'roasted' ? 'ROASTED!' : state.cause === 'carved' ? 'CARVED!' : state.cause === 'tripped' ? 'TRIPPED!' : 'CAUGHT!';
    ctx.fillText(title, 640, 220);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = `24px ${FONT}`;
    const line = state.cause === 'roasted'
      ? 'The oven got you. The farmer is already preheating for next year.'
      : state.cause === 'carved'
        ? 'The carving knife found you. Dinner is served — almost.'
        : state.cause === 'tripped'
          ? 'You tripped on a fence. The farmer did not wait around.'
          : 'The farmer caught you. The dinner bell was already ringing.';
    ctx.fillText(line, 640, 490);
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`SCORE ${state.score}   ·   DISTANCE ${Math.floor(state.distanceM)} m   ·   BEST ${Math.max(best, state.score)}`, 640, 540);
  ctx.fillStyle = '#c0392b';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 580);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, best) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
      const ox = (canvas.width - VIEW_W * scale) / 2;
      const oy = (canvas.height - VIEW_H * scale) / 2;
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      drawWorld(ctx, state);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
      else if (screen === SCREEN_OVER) drawOver(ctx, state, best);
      else if (screen === SCREEN_PAUSED) {
        panel(ctx, 440, 280, 400, 140);
        ctx.textAlign = 'center';
        ctx.fillStyle = COLORS.hudText;
        ctx.font = `bold 40px ${FONT}`;
        ctx.fillText('PAUSED', 640, 340);
        ctx.font = `20px ${FONT}`;
        ctx.fillText('P — resume', 640, 380);
      }
    },
  };
}
