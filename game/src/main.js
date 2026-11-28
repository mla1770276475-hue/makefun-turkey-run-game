// Gobble Dash entry point: game loop, screens and HUD.
// Title screen, a run with score/distance/hearts HUD, and an end screen
// with restart. Hash modes: #demo auto-plays, #demo-end shows the end card.

import {
  VIEW_W,
  VIEW_H,
  GROUND_Y,
  drawSky,
  drawTurkey,
  drawFarmer,
  drawOven,
  drawKnife,
  drawCorn,
  drawFence,
  drawHay,
  drawHeart,
  drawButton,
  drawPanel,
} from './art.js';
import { installInput, consumeStart, consumeRestart, keys } from './input.js';
import { createWorld, resetRun, stepWorld, seedDemoScene, ESCAPE_DISTANCE, STAGE_NAMES } from './world.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const world = createWorld();
const hash = window.location.hash || '';
const demoMode = hash.includes('demo-end') ? 'end' : hash.includes('demo') ? 'play' : null;

let lastTs = 0;
let hoverButton = null;
let lastPhase = '';

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  sfx.resumeAudio();
  sfx.playClick();
  resetRun(world);
  announce('Run started. Jump the ovens, duck the knives, grab corn.');
}

function buttonAt(x, y) {
  if (world.phase === 'title') {
    if (x >= 340 && x <= 620 && y >= 356 && y <= 416) return 'start';
  }
  if (world.phase === 'end') {
    if (x >= 340 && x <= 620 && y >= 392 && y <= 452) return 'restart';
  }
  return null;
}

installInput(canvas, (x, y) => {
  const hit = buttonAt(x, y);
  if (hit === 'start' || hit === 'restart') startRun();
  else if (world.phase === 'play') {
    // A click during play is a jump, handy with a mouse only.
    world.turkey.ducking = false;
    if (world.turkey.grounded) {
      world.turkey.vy = -820;
      world.turkey.grounded = false;
      sfx.playJump();
    }
  }
});
canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  hoverButton = buttonAt(x, y);
});

function drawItems() {
  for (const item of world.items) {
    if (item.kind === 'oven') drawOven(ctx, item.x, item.y);
    else if (item.kind === 'knife') drawKnife(ctx, item.x, item.y, world.time);
    else if (item.kind === 'corn') drawCorn(ctx, item.x, item.y, world.time);
    else if (item.kind === 'fence') drawFence(ctx, item.x, item.y);
    else if (item.kind === 'hay') drawHay(ctx, item.x, item.y);
  }
}

function drawScene() {
  drawSky(ctx, world.stage, world.scroll);
  drawItems();
  const t = world.turkey;
  drawFarmer(ctx, t.x - world.farmerGap - 30, GROUND_Y, world.farmerPhase);
  drawTurkey(ctx, t.x, t.y, {
    runPhase: t.runPhase,
    ducking: t.ducking && t.grounded,
    airborne: !t.grounded,
    hurt: t.hurt,
  });
}

