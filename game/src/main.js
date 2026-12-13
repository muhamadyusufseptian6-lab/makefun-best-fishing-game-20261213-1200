// LAST LIGHT AT TIDEWICK — boot, fixed-step loop, canvas scaling.
// 5 spots, 18 species, 4 day phases, 10 gear, 7 days, one boat to buy back.
import { FIELD, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const shot = params.get('shot');

let world = createWorld(seed);
const audio = createAudio();

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (FIELD.width / rect.width),
    y: (event.clientY - rect.top) * (FIELD.height / rect.height),
  };
}
const input = createInput(canvas, toLogical);
canvas.addEventListener('pointerdown', () => audio.unlock());
window.addEventListener('keydown', () => audio.unlock());

function draw() {
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  drawGame(ctx, world);
}

if (shot) {
  // Screenshot scene: play the real game to the moment, draw it once, stop.
  stageShot(shot, world);
  draw();
  status.textContent = `Screenshot scene ${shot}: ${world.state.message}`;
} else {
  let last = performance.now();
  let accumulator = 0;
  let lastMessage = '';
  function frame(now) {
    accumulator += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (accumulator >= STEP) {
      const stepInput = input.take();
      if (stepInput.restart && world.state.mode === 'over') world = createWorld(seed + world.state.catchCount);
      world.step(STEP, stepInput);
      for (const event of world.state.events) audio.play(event);
      world.state.events.length = 0;
      accumulator -= STEP;
    }
    if (world.state.message !== lastMessage) {
      lastMessage = world.state.message;
      status.textContent = lastMessage;
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
