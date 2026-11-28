// Tuning and daylight palette for DINNER BELL DASH, the bright farmyard chase.
// Every number here is this variant's own: a turkey sprints right across a
// sunny yard toward the Forest Gate 900 m away while a farmer closes in
// from behind. The runner is a side view on a 1280x720 stage; the ground
// line sits at GROUND_Y and the turkey holds a fixed screen slot while the
// world scrolls past it.

// The simulation advances in fixed 1/60 s ticks so a seed replays exactly.
export const STEP = 1 / 60;
// How far the Forest Gate is, in metres.
export const TOTAL_DISTANCE_M = 900;
// The y of the ground line on the 1280x720 stage.
export const GROUND_Y = 610;
export const VIEW_W = 1280;
export const VIEW_H = 720;

// The turkey's fixed screen slot: the left edge of its hitbox.
export const TURKEY_HOME_X = 300;
export const TURKEY_HIT_W = 84;
export const TURKEY_STAND_H = 120;
export const TURKEY_DUCK_H = 62;

// World scale: how many pixels one metre of running is worth.
export const PX_PER_METER = 11.5;
// Scroll speed per act, in pixels per second (Barnyard, Cornfield, Gate).
export const ACT_SCROLL = [230, 258, 288];
// Where each act begins, in metres.
export const ACT_EDGES_M = [300, 600];
export const ACT_NAMES = ['Barnyard', 'Cornfield', 'Forest Gate'];

// Jump tuning: a single hop carries the turkey about one second of air
// and roughly 240 px of height, enough to clear a fence or an oven pit
// when the hop starts with the obstacle 10-140 px ahead.
export const JUMP_SPEED = 920;
export const GRAVITY = 1750;

// GOBBLE BURST: hold Shift (or double-tap Space) to surge forward. It
// shoves the farmer back, smashes the nearest fence ahead and drains
// stamina; corn cobs refill it.
export const STAMINA_MAX = 100;
export const STAMINA_MIN_BURST = 20;
export const BURST_DRAIN_PER_S = 30;
export const STAMINA_REGEN_PER_S = 5;
export const BURST_SHOVE_PX = 40;
export const BURST_SPEED_MULT = 1.55;
export const BURST_SMASH_REACH_PX = 500;
export const CORN_STAMINA = 12;

// Corn: score, farmer shove and stamina per cob.
export const CORN_SCORE = 25;
export const CORN_SHOVE_PX = 30;
// The farmer: how far behind he starts, how fast he closes in, and how
// much ground a hit costs.
export const FARMER_START_GAP = 180;
export const FARMER_CLOSE_PER_S = 9;
export const HIT_GAP_COST = 70;
export const LIVES_START = 3;
export const INVULN_SECONDS = 2;

// Obstacles: visual size and the narrower hitbox inside it (half-width).
export const FENCE_W = 80;
export const FENCE_H = 64;
export const FENCE_HALF_HIT = 22;
export const OVEN_W = 110;
export const OVEN_H = 70;
export const OVEN_HALF_HIT = 26;
// The carving knife sweeps a band above the ground; a ducking turkey
// (62 px tall) fits underneath it, a standing one (120 px) does not.
export const KNIFE_HALF_HIT = 16;
export const KNIFE_BAND_TOP = 170;
export const KNIFE_BAND_BOTTOM = 95;

// Bright daylight palette: blue sky, green field, red barn.
export const DAYLIGHT = {
  skyTop: '#79c4f2',
  skyBottom: '#d9f0ff',
  sun: '#ffd94d',
  sunCore: '#fff3b0',
  cloud: '#ffffff',
  hillFar: '#8fce7e',
  hillNear: '#6db95e',
  grass: '#58b368',
  dirt: '#b07a45',
  dirtDark: '#96683a',
  barn: '#c9402f',
  barnRoof: '#8f2b1e',
  barnTrim: '#f5e9d0',
  pine: '#2f7d46',
  pineTrunk: '#6b4a2b',
  gateWood: '#7a5230',
  gateLeaf: '#3f8f4f',
  fenceWood: '#8a5a2b',
  fenceDark: '#6e451f',
  ovenBody: '#3a3a40',
  ovenFire: '#ff7a1a',
  ovenGlow: '#ffb347',
  knifeBlade: '#dfe6ec',
  knifeEdge: '#ffffff',
  knifeHandle: '#5b3a1e',
  cornYellow: '#ffd21f',
  cornGreen: '#3f9e4d',
  gravyBoat: '#f2ede2',
  gravy: '#8a5a2b',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6e451f',
  turkeyWing: '#a06a35',
  turkeyTail: '#5d3a1a',
  turkeyHead: '#e8b48a',
  turkeyBeak: '#ff9f1c',
  turkeyWattle: '#d92626',
  farmerSkin: '#e8b48a',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2b4a7a',
  farmerHat: '#e8d27a',
  farmerNet: '#c8c8c8',
  hudInk: '#20301f',
  hudPanel: 'rgba(255, 255, 255, 0.88)',
  burstFill: '#ffb400',
  farmerFill: '#d92626',
  heart: '#e63946',
};
