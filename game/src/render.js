// Turkey Run — screens and HUD: title, end screens, score bar.
// One clear job: everything drawn on top of the world.

import { VIEW_W, VIEW_H, MAX_LIVES } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30, 20, 10, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#f7c873';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawHUD(ctx, s) {
  // Top bar.
  panel(ctx, 16, 14, 560, 64);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score ${s.score}`, 34, 36);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`${s.distanceM} m`, 34, 62);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#f7c873';
  ctx.fillText(s.stage, 300, 36);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('M: mute', 300, 62);

  // Lives as hearts, top right.
  for (let i = 0; i < MAX_LIVES; i++) {
    const hx = VIEW_W - 46 - i * 44;
    const hy = 46;
    ctx.fillStyle = i < s.lives ? '#e8452e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 14, hy - 6, hx - 6, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 6, hy - 16, hx + 14, hy - 6, hx, hy + 8);
    ctx.fill();
  }

  // Farmer gap bar: how close the farmer is.
  const gapFrac = Math.max(0, Math.min(1, s.farmerGap / 300));
  panel(ctx, VIEW_W - 330, 84, 314, 34);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FARMER', VIEW_W - 318, 101);
  ctx.fillStyle = gapFrac > 0.5 ? '#7fae4c' : gapFrac > 0.25 ? '#f7c531' : '#e8452e';
  ctx.fillRect(VIEW_W - 246, 92, 140 * gapFrac, 18);
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(VIEW_W - 246, 92, 140, 18);
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(60, 30, 8, 0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 190);
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('Escape the Thanksgiving Table', VIEW_W / 2, 245);

  // A big friendly turkey on the title screen.
  drawBigTurkey(ctx, VIEW_W / 2, 400);

  ctx.fillStyle = '#fff3d6';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('The farmer is coming. Run 1000 m to the forest —', VIEW_W / 2, 545);
  ctx.fillText('jump the fences, ovens and knives, duck the branches, eat the corn.', VIEW_W / 2, 578);

  panel(ctx, VIEW_W / 2 - 250, 606, 500, 56);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const pulse = 0.75 + Math.sin(Date.now() / 350) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press SPACE or click to start', VIEW_W / 2, 635);
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('SPACE / ↑ / click: jump    ↓ / S: duck    ← / →: slow down / speed up    M: mute', VIEW_W / 2, 690);
}

function drawBigTurkey(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(2.4, 2.4);
  // Tail.
  ctx.fillStyle = '#8a5a2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#a06830';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#c98a3e';
  ctx.beginPath();
  ctx.arc(26, -26, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(34, -28);
  ctx.lineTo(46, -24);
  ctx.lineTo(34, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(32, -16, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(29, -29, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnd(ctx, result, score) {
  const won = result === 'escaped';
  ctx.fillStyle = won ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 20, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#b8f79a' : '#ffb3a3';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 250);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(
    won
      ? 'You reached the forest. No Thanksgiving dinner tonight!'
      : 'The farmer got you. The oven was already warm…',
    VIEW_W / 2,
    310,
  );
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`Score ${score}`, VIEW_W / 2, 380);

  panel(ctx, VIEW_W / 2 - 230, 430, 460, 56);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const pulse = 0.75 + Math.sin(Date.now() / 350) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press R or click to run again', VIEW_W / 2, 459);
  ctx.globalAlpha = 1;
}
