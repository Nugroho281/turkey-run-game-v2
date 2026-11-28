// Tuning + shared constants for DINNER BELL DASH (variant C). No browser in
// here: the world module imports these and runs under Node tests as well as in
// the browser. Bright daylight palette — the whole point of this variant is
// that the chase reads at thumbnail size: blue sky, green field, red barn,
// a turkey ~190 px tall and a farmer ~200 px tall right behind it.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP = 1 / 60;

export const LIVES = 3;
export const TOTAL_DISTANCE_M = 900; // metres to the Forest Gate
export const PX_PER_M = 2.4; // world pixels per metre

// GOBBLE BURST — the one named mechanic: hold Shift (or double-tap Space) to
// burst. The burst shoves the farmer back, smashes one fence ahead, and drains
// stamina; eating corn refills it.
export const BURST_SPEED_MULT = 1.9;
export const BURST_PUSH_PX = 40;
export const BURST_DRAIN_PER_S = 45;
export const BURST_MIN_START = 15;
export const BURST_CORN_REFILL = 12;
export const BURST_REGEN_PER_S = 4;
export const BURST_SMASH_RANGE_PX = 260;

// The three escalating acts: name, distance span, farmer pressure, knife pace.
export const ACTS = [
  { name: 'ACT 1 · BARNYARD', from: 0, to: 300, farmerSpeed: 24, knifeSpeed: 240, ovenCount: 1, spawnMin: 1.5, spawnMax: 2.3, tag: 'The farmer is walking. The oven is lit.' },
  { name: 'ACT 2 · CORNFIELD', from: 300, to: 600, farmerSpeed: 32, knifeSpeed: 320, ovenCount: 2, spawnMin: 1.3, spawnMax: 2.0, tag: 'The farmer is running. Knives fly in pairs.' },
  { name: 'ACT 3 · FOREST GATE', from: 600, to: 900, farmerSpeed: 42, knifeSpeed: 400, ovenCount: 2, spawnMin: 1.1, spawnMax: 1.8, tag: 'The farmer is sprinting. The gate is close — run!' },
];

export function actAt(distanceM) {
  for (let i = ACTS.length - 1; i >= 0; i -= 1) if (distanceM >= ACTS[i].from) return i;
  return 0;
}

export const COLORS = {
  // Bright daylight sky.
  skyTop: '#2f9be8',
  skyMid: '#7cc4f2',
  skyLow: '#d8f0ff',
  sunCore: '#ffd94d',
  sunGlow: 'rgba(255,217,77,0.45)',
  cloud: 'rgba(255,255,255,0.92)',
  // Field.
  grass: '#69b23e',
  grassDark: '#4e8f2c',
  dirt: '#d9a55f',
  dirtDark: '#b9853f',
  hillFar: '#8fce5e',
  hillNear: '#5da83a',
  // Barn + hay.
  barnRed: '#c0392b',
  barnDark: '#8e2f26',
  barnTrim: '#fdf6e3',
  hay: '#f2c94c',
  hayDark: '#d9a92c',
  // Turkey.
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: '#c97b2d',
  turkeyHead: '#d97b4f',
  turkeyWattle: '#c0392b',
  // Farmer.
  farmerShirt: '#2f6db3',
  farmerOveralls: '#24507e',
  farmerSkin: '#e8b98a',
  farmerHat: '#e8c25a',
  // Hazards.
  ovenBody: '#3c3c46',
  ovenGlow: '#ff7a1a',
  ovenFire: '#ffc23d',
  knifeBlade: '#e8eef5',
  knifeHandle: '#4a2c14',
  cornLeaf: '#4e7a26',
  cornGold: '#f2c94c',
  gravy: '#f7e8c9',
  // HUD: white panels, dark text — readable on a bright sky.
  hudPanel: 'rgba(255,255,255,0.88)',
  hudPanelDark: 'rgba(20,40,10,0.72)',
  hudText: '#1c2b12',
  hudTextLight: '#fff8e0',
  hudAccent: '#e07840',
  danger: '#e23b2e',
  burst: '#ff9a3d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'dinner-bell-dash.best';
