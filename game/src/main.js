// Turkey Run — game loop and state machine.
// One clear job: title -> run -> caught/escaped, and the screenshot scenes.

import { VIEW_W, VIEW_H, GROUND_Y, FARMER_START_GAP, MAX_LIVES, WIN_DISTANCE_M, runSpeed, STUMBLE_GAP_LOSS, HIT_GAP_LOSS } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { drawHUD, drawTitle, drawEnd } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const sound = new SoundBank();

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene'); // title | play | chase | caught | escaped

const game = {
  state: 'title', // title | playing | caught | escaped
  score: 0,
  lives: MAX_LIVES,
  distanceAtStart: 0,
  turkey: new Turkey(),
  farmer: new Farmer(),
  world: new World(20261127),
  autopilot: false,
  time: 0,
};

function resetRun(seed) {
  game.turkey = new Turkey();
  game.farmer = new Farmer();
  game.farmer.gap = FARMER_START_GAP;
  game.world = new World(seed || 20261127);
  game.score = 0;
  game.lives = MAX_LIVES;
  game.state = 'playing';
}

function startRun() {
  sound.ensure();
  sound.gobble();
  resetRun(20261127);
}

// Canned states for screenshots: the real game, pre-seeded.
function applyScene() {
  if (!scene) return;
  if (scene === 'title') {
    game.state = 'title';
  } else if (scene === 'play' || scene === 'chase') {
    resetRun(scene === 'chase' ? 777 : 20261127);
    game.autopilot = true;
    game.world.worldX = scene === 'chase' ? 5200 : 2100; // ~520 m / ~210 m in
    game.score = scene === 'chase' ? 1240 : 640;
    game.lives = scene === 'chase' ? 2 : 3;
    if (scene === 'chase') game.farmer.gap = 62; // farmer right behind
  } else if (scene === 'caught' || scene === 'escaped') {
    resetRun(20261127);
    game.score = scene === 'caught' ? 860 : 2140;
    game.lives = scene === 'caught' ? 0 : 2;
    // Show the right countryside behind the end screen.
    game.world.worldX = scene === 'escaped' ? 10000 : 5200;
    game.state = scene;
  }
}

function autopilot(dt) {
  // Demo driver for screenshots: jump over ground hazards, duck under high ones.
  const t = game.turkey;
  if (!t.grounded || game.state !== 'playing') return;
  for (const o of game.world.obstacles) {
    const dx = o.x - t.x;
    if (o.type === 'branch' || o.type === 'knifeThrow') {
      if (dx > 0 && dx < 170) {
        // Fake a duck by holding the key state through the input object.
        input.keys.add('ArrowDown');
        setTimeout(() => input.keys.delete('ArrowDown'), 220);
      }
    } else if (o.type !== 'knifeFall' || o.phase === 'stuck') {
      if (dx > 0 && dx < 190) {
        input.pressed.add('Space');
      }
    }
  }
}

function update(dt) {
  game.time += dt;
  if (game.state === 'title') {
    if (input.jumpPressed() || input.restartPressed()) {
      input.endFrame();
      startRun();
    }
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    if (input.restartPressed()) {
      input.endFrame();
      startRun();
    }
    return;
  }

  // --- playing ---
  if (input.hit('KeyM')) sound.muted = !sound.muted;
  if (game.autopilot) autopilot(dt);

  let speed = runSpeed(game.world.distanceM);
  if (input.slowHeld()) speed *= 0.55;
  if (input.fastHeld()) speed *= 1.25;
  if (game.turkey.stumble > 0) speed *= 0.6;

  const action = game.turkey.update(dt, input, speed);
  if (action === 'jump') sound.jump();

  const events = game.world.update(dt, speed, game.turkey, sound);

  if (events.corn > 0) {
    game.score += 50 * events.corn;
    sound.corn();
  }
  if (events.stumble) {
    game.turkey.stumble = 0.5;
    game.farmer.closeIn(STUMBLE_GAP_LOSS);
    sound.stumble();
  }
  if (events.damage && game.turkey.invincible <= 0) {
    game.lives -= 1;
    game.turkey.invincible = 2;
    game.farmer.closeIn(HIT_GAP_LOSS);
    sound.hit();
    if (game.lives <= 0) {
      game.state = 'caught';
      sound.caught();
      input.endFrame();
      return;
    }
  }

  // Score ticks up with distance.
  game.score += speed * dt * 0.12;
  game.farmer.update(dt, speed, !events.stumble && !events.damage);

  if (game.farmer.caught) {
    game.state = 'caught';
    sound.caught();
  } else if (game.world.won) {
    game.score += 500; // escape bonus
    game.state = 'escaped';
    sound.escaped();
  }
  sound.updateMusic(dt, game.state === 'playing');
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  game.world.draw(ctx, game.turkey.x);
  // The farmer runs behind the turkey, visible when the gap is small.
  const fx = game.farmer.screenX(game.turkey.x);
  if (game.state !== 'title' && fx > -80) {
    game.farmer.draw(ctx, fx, GROUND_Y);
  }
  game.turkey.draw(ctx);
  if (game.state === 'playing') {
    drawHUD(ctx, {
      score: Math.floor(game.score),
      distanceM: game.world.distanceM,
      stage: game.world.stage.name,
      lives: game.lives,
      farmerGap: game.farmer.gap,
    });
  } else if (game.state === 'title') {
    drawTitle(ctx);
  } else {
    drawEnd(ctx, game.state, Math.floor(game.score));
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  input.endFrame();
  requestAnimationFrame(loop);
}

// Hook for automated play-testing: the real state, read-only.
window.__turkeyGame = {
  get state() { return game.state; },
  get score() { return Math.floor(game.score); },
  get distanceM() { return game.world.distanceM; },
  get lives() { return game.lives; },
  get farmerGap() { return Math.round(game.farmer.gap); },
  get stage() { return game.world.stage.name; },
  start: () => startRun(),
};

applyScene();
requestAnimationFrame(loop);