function drawHud() {
  ctx.save();
  ctx.fillStyle = 'rgba(42,26,18,0.72)';
  ctx.beginPath();
  ctx.roundRect(14, 12, 932, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff4e0';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 30, 34);
  ctx.fillText(`Distance ${Math.floor(world.distance)}m / ${ESCAPE_DISTANCE}m`, 30, 58);
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(STAGE_NAMES[world.stage], VIEW_W / 2, 34);
  // Escape progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(VIEW_W / 2 - 130, 50, 260, 10);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(VIEW_W / 2 - 130, 50, 260 * Math.min(1, world.distance / ESCAPE_DISTANCE), 10);
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Corn ${world.corn}`, VIEW_W - 150, 34);
  for (let i = 0; i < 3; i++) drawHeart(ctx, VIEW_W - 116 + i * 32, 56, i < world.hearts);
  ctx.restore();

  if (world.messageT > 0 && world.message) {
    ctx.save();
    ctx.fillStyle = 'rgba(42,26,18,0.78)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - 260, 86, 520, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(world.message, VIEW_W / 2, 107);
    ctx.restore();
  }

  // Farmer danger meter.
  ctx.save();
  ctx.fillStyle = 'rgba(42,26,18,0.65)';
  ctx.beginPath();
  ctx.roundRect(14, VIEW_H - 44, 250, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff4e0';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Farmer', 24, VIEW_H - 28);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(86, VIEW_H - 34, 160, 12);
  const danger = 1 - Math.min(1, world.farmerGap / 260);
  ctx.fillStyle = danger > 0.75 ? '#e83a2e' : danger > 0.5 ? '#ff8c42' : '#7ec850';
  ctx.fillRect(86, VIEW_H - 34, 160 * danger, 12);
  ctx.restore();
}

function drawTitle() {
  drawSky(ctx, 0, world.scroll);
  drawPanel(ctx, 150, 30, 660, 290);
  // Hero tableau under the panel: farmer chasing, turkey dashing, corn ahead.
  drawFarmer(ctx, 130, GROUND_Y, world.time * 9);
  drawTurkey(ctx, 255, GROUND_Y, { runPhase: world.time * 11, ducking: false, airborne: false, hurt: 0 });
  drawCorn(ctx, 660, GROUND_Y - 30, world.time);
  drawCorn(ctx, 720, GROUND_Y - 96, world.time);
  drawOven(ctx, 845, GROUND_Y);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 108);
  ctx.fillStyle = '#fff4e0';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('The Great Turkey Escape', VIEW_W / 2, 144);
  ctx.font = '19px sans-serif';
  ctx.fillText('Thanksgiving is coming and you are on the menu!', VIEW_W / 2, 182);
  ctx.fillText('Outrun the farmer, jump the ovens, duck the knives.', VIEW_W / 2, 210);
  ctx.fillText('Grab corn to pull ahead. Reach 1500m to be free!', VIEW_W / 2, 238);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('SPACE / W / ↑ jump    S / ↓ duck    A D / ← → move', VIEW_W / 2, 278);
  ctx.fillText('Click also jumps. M mutes sound.', VIEW_W / 2, 304);
  ctx.restore();

  drawButton(ctx, 340, 356, 280, 60, 'START RUN', hoverButton === 'start');
  ctx.save();
  ctx.fillStyle = 'rgba(255,244,224,0.9)';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press ENTER or click START RUN', VIEW_W / 2, 438);
  ctx.restore();
}

function drawEnd() {
  drawScene();
  const s = world.endStats || { won: false, reason: '', distance: 0, score: 0, corn: 0, best: 0 };
  ctx.save();
  ctx.fillStyle = 'rgba(30,16,12,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  drawPanel(ctx, 190, 90, 580, 380);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = s.won ? '#a8e86a' : '#ff9a7a';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(s.won ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 162);
  ctx.fillStyle = '#fff4e0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(s.reason, VIEW_W / 2, 202);
  ctx.font = '21px sans-serif';
  ctx.fillText(`Distance: ${s.distance}m`, VIEW_W / 2, 250);
  ctx.fillText(`Score: ${s.score}`, VIEW_W / 2, 284);
  ctx.fillText(`Corn grabbed: ${s.corn}`, VIEW_W / 2, 318);
  ctx.fillText(`Best distance: ${s.best}m`, VIEW_W / 2, 352);
  ctx.restore();
  drawButton(ctx, 340, 392, 280, 60, 'RUN AGAIN', hoverButton === 'restart');
  ctx.save();
  ctx.fillStyle = 'rgba(255,244,224,0.9)';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press R or click RUN AGAIN', VIEW_W / 2, 474);
  ctx.restore();
}

function frame(ts) {
  const dt = Math.min(0.033, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;

  if (world.phase === 'title') {
    world.scroll += 90 * dt;
    world.time += dt;
    if (consumeStart() || keys.anyPressed && false) startRun();
    drawTitle();
  } else if (world.phase === 'play') {
    stepWorld(world, dt);
    drawScene();
    drawHud();
  } else {
    world.time += dt;
    drawEnd();
    if (consumeRestart() || consumeStart()) startRun();
  }

  if (world.phase !== lastPhase) {
    lastPhase = world.phase;
    if (world.phase === 'title') announce('Gobble Dash title screen. Press Enter to start.');
    if (world.phase === 'end') announce(world.won ? 'You escaped! Press R to run again.' : 'Caught! Press R to run again.');
  }
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') sfx.setMuted(!sfx.isMuted());
  if (e.code === 'Enter' && world.phase === 'title') startRun();
  if (e.code === 'KeyR' && world.phase === 'end') startRun();
});

if (demoMode === 'play') seedDemoScene(world, 'play');
else if (demoMode === 'end') seedDemoScene(world, 'end');

requestAnimationFrame(frame);
