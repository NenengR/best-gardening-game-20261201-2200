// Boot the game: size the canvas to its 1280x720 logical field,
// wire mouse and keyboard input, stage a screenshot scene when the
// URL asks for one, and redraw every animation frame.
import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { drawWorld } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();

// The canvas keeps its logical size; CSS scales it to the window.
function fitCanvas() {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

canvas.addEventListener('click', (event) => {
  const point = toLogical(event);
  handleClick(world, point.x, point.y);
  announce();
});

canvas.addEventListener('mousemove', (event) => {
  const point = toLogical(event);
  world.cursor = point;
});

window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
    event.preventDefault();
  }
  handleKey(world, event.key);
  announce();
});

function announce() {
  if (status) status.textContent = world.message;
}

function drawFrame() {
  drawWorld(ctx, world);
  requestAnimationFrame(drawFrame);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

// A screenshot scene (?shot=cover|start|end&seed=1) stages a fixed
// garden before the first frame, so the capture is deterministic.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, world);
announce();
drawFrame();
