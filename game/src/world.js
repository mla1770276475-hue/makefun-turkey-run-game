// Gobble Dash world: run state, spawning, physics, collisions and stages.
// The turkey auto-runs; the player jumps, ducks and nudges left/right while
// the farmer closes in. Corn buys breathing room, ovens and knives cost it.

import { GROUND_Y, VIEW_W } from './art.js';
import { keys, consumeJump } from './input.js';
import * as sfx from './audio.js';

export const ESCAPE_DISTANCE = 1500;
export const STAGE_NAMES = ['Farmyard', 'The Barn', 'The Kitchen'];

const GRAVITY = 2100;
const JUMP_VELOCITY = -820;

export function createWorld() {
  return {
    phase: 'title', // title | play | end
    won: false,
    time: 0,
    scroll: 0,
    distance: 0,
    score: 0,
    corn: 0,
    hearts: 3,
    best: 0,
    turkey: {
      x: 240,
      y: GROUND_Y,
      vy: 0,
      grounded: true,
      ducking: false,
      runPhase: 0,
      hurt: 0,
      invuln: 0,
    },
    farmerGap: 190, // pixels behind the turkey; zero means caught
    farmerPhase: 0,
    items: [], // {kind: oven|knife|corn|fence|hay, x, y, taken}
    spawnIn: 1.2,
    cornIn: 0.8,
    speed: 300,
    stage: 0,
    stageFlash: 0,
    message: '',
    messageT: 0,
    endStats: null,
    demo: false,
    demoJumpAt: 0,
  };
}

export function resetRun(w) {
  w.phase = 'play';
  w.won = false;
  w.time = 0;
  w.scroll = 0;
  w.distance = 0;
  w.score = 0;
  w.corn = 0;
  w.hearts = 3;
  w.turkey.x = 240;
  w.turkey.y = GROUND_Y;
  w.turkey.vy = 0;
  w.turkey.grounded = true;
  w.turkey.ducking = false;
  w.turkey.hurt = 0;
  w.turkey.invuln = 0;
  w.farmerGap = 190;
  w.items.length = 0;
  w.spawnIn = 1.4;
  w.cornIn = 0.7;
  w.speed = 300;
  w.stage = 0;
  w.stageFlash = 2;
  w.message = 'Run! The farmer is coming!';
  w.messageT = 2.2;
  w.endStats = null;
}

function stageFor(distance) {
  if (distance < 500) return 0;
  if (distance < 1000) return 1;
  return 2;
}

function spawnObstacle(w) {
  const roll = Math.random();
  let kind = 'fence';
  if (roll < 0.38) kind = 'oven';
  else if (roll < 0.62) kind = 'knife';
  else if (roll < 0.84) kind = 'fence';
  else kind = 'hay';
  const y = kind === 'knife' ? GROUND_Y - 58 : GROUND_Y;
  w.items.push({ kind, x: VIEW_W + 60, y, taken: false });
}

function spawnCorn(w) {
  const high = Math.random() < 0.45;
  w.items.push({
    kind: 'corn',
    x: VIEW_W + 40,
    y: high ? GROUND_Y - 96 : GROUND_Y - 30,
    taken: false,
  });
}

function turkeyBox(w) {
  const t = w.turkey;
  const h = t.ducking && t.grounded ? 30 : 52;
  return { x: t.x - 22, y: t.y - h, w: 48, h };
}

