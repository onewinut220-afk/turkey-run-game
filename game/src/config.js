// Gobble Dash — The Great Turkey Escape: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Pixels per metre: distance and the farmer's gap are tracked in metres. */
export const PX_PER_M = 32;

/** How far the turkey must run to reach the woods and escape Thanksgiving dinner. */
export const ESCAPE_DISTANCE = 600;

export const TURKEY_X = 320;

export const TURKEY = {
  width: 64,
  height: 78,
  slideHeight: 42,
  jumpVelocity: 1100,
  /** Second jump in the air (double jump): a little weaker, for recovering a mistimed hop. */
  doubleJumpVelocity: 950,
  gravity: 2000,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** The farmer starts this far behind (metres); 0 means caught. */
export const GAP_START = 26;
export const GAP_MAX = 30;
export const GAP_HIT_LOSS = 7;
export const GAP_RECOVER = 0.35; // metres per second while running clean
export const GAP_FEATHER = 6;
export const GAP_MUD_LOSS = 2;

export const SPEED = {
  start: 300, // px/s
  perLevel: 26,
  max: 540,
  sprintBonus: 0.18, // holding Right/D runs faster (and scores faster)
  brakeFactor: 0.72, // holding Left/A slows down; the gap recovers faster
};

/** Seconds of play per level; speed and spawn rate grow with it. */
export const LEVEL = { seconds: 25, max: 10 };

export const SPAWN = {
  intervalStart: 1.05,
  intervalMin: 0.5,
  intervalScale: 0.92, // per level
};

export const PICKUP_POINTS = { corn: 10, pumpkin: 25, feather: 50 };

/** How many obstacles / pickups can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 96;

export const PALETTE = {
  skyMorning: ['#ffd98a', '#ffedb8', '#fff6d8'],
  skyDusk: ['#2b2a55', '#7a4a7d', '#e07a5f'],
  sun: '#ffcf4d',
  moon: '#f4f1de',
  hillFar: '#8fae6b',
  hillNear: '#6d9a52',
  groundTop: '#7fb069',
  ground: '#5d8a4a',
  dirt: '#8a5a33',
  dirtDark: '#6e4525',
  barn: '#a63d2f',
  barnRoof: '#7e2c22',
  tree: '#3e6b34',
  treeTrunk: '#5a3a22',
  fence: '#9c6b3f',
  turkeyBody: '#8a5a2e',
  turkeyDark: '#6b421f',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c96f2e'],
  turkeyHead: '#e8e0d0',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a541',
  turkeyLeg: '#e07b39',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9b36c',
  oven: '#5a5f6b',
  ovenDark: '#3a3e47',
  ovenFire: '#ff7b2f',
  knifeBlade: '#d7dde6',
  knifeHandle: '#4a2f1d',
  hay: '#e0b34c',
  pumpkin: '#e67e22',
  corn: '#f2c94c',
  feather: '#ffd94d',
  panel: 'rgba(20, 24, 18, 0.72)',
  text: '#fff8e7',
  muted: '#d8cdb4',
  danger: '#ff5a4d',
  good: '#7ddc6a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
