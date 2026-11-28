// Gobble Dash art: every sprite is drawn with Canvas paths, no image files.
// Autumn farm palette: barn red, pumpkin orange, corn gold, dusk plum.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;

export function drawSky(ctx, stage, scroll) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (stage === 0) {
    sky.addColorStop(0, '#ffd98a');
    sky.addColorStop(0.55, '#ffb36b');
    sky.addColorStop(1, '#ff8c5a');
  } else if (stage === 1) {
    sky.addColorStop(0, '#c97b4a');
    sky.addColorStop(0.6, '#a85a38');
    sky.addColorStop(1, '#7c3f2a');
  } else {
    sky.addColorStop(0, '#5b3a4a');
    sky.addColorStop(0.6, '#4a2c38');
    sky.addColorStop(1, '#33202a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low sun, drifting slowly behind the hills.
  const sunX = 780 - (scroll * 0.02) % 120;
  ctx.fillStyle = stage === 2 ? '#f2c98a' : '#fff3b0';
  ctx.beginPath();
  ctx.arc(sunX, 96, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,176,0.35)';
  ctx.beginPath();
  ctx.arc(sunX, 96, 66, 0, Math.PI * 2);
  ctx.fill();

  // Far hills.
  ctx.fillStyle = stage === 2 ? '#6b4a3a' : '#c46a3a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 24) {
    const y = GROUND_Y - 86 - Math.sin((x + scroll * 0.25) * 0.012) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Near hill band.
  ctx.fillStyle = stage === 2 ? '#7a5540' : '#a84f2e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 24) {
    const y = GROUND_Y - 34 - Math.sin((x + scroll * 0.55) * 0.02 + 2) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (stage === 0) drawBarn(ctx, 120 - (scroll * 0.3) % 1100);
  if (stage === 1) drawBarn(ctx, 640 - (scroll * 0.3) % 1100);
  if (stage === 2) drawKitchenBack(ctx, scroll);

  // Ground.
  ctx.fillStyle = stage === 2 ? '#8a6a52' : '#7a4a28';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage === 2 ? '#9c7c5e' : '#8f5c33';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // Ground dashes racing past.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const off = scroll % 72;
  for (let x = -off; x < VIEW_W; x += 72) {
    ctx.fillRect(x, GROUND_Y + 34, 38, 6);
    ctx.fillRect(x + 24, GROUND_Y + 58, 26, 5);
  }
  // Fallen leaves.
  ctx.fillStyle = '#e8a13a';
  for (let i = 0; i < 10; i++) {
    const lx = ((i * 173 - scroll * 0.9) % (VIEW_W + 40) + VIEW_W + 40) % (VIEW_W + 40) - 20;
    ctx.save();
    ctx.translate(lx, GROUND_Y + 16 + (i % 4) * 14);
    ctx.rotate(i * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBarn(ctx, x) {
  if (x < -260 || x > VIEW_W + 40) return;
  ctx.fillStyle = '#9e2b25';
  ctx.fillRect(x, GROUND_Y - 150, 190, 150);
  ctx.fillStyle = '#6e1d18';
  ctx.beginPath();
  ctx.moveTo(x - 14, GROUND_Y - 150);
  ctx.lineTo(x + 95, GROUND_Y - 216);
  ctx.lineTo(x + 204, GROUND_Y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff4e0';
  ctx.fillRect(x + 66, GROUND_Y - 96, 58, 96);
  ctx.strokeStyle = '#9e2b25';
  ctx.lineWidth = 5;
  ctx.strokeRect(x + 66, GROUND_Y - 96, 58, 96);
  ctx.beginPath();
  ctx.moveTo(x + 66, GROUND_Y - 96);
  ctx.lineTo(x + 124, GROUND_Y);
  ctx.moveTo(x + 124, GROUND_Y - 96);
  ctx.lineTo(x + 66, GROUND_Y);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 78, GROUND_Y - 176, 34, 30);
}

function drawKitchenBack(ctx, scroll) {
  // Kitchen wall tiles, counters and hanging pans at the final stage.
  ctx.fillStyle = 'rgba(255,240,210,0.14)';
  const off = scroll % 64;
  for (let x = -off; x < VIEW_W; x += 64) {
    ctx.fillRect(x, 120, 2, 220);
  }
  for (let y = 120; y < 340; y += 44) ctx.fillRect(0, y, VIEW_W, 2);
  ctx.fillStyle = '#3a2a30';
  ctx.fillRect(0, GROUND_Y - 120, VIEW_W, 14);
  ctx.fillStyle = '#d8d2c8';
  for (let i = 0; i < 5; i++) {
    const px = ((i * 230 - scroll * 0.5) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    ctx.beginPath();
    ctx.arc(px, GROUND_Y - 176, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(px - 3, GROUND_Y - 196, 6, 24);
  }
}

export function drawTurkey(ctx, x, y, opts) {
  const { runPhase = 0, ducking = false, airborne = false, hurt = 0 } = opts || {};
  ctx.save();
  ctx.translate(x, y);
  if (hurt > 0 && Math.floor(hurt * 12) % 2 === 0) ctx.globalAlpha = 0.55;

  const bob = airborne ? 0 : Math.abs(Math.sin(runPhase)) * 4;
  const bodyY = ducking ? -16 : -26 - bob;

  // Tail fan.
  const fanColors = ['#8a4b2a', '#a85a30', '#c46a34', '#e07f3a', '#f09a4a'];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.42;
    ctx.fillStyle = fanColors[i];
    ctx.save();
    ctx.translate(-20, bodyY + 6);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = airborne ? 6 : Math.sin(runPhase) * 10;
  ctx.beginPath();
  ctx.moveTo(-6, bodyY + 22);
  ctx.lineTo(-6 + legSwing, bodyY + 40);
  ctx.moveTo(10, bodyY + 22);
  ctx.lineTo(10 - legSwing, bodyY + 40);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.ellipse(0, bodyY, ducking ? 34 : 30, ducking ? 16 : 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8f5a36';
  ctx.beginPath();
  ctx.ellipse(4, bodyY - 4, 22, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#5e3a22';
  ctx.save();
  ctx.translate(0, bodyY + 2);
  ctx.rotate(airborne ? -0.7 : Math.sin(runPhase * 0.5) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  const headX = ducking ? 30 : 26;
  const headY = ducking ? bodyY - 8 : bodyY - 26;
  ctx.strokeStyle = '#c47a4a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, bodyY - 8);
  ctx.lineTo(headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = '#c47a4a';
  ctx.beginPath();
  ctx.arc(headX, headY, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2b63a';
  ctx.beginPath();
  ctx.moveTo(headX + 9, headY - 2);
  ctx.lineTo(headX + 20, headY + 1);
  ctx.lineTo(headX + 9, headY + 5);
  ctx.closePath();
  ctx.fill();
  // Snood and wattle.
  ctx.fillStyle = '#d83a2e';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 8, 3.5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide with panic.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(headX + 3, headY - 3, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#221610';
  ctx.beginPath();
  ctx.arc(headX + 4.5, headY - 3, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawFarmer(ctx, x, y, runPhase) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.abs(Math.sin(runPhase)) * 5;
  const hipY = -52 - bob;

  // Legs in overalls.
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = Math.sin(runPhase) * 14;
  ctx.beginPath();
  ctx.moveTo(-4, hipY);
  ctx.lineTo(-4 + swing, -4);
  ctx.moveTo(8, hipY);
  ctx.lineTo(8 - swing, -4);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(-10 + swing, -8, 16, 7);
  ctx.fillRect(2 - swing, -8, 16, 7);

  // Overalls torso.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-14, hipY - 44, 30, 46);
  ctx.fillStyle = '#c93a2e';
  ctx.fillRect(-14, hipY - 44, 30, 12);

  // Arm reaching forward with a net.
  ctx.strokeStyle = '#e8b08a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, hipY - 38);
  ctx.lineTo(34, hipY - 28);
  ctx.stroke();
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, hipY - 28);
  ctx.lineTo(58, hipY - 20);
  ctx.stroke();
  ctx.strokeStyle = '#f5ecd8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(66, hipY - 18, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(56, hipY - 26);
  ctx.lineTo(76, hipY - 10);
  ctx.moveTo(76, hipY - 26);
  ctx.lineTo(56, hipY - 10);
  ctx.stroke();

  // Head, hat, beard.
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath();
  ctx.arc(2, hipY - 58, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.fillRect(-16, hipY - 72, 36, 6);
  ctx.fillRect(-9, hipY - 84, 22, 13);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.ellipse(6, hipY - 46, 10, 9, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#221610';
  ctx.beginPath();
  ctx.arc(8, hipY - 60, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawOven(ctx, x, y) {
  // A roaring oven on the ground: jump it or lose a feather.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(-30, -64, 60, 64);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(-30, -64, 60, 10);
  ctx.fillStyle = '#ff7a2e';
  ctx.fillRect(-20, -44, 40, 30);
  ctx.fillStyle = '#ffb36b';
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.quadraticCurveTo(-7, -34, 0, -14);
  ctx.quadraticCurveTo(7, -36, 14, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8c8d0';
  ctx.fillRect(-22, -58, 44, 5);
  ctx.fillStyle = '#22222a';
  ctx.fillRect(-26, -6, 10, 6);
  ctx.fillRect(16, -6, 10, 6);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, -68);
  ctx.restore();
}

export function drawKnife(ctx, x, y, t) {
  // A spinning carving knife at head height: duck under it.
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 4);
  ctx.rotate(Math.sin(t * 5) * 0.5 - 0.4);
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(0, -10, 30, -2);
  ctx.quadraticCurveTo(0, 6, -34, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(28, -4, 22, 9);
  ctx.restore();
  // Warning glint.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x - 12, y - 8 + Math.sin(t * 3) * 4, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCorn(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.4 + x * 0.05) * 4);
  ctx.rotate(0.5);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  for (let r = -2; r <= 2; r++) {
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.arc(c * 5, r * 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#6aa84f';
  ctx.beginPath();
  ctx.ellipse(-8, 12, 6, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, 12, 6, 11, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFence(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(-26, -42, 8, 42);
  ctx.fillRect(-4, -46, 8, 46);
  ctx.fillRect(18, -42, 8, 42);
  ctx.fillStyle = '#a87444';
  ctx.fillRect(-30, -34, 60, 7);
  ctx.fillRect(-30, -16, 60, 7);
  ctx.restore();
}

export function drawHay(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8c05a';
  ctx.beginPath();
  ctx.arc(0, -18, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c99a34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -18, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -18, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e83a4a' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -2, -8, -12, 0, -5);
  ctx.bezierCurveTo(8, -12, 12, -2, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawButton(ctx, x, y, w, h, label, hot) {
  ctx.save();
  ctx.fillStyle = hot ? '#ff8c42' : '#e86a2e';
  ctx.strokeStyle = '#fff4e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

export function drawPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(42,26,18,0.82)';
  ctx.strokeStyle = '#f2b63a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
