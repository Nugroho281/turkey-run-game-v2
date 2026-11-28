// Every picture in DINNER BELL DASH, drawn in code: no image files, no
// network. The turkey, the farmer, the oven, the knife, the corn, the barn
// and the Forest Gate are all flat canvas shapes in bright daylight, so a
// frame reads as a chase poster in three seconds. Each draw call takes an
// anchor (the left edge, and the ground line or the item's y) and a pose.
import { DAYLIGHT, GROUND_Y, VIEW_W } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

// -- the turkey --------------------------------------------------------------
// A big brown bird in full sprint, facing right. `pose` carries the run
// cycle (`phase`), how high the feet are (`feet`), whether it ducks, and
// whether GOBBLE BURST is on (golden outline + speed lines are the
// renderer's job; the bird itself just leans further forward).
export function drawTurkey(ctx, x, groundY, pose) {
  const { phase, feet, ducking, burst } = pose;
  const lift = feet;
  const bodyY = groundY - lift - (ducking ? 62 : 96);
  const squash = ducking ? 0.62 : 1;
  const lean = burst ? 0.16 : 0.06;
  ctx.save();
  ctx.translate(x + 42, bodyY);
  ctx.rotate(lean);
  ctx.scale(1, squash);

  // Tail fan: five dark feathers fanning up behind.
  ctx.fillStyle = DAYLIGHT.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(-0.5 + i * 0.32);
    ellipse(ctx, -58, -34, 10, 34);
    ctx.restore();
  }
  // Body: a fat brown oval.
  ctx.fillStyle = DAYLIGHT.turkeyBody;
  ellipse(ctx, 0, 0, 58, 46);
  // Wing: a lighter oval that pumps with the run.
  ctx.fillStyle = DAYLIGHT.turkeyWing;
  ctx.save();
  ctx.translate(-6, 4);
  ctx.rotate(Math.sin(phase) * 0.25 - 0.3);
  ellipse(ctx, 0, 0, 34, 22);
  ctx.restore();
  // Neck and head, stretched forward.
  ctx.fillStyle = DAYLIGHT.turkeyBody;
  ctx.save();
  ctx.translate(46, -38);
  ctx.rotate(-0.5);
  ellipse(ctx, 0, 0, 13, 30);
  ctx.restore();
  ctx.fillStyle = DAYLIGHT.turkeyHead;
  ellipse(ctx, 62, -62, 17, 15);
  // Beak, wattle and eye.
  ctx.fillStyle = DAYLIGHT.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(76, -66);
  ctx.lineTo(96, -60);
  ctx.lineTo(76, -56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = DAYLIGHT.turkeyWattle;
  ellipse(ctx, 66, -48, 5, 9);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 66, -66, 3, 3);
  ctx.restore();

  // Legs: two orange sticks scissoring with the run cycle.
  const swing = Math.sin(phase) * 22;
  const swing2 = Math.sin(phase + Math.PI) * 22;
  ctx.strokeStyle = '#ff9f1c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 30, groundY - lift - 52);
  ctx.lineTo(x + 30 + swing, groundY - lift);
  ctx.moveTo(x + 54, groundY - lift - 52);
  ctx.lineTo(x + 54 + swing2, groundY - lift);
  ctx.stroke();
  // Feet.
  ctx.fillStyle = '#ff9f1c';
  ellipse(ctx, x + 30 + swing + 6, groundY - lift - 2, 10, 4);
  ellipse(ctx, x + 54 + swing2 + 6, groundY - lift - 2, 10, 4);
}

