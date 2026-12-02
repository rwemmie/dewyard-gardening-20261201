/** Deterministic screenshot scenes for ?shot=start|play|mid|end. */
import { STEP } from './config.js';
import { CROPS } from './crops.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function fillDemoGarden(world) {
  const s = world.state;
  const plan = [
    { col: 0, row: 0, crop: 'sproutbean', stage: 0, watered: true },
    { col: 1, row: 0, crop: 'sproutbean', stage: 1, watered: false },
    { col: 2, row: 0, crop: 'sproutbean', stage: 3, watered: true },
    { col: 3, row: 0, crop: 'sunberry', stage: 2, watered: true },
    { col: 4, row: 0, crop: 'sunberry', stage: 4, watered: false },
    { col: 5, row: 0, crop: 'mistmint', stage: 1, watered: true },
    { col: 0, row: 1, crop: 'duskroot', stage: 0, watered: false },
    { col: 1, row: 1, crop: 'duskroot', stage: 2, watered: true },
    { col: 2, row: 1, crop: 'duskroot', stage: 3, watered: true },
    { col: 3, row: 1, crop: 'mistmint', stage: 2, watered: true },
    { col: 4, row: 1, crop: 'sunberry', stage: 1, watered: false },
    { col: 5, row: 1, crop: 'sproutbean', stage: 2, watered: true },
    { col: 1, row: 2, crop: 'mistmint', stage: 0, watered: true },
    { col: 2, row: 2, crop: 'sunberry', stage: 3, watered: true },
    { col: 3, row: 2, crop: 'sproutbean', stage: 1, watered: false },
    { col: 4, row: 2, crop: 'duskroot', stage: 1, watered: true },
  ];
  for (const p of plan) {
    const plot = world.plotAt(p.col, p.row);
    plot.crop = p.crop;
    plot.stage = p.stage;
    plot.progress = 0;
    plot.watered = p.watered;
    plot.wilt = 0;
  }
  // wilt demo on one dry bed
  world.plotAt(4, 0).wilt = 1;
  s.inventory.sproutbean = 5;
  s.inventory.sunberry = 3;
  s.inventory.duskroot = 4;
  s.inventory.mistmint = 4;
  s.inventory.harvest.sproutbean = 8;
  s.inventory.harvest.sunberry = 5;
  s.inventory.harvest.duskroot = 3;
  s.inventory.harvest.mistmint = 11;
  s.coins = 42;
  s.score = 68;
  s.day = 11;
  s.seasonIndex = 1;
  s.dayTimer = 7;
  s.energy = 78;
  s.selectedTool = 'water';
  s.selectedSeed = 'sunberry';
  s.wateringCanHeld = true;
  s.message = 'Summer favors fruit. Keep the can handy.';
  s.messageTimer = 4;
}

/**
 * Stage a named shot on `world` and return the screen label.
 */
export function stageShot(name, world) {
  world.reset(1);
  if (name === 'end') {
    fillDemoGarden(world);
    world.state.score = 132;
    world.state.coins = 55;
    world.state.over = true;
    world.state.message = 'Season goal reached! Dewyard thrives.';
    world.state.messageTimer = 5;
    world.state.wateringCanHeld = false;
    world.state.selectedTool = 'harvest';
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  if (name === 'mid') {
    fillDemoGarden(world);
    world.state.seasonIndex = 2;
    world.state.day = 18;
    world.state.selectedTool = 'harvest';
    world.state.wateringCanHeld = false;
    world.state.message = 'Autumn favors roots. Harvest the ripe beds.';
    world.state.score = 96;
    world.state.coins = 51;
    world.state.dayTimer = 12;
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'play') {
    fillDemoGarden(world);
    for (let i = 0; i < 90; i += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // start: lightly planted preview under title
  const preview = [
    { col: 1, row: 1, crop: 'sproutbean', stage: 2, watered: true },
    { col: 2, row: 1, crop: 'sunberry', stage: 3, watered: true },
    { col: 3, row: 1, crop: 'duskroot', stage: 1, watered: false },
    { col: 4, row: 1, crop: 'mistmint', stage: 2, watered: true },
    { col: 2, row: 0, crop: 'sproutbean', stage: 0, watered: true },
    { col: 3, row: 2, crop: 'sunberry', stage: 4, watered: true },
  ];
  for (const p of preview) {
    const plot = world.plotAt(p.col, p.row);
    Object.assign(plot, p, { progress: 0, wilt: 0 });
  }
  world.state.inventory.harvest.sproutbean = 2;
  world.state.inventory.harvest.mistmint = 3;
  world.state.wateringCanHeld = true;
  world.state.selectedTool = 'water';
  for (let i = 0; i < 30; i += 1) world.step(STEP, 0, true);
  return { screen: SCREEN_TITLE, best: 0 };
}

export function cropCount() {
  return Object.keys(CROPS).length;
}
