// Gobble Dash input: keyboard and mouse/touch mapped to simple game verbs.
// Holds a tiny state object the world step reads each frame.

export const keys = {
  left: false,
  right: false,
  jumpPressed: false,
  duck: false,
  anyPressed: false,
};

let jumpQueued = false;
let startQueued = false;
let restartQueued = false;

const JUMP_CODES = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_CODES = new Set(['ArrowDown', 'KeyS']);
const LEFT_CODES = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_CODES = new Set(['ArrowRight', 'KeyD']);

export function consumeJump() {
  const v = jumpQueued;
  jumpQueued = false;
  return v;
}

export function consumeStart() {
  const v = startQueued;
  startQueued = false;
  return v;
}

export function consumeRestart() {
  const v = restartQueued;
  restartQueued = false;
  return v;
}

export function queueJump() {
  jumpQueued = true;
}

export function queueStart() {
  startQueued = true;
}

export function queueRestart() {
  restartQueued = true;
}

export function installInput(canvas, onPointer) {
  window.addEventListener('keydown', (e) => {
    if (JUMP_CODES.has(e.code)) {
      e.preventDefault();
      if (!e.repeat) jumpQueued = true;
      keys.jumpPressed = true;
    }
    if (DUCK_CODES.has(e.code)) {
      e.preventDefault();
      keys.duck = true;
    }
    if (LEFT_CODES.has(e.code)) {
      e.preventDefault();
      keys.left = true;
    }
    if (RIGHT_CODES.has(e.code)) {
      e.preventDefault();
      keys.right = true;
    }
    if (e.code === 'Enter') startQueued = true;
    if (e.code === 'KeyR') restartQueued = true;
    keys.anyPressed = true;
  });
  window.addEventListener('keyup', (e) => {
    if (JUMP_CODES.has(e.code)) keys.jumpPressed = false;
    if (DUCK_CODES.has(e.code)) keys.duck = false;
    if (LEFT_CODES.has(e.code)) keys.left = false;
    if (RIGHT_CODES.has(e.code)) keys.right = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    onPointer(x, y);
  });
}