// -- the farmer --------------------------------------------------------------
// A tall farmer in overalls and a straw hat, net raised high, pounding
// after the turkey from the left. He is drawn at his own screen x; the
// caller skips him when he has run off the left edge.
export function drawFarmer(ctx, x, groundY, phase) {
  const step = Math.sin(phase) * 18;
  const step2 = Math.sin(phase + Math.PI) * 18;
  ctx.save();
  ctx.translate(x, groundY);
  // Legs in dark overalls.
  ctx.strokeStyle = DAYLIGHT.farmerOveralls;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -92);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(10, -92);
  ctx.lineTo(10 + step2, 0);
  ctx.stroke();
  // Torso: shirt and overalls bib.
  ctx.fillStyle = DAYLIGHT.farmerShirt;
  roundRect(ctx, -24, -168, 52, 82, 12);
  ctx.fillStyle = DAYLIGHT.farmerOveralls;
  roundRect(ctx, -20, -120, 44, 34, 8);
  // Head and straw hat.
  ctx.fillStyle = DAYLIGHT.farmerSkin;
  ellipse(ctx, 4, -182, 16, 16);
  ctx.fillStyle = DAYLIGHT.farmerHat;
  ellipse(ctx, 4, -194, 24, 7);
  roundRect(ctx, -12, -208, 32, 14, 6);
  // Raised arm holding the net high behind him.
  ctx.strokeStyle = DAYLIGHT.farmerSkin;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(20, -150);
  ctx.lineTo(52, -196);
  ctx.stroke();
  // The net: a hoop on a stick, tilted forward over the turkey.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(52, -196);
  ctx.lineTo(74, -226);
  ctx.stroke();
  ctx.strokeStyle = DAYLIGHT.farmerNet;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(88, -238, 26, 18, -0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(68, -252);
  ctx.lineTo(108, -224);
  ctx.moveTo(68, -224);
  ctx.lineTo(108, -252);
  ctx.stroke();
  ctx.restore();
}

// -- hazards and pickups -----------------------------------------------------
export function drawFence(ctx, x, groundY) {
  ctx.fillStyle = DAYLIGHT.fenceDark;
  roundRect(ctx, x + 4, groundY - 64, 10, 64, 3);
  roundRect(ctx, x + 66, groundY - 64, 10, 64, 3);
  ctx.fillStyle = DAYLIGHT.fenceWood;
  roundRect(ctx, x, groundY - 58, 80, 12, 5);
  roundRect(ctx, x, groundY - 32, 80, 12, 5);
}

export function drawOven(ctx, x, groundY, time) {
  // A squat black oven with a glowing mouth and a flickering fire.
  const flick = Math.sin(time * 9) * 3;
  ctx.fillStyle = DAYLIGHT.ovenBody;
  roundRect(ctx, x, groundY - 70, 110, 70, 10);
  ctx.fillStyle = DAYLIGHT.ovenGlow;
  ellipse(ctx, x + 55, groundY - 30, 34, 24);
  ctx.fillStyle = DAYLIGHT.ovenFire;
  ctx.beginPath();
  ctx.moveTo(x + 32, groundY - 8);
  ctx.quadraticCurveTo(x + 42, groundY - 44 - flick, x + 55, groundY - 26);
  ctx.quadraticCurveTo(x + 68, groundY - 44 - flick, x + 78, groundY - 8);
  ctx.closePath();
  ctx.fill();
  // "HOT!" label above the oven.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + 55, groundY - 82);
}

