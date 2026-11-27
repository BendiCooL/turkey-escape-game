// Turkey Run — shared tuning and stage definitions.
// One clear job: every number the game balances on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const GRAVITY = 2400;
export const JUMP_V = -830;
export const BASE_SPEED = 250;
export const MAX_SPEED = 400;
export const WIN_DISTANCE_M = 1000;
export const MAX_LIVES = 3;

// The farmer starts this far behind the turkey (pixels on screen).
export const FARMER_START_GAP = 280;
export const FARMER_MAX_GAP = 300;
// A clean run opens the gap this fast; a stumble closes it a lot.
export const GAP_RECOVER_PER_S = 9;
export const STUMBLE_GAP_LOSS = 55;
export const HIT_GAP_LOSS = 85;

export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 250,
    skyTop: '#f9c86e',
    skyBottom: '#ffe9b8',
    ground: '#b98a4a',
    grass: '#7fae4c',
    accent: '#d95f3b',
    hazards: ['hay', 'fence'],
    cornChance: 0.55,
  },
  {
    name: 'Garden',
    from: 250,
    to: 500,
    skyTop: '#f6b25e',
    skyBottom: '#ffdf9e',
    ground: '#8a6b3d',
    grass: '#5f9e4d',
    accent: '#e08a2e',
    hazards: ['hay', 'fence', 'knifeFall'],
    cornChance: 0.5,
  },
  {
    name: 'Kitchen',
    from: 500,
    to: 750,
    skyTop: '#e8874a',
    skyBottom: '#ffc27a',
    ground: '#7a5a48',
    grass: '#6e7f52',
    accent: '#c23b2e',
    hazards: ['oven', 'knifeThrow', 'knifeFall'],
    cornChance: 0.45,
  },
  {
    name: 'Forest',
    from: 750,
    to: 1000,
    skyTop: '#d97a52',
    skyBottom: '#f7b96a',
    ground: '#6b4a2f',
    grass: '#4e7d3a',
    accent: '#8a5a2e',
    hazards: ['log', 'branch', 'knifeThrow'],
    cornChance: 0.5,
  },
];

export function stageFor(distanceM) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distanceM >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}

// Speed grows with distance: the escape gets harder the further you run.
export function runSpeed(distanceM) {
  return Math.min(MAX_SPEED, BASE_SPEED + distanceM * 0.15);
}

// Seeded RNG (mulberry32) so screenshot scenes are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
