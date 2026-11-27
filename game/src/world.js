// Turkey Run — the world: hazards, corn, stages and collisions.
// One clear job: what the turkey runs through and what hits it.

import {
  VIEW_W,
  GROUND_Y,
  WIN_DISTANCE_M,
  STAGES,
  stageFor,
  mulberry32,
} from './config.js';

const FORGIVE = 6; // shrink every collision box a little: near misses feel fair

function overlap(a, b) {
  return (
    a.x + FORGIVE < b.x + b.w - FORGIVE &&
    b.x + FORGIVE < a.x + a.w - FORGIVE &&
    a.y + FORGIVE < b.y + b.h - FORGIVE &&
    b.y + FORGIVE < a.y + a.h - FORGIVE
  );
}

export class World {
  constructor(seed) {
    this.rng = mulberry32(seed || 20261127);
    this.worldX = 0; // total pixels scrolled
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnAt = 500;
    this.stage = STAGES[0];
    this.flame = 0;
  }

  get distanceM() {
    return Math.floor(this.worldX / 10);
  }

  get won() {
    return this.distanceM >= WIN_DISTANCE_M;
  }

  reset(seed) {
    this.rng = mulberry32(seed || 20261127);
    this.worldX = 0;
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnAt = 500;
    this.stage = STAGES[0];
  }

  spawnObstacle() {
    const d = this.distanceM;
    const stage = stageFor(d);
    const list = stage.hazards;
    const type = list[Math.floor(this.rng() * list.length)];
    const x = VIEW_W + 60;
    const o = { type, x, consumed: false, t: 0 };
    if (type === 'hay') Object.assign(o, { y: GROUND_Y - 58, w: 74, h: 58, damage: false });
    else if (type === 'fence') Object.assign(o, { y: GROUND_Y - 92, w: 36, h: 92, damage: false });
    else if (type === 'log') Object.assign(o, { y: GROUND_Y - 46, w: 90, h: 46, damage: false });
    else if (type === 'branch') Object.assign(o, { y: GROUND_Y - 70, w: 96, h: 30, damage: false });
    else if (type === 'oven') Object.assign(o, { y: GROUND_Y - 110, w: 120, h: 110, damage: true });
    else if (type === 'knifeFall') Object.assign(o, { y: -50, w: 20, h: 64, vy: 0, phase: 'falling', damage: true });
    else if (type === 'knifeThrow') Object.assign(o, { y: GROUND_Y - 58, w: 46, h: 12, damage: true });
    this.obstacles.push(o);
    // Sometimes a row of corn rides with the hazard.
    if (this.rng() < stage.cornChance) {
      const high = this.rng() < 0.5;
      for (let i = 0; i < 3; i++) {
        this.corns.push({
          x: x + 140 + i * 44,
          y: high ? GROUND_Y - 150 : GROUND_Y - 42,
          taken: false,
          bob: this.rng() * 6,
        });
      }
    }
    const gap = 300 + this.rng() * 260 - Math.min(90, d * 0.08);
    this.nextSpawnAt = this.worldX + gap;
  }