function itemBox(item) {
  if (item.kind === 'oven') return { x: item.x - 28, y: item.y - 62, w: 56, h: 62 };
  if (item.kind === 'knife') return { x: item.x - 30, y: item.y - 10, w: 56, h: 18 };
  if (item.kind === 'fence') return { x: item.x - 28, y: item.y - 44, w: 56, h: 44 };
  if (item.kind === 'hay') return { x: item.x - 20, y: item.y - 38, w: 40, h: 38 };
  return { x: item.x - 12, y: item.y - 16, w: 24, h: 32 };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hurtTurkey(w, why) {
  const t = w.turkey;
  if (t.invuln > 0) return;
  t.invuln = 1.1;
  t.hurt = 0.6;
  w.hearts -= 1;
  w.farmerGap = Math.max(24, w.farmerGap - 55);
  w.message = why;
  w.messageT = 1.6;
  sfx.playHit();
  sfx.playGobble();
  if (w.hearts <= 0) endRun(w, false, 'The turkey ran out of feathers!');
}

export function endRun(w, won, reason) {
  w.phase = 'end';
  w.won = won;
  w.best = Math.max(w.best, Math.floor(w.distance));
  w.endStats = {
    won,
    reason,
    distance: Math.floor(w.distance),
    score: Math.floor(w.score),
    corn: w.corn,
    best: w.best,
  };
  if (won) sfx.playWin();
  else sfx.playLose();
}

function demoControl(w) {
  // Screenshot autopilot: jump ground dangers, duck under knives, chase corn.
  const t = w.turkey;
  let nearest = null;
  let nearestCorn = null;
  for (const item of w.items) {
    const dx = item.x - t.x;
    if (item.kind === 'corn') {
      if (dx > -10 && dx < 260 && (!nearestCorn || dx < nearestCorn.dx)) nearestCorn = { item, dx };
    } else if (dx > -10 && dx < 300 && (!nearest || dx < nearest.dx)) {
      nearest = { item, dx };
    }
  }
  keys.duck = Boolean(nearest && nearest.item.kind === 'knife' && nearest.dx < 150);
  const wantsJump =
    (nearest && nearest.item.kind !== 'knife' && nearest.dx < 120 && nearest.dx > 30) ||
    (nearestCorn && nearestCorn.item.y < GROUND_Y - 60 && nearestCorn.dx < 110 && nearestCorn.dx > 30);
  if (wantsJump && t.grounded) return true;
  return false;
}

export function stepWorld(w, dt) {
  w.time += dt;
  if (w.phase !== 'play') return;

  const t = w.turkey;
  w.speed = 300 + w.distance * 0.22;
  w.scroll += w.speed * dt;
  w.distance += (w.speed * dt) / 14;
  w.score += w.speed * dt * 0.06;

  const newStage = stageFor(w.distance);
  if (newStage !== w.stage) {
    w.stage = newStage;
    w.stageFlash = 2.4;
    w.message = newStage === 1 ? 'Into the barn!' : 'The kitchen! Almost free!';
    w.messageT = 2.2;
    sfx.playGobble();
  }
  if (w.stageFlash > 0) w.stageFlash -= dt;
  if (w.messageT > 0) w.messageT -= dt;

  // Farmer pressure: slowly gains, corn pushes him back.
  w.farmerGap -= dt * (4 + w.distance * 0.004);
  w.farmerGap = Math.min(260, w.farmerGap);
  w.farmerPhase += dt * 11;
  if (w.farmerGap <= 6) {
    endRun(w, false, 'Caught by the farmer and his net!');
    return;
  }

  // Horizontal nudge.
  if (keys.left) t.x = Math.max(120, t.x - 260 * dt);
  if (keys.right) t.x = Math.min(560, t.x + 260 * dt);

  // Jump and duck.
  let wantJump = consumeJump();
  if (w.demo) wantJump = demoControl(w) || wantJump;
  t.ducking = keys.duck;
  if (wantJump && t.grounded) {
    t.vy = JUMP_VELOCITY;
    t.grounded = false;
    sfx.playJump();
  }
  if (t.ducking && t.grounded && !wantJump) {
    // Ducking is silent except for a soft whoosh on entry, handled by input state.
  }

  // Vertical physics.
  if (!t.grounded) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
    }
  }
  t.runPhase += dt * (t.grounded ? 13 : 3);
  if (t.hurt > 0) t.hurt -= dt;
  if (t.invuln > 0) t.invuln -= dt;

  // Spawning.
  w.spawnIn -= dt;
  if (w.spawnIn <= 0) {
    spawnObstacle(w);
    const gap = Math.max(0.85, 1.7 - w.distance * 0.0006);
    w.spawnIn = gap + Math.random() * 0.7;
  }
  w.cornIn -= dt;
  if (w.cornIn <= 0) {
    spawnCorn(w);
    w.cornIn = 1.1 + Math.random() * 1.3;
  }

  // Move items and collide.
  const box = turkeyBox(w);
  for (const item of w.items) {
    item.x -= w.speed * dt;
    if (item.taken) continue;
    if (!overlaps(box, itemBox(item))) continue;
    if (item.kind === 'corn') {
      item.taken = true;
      w.corn += 1;
      w.score += 50;
      w.farmerGap = Math.min(260, w.farmerGap + 22);
      sfx.playCorn();
    } else if (item.kind === 'oven') {
      hurtTurkey(w, 'Ouch! That oven is roasting hot!');
    } else if (item.kind === 'knife') {
      hurtTurkey(w, 'Close shave! Duck under the knife!');
    } else if (item.kind === 'fence') {
      hurtTurkey(w, 'Tripped on the fence!');
    } else if (item.kind === 'hay') {
      hurtTurkey(w, 'Tumbled into the hay bale!');
    }
  }
  w.items = w.items.filter((item) => item.x > -90 && !item.taken);

  if (w.distance >= ESCAPE_DISTANCE) {
    endRun(w, true, 'Free! No Thanksgiving dinner tonight!');
  }
}

export function seedDemoScene(w, mode) {
  // Deterministic-ish scenes for screenshots, rendered by the game's own code.
  resetRun(w);
  w.demo = true;
  w.distance = mode === 'end' ? 860 : 420;
  w.score = mode === 'end' ? 1240 : 680;
  w.corn = mode === 'end' ? 14 : 7;
  w.hearts = mode === 'end' ? 0 : 3;
  w.stage = stageFor(w.distance);
  w.farmerGap = 150;
  w.turkey.x = 300;
  w.items = [
    { kind: 'corn', x: 430, y: GROUND_Y - 30, taken: false },
    { kind: 'corn', x: 500, y: GROUND_Y - 96, taken: false },
    { kind: 'oven', x: 640, y: GROUND_Y, taken: false },
    { kind: 'knife', x: 790, y: GROUND_Y - 58, taken: false },
    { kind: 'fence', x: 900, y: GROUND_Y, taken: false },
  ];
  if (mode === 'end') {
    endRun(w, false, 'Caught by the farmer and his net!');
    w.demo = false;
  }
}
