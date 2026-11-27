// Turkey Run — the farmer: chase pressure and drawing.
// One clear job: the pursuer who ends the run when he catches up.

export class Farmer {
  constructor() {
    this.gap = 280; // pixels behind the turkey
    this.anim = 0;
    this.angry = 0;
  }

  update(dt, speed, cleanRun) {
    this.anim += dt * (speed / 24);
    if (cleanRun) this.gap += 9 * dt; // a clean run slowly opens the gap
    if (this.gap > 300) this.gap = 300;
    if (this.angry > 0) this.angry -= dt;
  }

  closeIn(amount) {
    this.gap -= amount;
    this.angry = 1.2;
    if (this.gap < 0) this.gap = 0;
  }

  get caught() {
    return this.gap <= 0;
  }

  // Screen x of the farmer, given the turkey's screen x.
  screenX(turkeyX) {
    return turkeyX - this.gap - 46;
  }

  draw(ctx, x, groundY) {
    const t = this.anim;
    const legSwing = Math.sin(t * 2.6) * 12;
    const armSwing = Math.sin(t * 2.6) * 8;
    ctx.save();
    ctx.translate(x, groundY);

    // Legs (blue overalls).
    ctx.strokeStyle = '#2f4d8a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -52);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -52);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();

    // Body: red shirt + overalls.
    ctx.fillStyle = '#c23b2e';
    ctx.beginPath();
    ctx.ellipse(0, -72, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f4d8a';
    ctx.fillRect(-14, -62, 28, 16);

    // Arms pumping, one holding a carving fork.
    ctx.strokeStyle = '#c23b2e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, -84);
    ctx.lineTo(22 + armSwing, -62);
    ctx.moveTo(-10, -84);
    ctx.lineTo(-22 - armSwing, -62);
    ctx.stroke();
    // Carving fork.
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22 + armSwing, -62);
    ctx.lineTo(34 + armSwing, -88);
    ctx.moveTo(30 + armSwing, -88);
    ctx.lineTo(34 + armSwing, -78);
    ctx.moveTo(38 + armSwing, -88);
    ctx.lineTo(34 + armSwing, -78);
    ctx.stroke();

    // Head.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(0, -104, 13, 0, Math.PI * 2);
    ctx.fill();
    // Angry brows.
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, -110);
    ctx.lineTo(-2, -107);
    ctx.moveTo(8, -110);
    ctx.lineTo(2, -107);
    ctx.stroke();
    // Eyes.
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(-5, -105, 1.8, 0, Math.PI * 2);
    ctx.arc(5, -105, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(0, -97, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath();
    ctx.ellipse(0, -112, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -116, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