  update(dt, speed, turkey, sound) {
    this.flame += dt;
    this.worldX += speed * dt;
    this.stage = stageFor(this.distanceM);

    if (this.worldX >= this.nextSpawnAt) this.spawnObstacle();

    const events = { damage: false, stumble: false, corn: 0 };
    const tbox = turkey.box();

    for (const o of this.obstacles) {
      o.t += dt;
      if (o.type === 'knifeFall') {
        if (o.phase === 'falling') {
          o.vy += 1800 * dt;
          o.y += o.vy * dt;
          o.x -= speed * dt * 0.25; // drifts a little with the world
          if (o.y >= GROUND_Y - 64) {
            o.y = GROUND_Y - 64;
            o.phase = 'stuck';
            o.w = 20;
            o.h = 64;
            o.damage = false;
          }
        } else {
          o.x -= speed * dt;
        }
      } else if (o.type === 'knifeThrow') {
        o.x -= (speed + 280) * dt;
      } else {
        o.x -= speed * dt;
      }
      if (o.consumed || o.x < -160) continue;

      // A falling knife only hurts if it lands on the turkey.
      if (o.type === 'knifeFall' && o.phase === 'falling') {
        const landing = { x: o.x - 14, y: GROUND_Y - 70, w: 48, h: 70 };
        if (o.y > GROUND_Y - 130 && overlap(tbox, landing)) {
          o.consumed = true;
          events.damage = true;
        }
        continue;
      }

      const obox = { x: o.x, y: o.y, w: o.w, h: o.h };
      if (overlap(tbox, obox)) {
        o.consumed = true;
        if (o.damage) events.damage = true;
        else events.stumble = true;
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -180 && o.t < 14);

    for (const c of this.corns) {
      c.x -= speed * dt;
      if (c.taken || c.x < -40) continue;
      const cbox = { x: c.x - 14, y: c.y - 14, w: 28, h: 28 };
      if (overlap(tbox, cbox)) {
        c.taken = true;
        events.corn++;
      }
    }
    this.corns = this.corns.filter((c) => !c.taken && c.x > -60);

    return events;
  }

  draw(ctx, turkeyX) {
    // --- sky ---
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_W * 0.55);
    g.addColorStop(0, this.stage.skyTop);
    g.addColorStop(1, this.stage.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);
    // Sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1080, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(1080, 110, 58, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;

    // --- parallax hills ---
    const hills = this.worldX * 0.15;
    ctx.fillStyle = '#c98a4e';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 80) {
      const hx = x - (hills % 160);
      ctx.lineTo(hx, GROUND_Y - 90 - Math.sin((x + hills) * 0.006) * 50);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // --- trees / barn silhouettes ---
    const trees = this.worldX * 0.4;
    ctx.fillStyle = '#7d5a34';
    for (let i = 0; i < 8; i++) {
      const tx = ((i * 340 - trees) % 1400 + 1400) % 1400 - 60;
      ctx.fillRect(tx, GROUND_Y - 120, 14, 120);
      ctx.fillStyle = this.stage.name === 'Forest' ? '#3f6b2f' : '#5f8a3a';
      ctx.beginPath();
      ctx.arc(tx + 7, GROUND_Y - 140, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7d5a34';
    }
    // The barn, always a little ahead of the farmyard.
    if (this.distanceM < 300) {
      const bx = 900 - this.worldX * 0.4;
      if (bx > -200 && bx < VIEW_W + 100) {
        ctx.fillStyle = '#a83c2e';
        ctx.fillRect(bx, GROUND_Y - 150, 150, 150);
        ctx.fillStyle = '#7d2a20';
        ctx.beginPath();
        ctx.moveTo(bx - 12, GROUND_Y - 150);
        ctx.lineTo(bx + 75, GROUND_Y - 205);
        ctx.lineTo(bx + 162, GROUND_Y - 150);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e8d8b0';
        ctx.fillRect(bx + 55, GROUND_Y - 90, 40, 90);
      }
    }

    // --- ground ---
    ctx.fillStyle = this.stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_W * 0.1 + 120);
    ctx.fillStyle = this.stage.grass;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    // Fence posts scrolling past.
    const fenceOff = this.worldX * 0.9;
    ctx.fillStyle = '#8a6b3d';
    for (let x = -((fenceOff % 120) + 120) % 120; x < VIEW_W; x += 120) {
      ctx.fillRect(x, GROUND_Y - 34, 8, 34);
    }
    ctx.fillRect(0, GROUND_Y - 30, VIEW_W, 5);

    // --- corn ---
    for (const c of this.corns) {
      const bobY = Math.sin(this.flame * 4 + c.bob) * 4;
      ctx.fillStyle = '#f7c531';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + bobY, 11, 15, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7fae4c';
      ctx.fillRect(c.x - 2, c.y + bobY + 12, 4, 8);
    }

    // --- obstacles ---
    for (const o of this.obstacles) {
      if (o.type === 'hay') {
        ctx.fillStyle = '#d9a83e';
        ctx.beginPath();
        ctx.arc(o.x + 37, o.y + 58, 36, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(o.x, o.y + 20, 74, 38);
        ctx.strokeStyle = '#b98a2e';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(o.x + 12 + i * 18, o.y + 24);
          ctx.lineTo(o.x + 12 + i * 18, o.y + 52);
          ctx.stroke();
        }
      } else if (o.type === 'fence') {
        ctx.fillStyle = '#8a6b3d';
        ctx.fillRect(o.x, o.y, 8, 92);
        ctx.fillRect(o.x + 28, o.y, 8, 92);
        ctx.fillRect(o.x, o.y + 18, 36, 7);
        ctx.fillRect(o.x, o.y + 52, 36, 7);
      } else if (o.type === 'log') {
        ctx.fillStyle = '#6b4a2f';
        ctx.beginPath();
        ctx.ellipse(o.x + 45, o.y + 23, 45, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8a6b3d';
        ctx.beginPath();
        ctx.ellipse(o.x + 45, o.y + 23, 30, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (o.type === 'branch') {
        ctx.strokeStyle = '#5a3a22';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(o.x - 6, o.y + 15);
        ctx.lineTo(o.x + 102, o.y + 15);
        ctx.stroke();
        ctx.fillStyle = '#c96a2e';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(o.x + 14 + i * 24, o.y + 6, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (o.type === 'oven') {
        // Oven body.
        ctx.fillStyle = '#4a4a52';
        ctx.fillRect(o.x, o.y, 120, 110);
        ctx.fillStyle = '#2e2e34';
        ctx.fillRect(o.x + 10, o.y + 14, 100, 56);
        // Fire glow inside.
        const flick = Math.sin(this.flame * 9 + o.x) * 6;
        ctx.fillStyle = '#ff8a2a';
        ctx.beginPath();
        ctx.ellipse(o.x + 60, o.y + 42, 30 + flick, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd23e';
        ctx.beginPath();
        ctx.ellipse(o.x + 60, o.y + 46, 18 + flick * 0.5, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        // Flames licking out of the top.
        ctx.fillStyle = '#ff6a1a';
        for (let i = 0; i < 3; i++) {
          const fx = o.x + 28 + i * 32;
          const fh = 18 + Math.sin(this.flame * 11 + i * 2) * 7;
          ctx.beginPath();
          ctx.moveTo(fx - 10, o.y);
          ctx.quadraticCurveTo(fx, o.y - fh, fx + 10, o.y);
          ctx.closePath();
          ctx.fill();
        }
        // Knobs.
        ctx.fillStyle = '#d8d8d8';
        ctx.fillRect(o.x + 18, o.y + 82, 12, 12);
        ctx.fillRect(o.x + 54, o.y + 82, 12, 12);
        ctx.fillRect(o.x + 90, o.y + 82, 12, 12);
      } else if (o.type === 'knifeFall') {
        if (o.phase === 'falling') {
          // Warning shadow on the ground.
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.beginPath();
          ctx.ellipse(o.x + 10, GROUND_Y + 8, 22, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(o.x + 10, o.y + 32);
          ctx.rotate(0.5);
          this.drawKnife(ctx);
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(o.x + 10, o.y + 32);
          ctx.rotate(0.12);
          this.drawKnife(ctx);
          ctx.restore();
        }
      } else if (o.type === 'knifeThrow') {
        ctx.save();
        ctx.translate(o.x + 23, o.y + 6);
        ctx.rotate(0.05);
        this.drawKnife(ctx);
        ctx.restore();
        // Motion streaks.
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(o.x + 52, o.y + 6);
        ctx.lineTo(o.x + 86, o.y + 6);
        ctx.stroke();
      }
    }
  }

  drawKnife(ctx) {
    // Blade.
    ctx.fillStyle = '#e8ecf0';
    ctx.beginPath();
    ctx.moveTo(-22, -5);
    ctx.lineTo(14, -5);
    ctx.lineTo(24, 0);
    ctx.lineTo(14, 5);
    ctx.lineTo(-22, 5);
    ctx.closePath();
    ctx.fill();
    // Handle.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-34, -5, 14, 10);
  }
}
