/** Dewyard entry: wire input, world, render and screenshot scenes. */
import { STEP, VIEW } from './config.js';
import { SEED_ORDER } from './crops.js';
import { createInput } from './input.js';
import { drawFrame, hitSeedChip, hitTool, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fit() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fit();
window.addEventListener('resize', fit);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const world = new World(seed);
const input = createInput(canvas);
let screen = SCREEN_TITLE;
let best = 0;

if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  best = staged.best;
}

function handleAction() {
  const s = world.state;
  if (screen === SCREEN_TITLE) {
    screen = SCREEN_PLAY;
    world.reset(seed);
    world.say('Spring opens. Plant greens for a fast start.');
    status.textContent = 'Game started';
    return;
  }
  if (screen === SCREEN_OVER) return;

  const seedHit = hitSeedChip(input.state.mx, input.state.my);
  if (seedHit) {
    s.selectedSeed = seedHit;
    s.selectedTool = 'seed';
    s.wateringCanHeld = false;
    world.say('Selected ' + seedHit + ' seeds.');
    return;
  }
  const toolHit = hitTool(input.state.mx, input.state.my);
  if (toolHit) {
    s.selectedTool = toolHit;
    s.wateringCanHeld = toolHit === 'water';
    return;
  }
  const cell = world.cellFromPoint(input.state.mx, input.state.my);
  if (!cell) return;
  if (s.selectedTool === 'seed') world.plant(cell.col, cell.row);
  else if (s.selectedTool === 'water') world.water(cell.col, cell.row);
  else if (s.selectedTool === 'harvest') world.harvest(cell.col, cell.row);
}

function handleKeys() {
  const s = world.state;
  if (input.consumeKey('enter') || input.consumeKey(' ')) {
    if (screen === SCREEN_TITLE) handleAction();
  }
  if (input.consumeKey('r') && screen === SCREEN_OVER) {
    world.reset(seed);
    screen = SCREEN_PLAY;
  }
  if (screen !== SCREEN_PLAY) return;
  if (input.consumeKey('1')) {
    s.selectedTool = 'seed';
    s.wateringCanHeld = false;
  }
  if (input.consumeKey('2')) {
    s.selectedTool = 'water';
    s.wateringCanHeld = true;
  }
  if (input.consumeKey('3')) {
    s.selectedTool = 'harvest';
    s.wateringCanHeld = false;
  }
  if (input.consumeKey('b')) {
    world.buySeed(s.selectedSeed);
  }
  if (input.consumeKey('n')) {
    world.advanceDay();
  }
  if (input.consumeKey('q')) {
    const i = SEED_ORDER.indexOf(s.selectedSeed);
    s.selectedSeed = SEED_ORDER[(i + SEED_ORDER.length - 1) % SEED_ORDER.length];
  }
  if (input.consumeKey('e')) {
    const i = SEED_ORDER.indexOf(s.selectedSeed);
    s.selectedSeed = SEED_ORDER[(i + 1) % SEED_ORDER.length];
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    handleKeys();
    if (input.consumeClick()) handleAction();
    const flags = world.step(dt, 0, screen !== SCREEN_PLAY);
    if (world.state.over) screen = SCREEN_OVER;
    if (world.state.score > best) best = world.state.score;
    void flags;
  } else {
    input.consumeClick();
    input.clearJust();
  }
  const hover = world.cellFromPoint(input.state.mx, input.state.my);
  drawFrame(ctx, world, screen, hover, { x: input.state.mx, y: input.state.my });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// expose for debugging in local serve
window.__dewyard = { world, screen: () => screen };
