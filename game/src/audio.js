// Gobble Dash sound: tiny WebAudio synth, no audio files.
// Every effect is built from oscillators so the game runs fully offline.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function resumeAudio() {
  const c = ensureContext();
  if (c && c.state === 'suspended') c.resume();
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const c = ensureContext();
  if (!c) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playJump() {
  tone(340, 0.16, 'sine', 0.12, 640);
}

export function playDuck() {
  tone(220, 0.1, 'triangle', 0.08, 140);
}

export function playCorn() {
  tone(880, 0.08, 'square', 0.06);
  setTimeout(() => tone(1320, 0.1, 'square', 0.06), 60);
}

export function playHit() {
  tone(160, 0.22, 'sawtooth', 0.14, 70);
}

export function playGobble() {
  tone(520, 0.07, 'square', 0.09, 380);
  setTimeout(() => tone(520, 0.07, 'square', 0.09, 380), 90);
  setTimeout(() => tone(620, 0.1, 'square', 0.09, 420), 180);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.11), i * 110));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.11), i * 130));
}

export function playClick() {
  tone(660, 0.06, 'sine', 0.08);
}
