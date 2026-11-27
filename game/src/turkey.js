// Turkey Run — the turkey: physics, animation and drawing.
// One clear job: how the hero moves and what it looks like.

import { GROUND_Y, GRAVITY, JUMP_V, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.grounded = true;
    this.ducking = false;
    this.invincible = 0;
    this.anim = 0;
    this.stumble = 0;
  }

  // Standing box (used for collisions). Ducking makes it shorter.
  box() {
    if (this.ducking && this.grounded) {
      return { x: this.x - 26, y: this.y - 34, w: 58, h: 34 };
    }
    return { x: this.x - 26, y: this.y - 62, w: 56, h: 62 };
  }

  update(dt, input, speed) {
    this.anim += dt * (this.grounded ? speed / 26 : 4);
    if (this.invincible > 0) this.invincible -= dt;
    if (this.stumble > 0) this.stumble -= dt;

    this.ducking = input.duckHeld() && this.grounded;

    if (input.jumpPressed() && this.grounded && !this.ducking) {
      this.vy = JUMP_V;
      this.grounded = false;
      return 'jump';
    }
    if (!this.grounded) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.grounded = true;
      }
    }
    return null;
  }

  draw(ctx) {
    const t = this.anim;
    const blink = this.invincible > 0 && Math.floor(t * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    // Stumble wobble.
    const wobble = this.stumble > 0 ? Math.sin(t * 30) * 4 : 0;
    ctx.translate(this.x + wobble, this.y);

    const legSwing = this.grounded ? Math.sin(t * 2.4) * 10 : 0;
    const bodyY = this.ducking ? -22 : -34;
    const bodySquash = this.ducking ? 0.72 : 1;

    // Legs.
    ctx.strokeStyle = '#e08a2e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, bodyY + 16);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, bodyY + 16);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Tail feathers.
    ctx.fillStyle = '#8a5a2e';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-14, bodyY - 8);
      ctx.rotate(i * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, -22, 9, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3e';
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.translate(-14, bodyY - 8);
      ctx.rotate(i * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, -20, 5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body.
    ctx.fillStyle = '#a06830';
    ctx.beginPath();
    ctx.ellipse(0, bodyY, 30, 24 * bodySquash, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#7d4f24';
    const wingFlap = this.grounded ? Math.sin(t * 2.4) * 3 : -8;
    ctx.beginPath();
    ctx.ellipse(-4, bodyY + wingFlap, 16, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Head and neck.
    const headX = 26;
    const headY = bodyY - 26 * bodySquash;
    ctx.fillStyle = '#a06830';
    ctx.fillRect(headX - 6, headY + 8, 12, 18);
    ctx.fillStyle = '#c98a3e';
    ctx.beginPath();
    ctx.arc(headX, headY, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 20, headY + 2);
    ctx.lineTo(headX + 8, headY + 6);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(headX + 6, headY + 10, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(headX + 3, headY - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