export function drawKnife(ctx, x, groundY, phase) {
  // A carving knife swinging on its handle, blade glinting.
  const swing = Math.sin(phase) * 0.45;
  ctx.save();
  ctx.translate(x, groundY - 130);
  ctx.rotate(swing);
  ctx.fillStyle = DAYLIGHT.knifeHandle;
  roundRect(ctx, -8, -58, 16, 52, 7);
  ctx.fillStyle = DAYLIGHT.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-11, -58);
  ctx.lineTo(11, -58);
  ctx.lineTo(4, -148);
  ctx.quadraticCurveTo(0, -160, -6, -148);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = DAYLIGHT.knifeEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -62);
  ctx.lineTo(-4, -142);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.fillStyle = DAYLIGHT.cornYellow;
  ellipse(ctx, 0, 0, 11, 20);
  ctx.strokeStyle = '#e8a800';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-7, i * 10);
    ctx.lineTo(7, i * 10);
    ctx.stroke();
  }
  ctx.fillStyle = DAYLIGHT.cornGreen;
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.lineTo(-20, 26);
  ctx.lineTo(-2, 20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 12);
  ctx.lineTo(20, 26);
  ctx.lineTo(2, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawGravy(ctx, x, groundY) {
  ctx.fillStyle = DAYLIGHT.gravyBoat;
  ctx.beginPath();
  ctx.moveTo(x - 22, groundY - 26);
  ctx.quadraticCurveTo(x, groundY - 6, x + 22, groundY - 26);
  ctx.lineTo(x + 14, groundY - 40);
  ctx.lineTo(x - 14, groundY - 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = DAYLIGHT.gravy;
  ellipse(ctx, x, groundY - 32, 13, 5);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRAVY', x, groundY - 48);
}

// -- scenery -----------------------------------------------------------------
export function drawBarn(ctx, x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = DAYLIGHT.barn;
  ctx.fillRect(-90, -150, 180, 150);
  ctx.fillStyle = DAYLIGHT.barnRoof;
  ctx.beginPath();
  ctx.moveTo(-104, -148);
  ctx.lineTo(0, -208);
  ctx.lineTo(104, -148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = DAYLIGHT.barnTrim;
  ctx.fillRect(-26, -84, 52, 84);
  ctx.strokeStyle = DAYLIGHT.barnTrim;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.lineTo(0, 0);
  ctx.moveTo(-26, -42);
  ctx.lineTo(26, -42);
  ctx.stroke();
  ctx.restore();
}

export function drawPine(ctx, x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = DAYLIGHT.pineTrunk;
  ctx.fillRect(-7, -34, 14, 34);
  ctx.fillStyle = DAYLIGHT.pine;
  for (let i = 0; i < 3; i += 1) {
    const w = 62 - i * 14;
    const y = -30 - i * 42;
    ctx.beginPath();
    ctx.moveTo(-w / 2, y);
    ctx.lineTo(0, y - 52);
    ctx.lineTo(w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The Forest Gate: a wooden arch between two pines, the finish line.
export function drawGate(ctx, x, groundY) {
  drawPine(ctx, x - 120, groundY, 1.5);
  drawPine(ctx, x + 120, groundY, 1.5);
  ctx.fillStyle = DAYLIGHT.gateWood;
  roundRect(ctx, x - 90, groundY - 260, 26, 260, 8);
  roundRect(ctx, x + 64, groundY - 260, 26, 260, 8);
  roundRect(ctx, x - 104, groundY - 286, 208, 30, 10);
  ctx.fillStyle = DAYLIGHT.gateLeaf;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST GATE', x, groundY - 296);
}

// Sky furniture: sun, drifting clouds, rolling hills.
export function drawSky(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, DAYLIGHT.skyTop);
  grad.addColorStop(1, DAYLIGHT.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = DAYLIGHT.sunCore;
  ellipse(ctx, 1120, 96, 52, 52);
  ctx.fillStyle = DAYLIGHT.sun;
  ellipse(ctx, 1120, 96, 40, 40);
  ctx.fillStyle = DAYLIGHT.cloud;
  const drift = (time * 12) % (VIEW_W + 320);
  for (const [cx, cy, s] of [[220, 90, 1], [640, 150, 0.8], [1020, 70, 1.1]]) {
    const x = ((cx - drift + VIEW_W + 320) % (VIEW_W + 320)) - 160;
    ellipse(ctx, x, cy, 52 * s, 20 * s);
    ellipse(ctx, x + 34 * s, cy + 6, 40 * s, 16 * s);
    ellipse(ctx, x - 36 * s, cy + 8, 36 * s, 14 * s);
  }
  ctx.fillStyle = DAYLIGHT.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 60);
  ctx.quadraticCurveTo(320, GROUND_Y - 150, 640, GROUND_Y - 70);
  ctx.quadraticCurveTo(960, GROUND_Y - 140, VIEW_W, GROUND_Y - 60);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}
