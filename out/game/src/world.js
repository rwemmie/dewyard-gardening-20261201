/** Garden state: beds, inventory, calendar and day loop. */
import { BED, DAY_SECONDS, DAYS_PER_SEASON, SEASONS, STEP } from './config.js';
import { CROPS, seasonFavors } from './crops.js';

export const EVENT_NONE = 0;
export const EVENT_DAY = 1;
export const EVENT_SEASON = 2;
export const EVENT_OVER = 4;

function emptyPlot() {
  return {
    crop: null,
    stage: 0,
    progress: 0,
    watered: false,
    wilt: 0,
  };
}

export function createWorld(seed = 1) {
  const plots = [];
  for (let r = 0; r < BED.rows; r += 1) {
    for (let c = 0; c < BED.cols; c += 1) {
      plots.push(emptyPlot());
    }
  }
  return {
    seed,
    day: 1,
    seasonIndex: 0,
    dayTimer: 0,
    coins: 18,
    energy: 100,
    score: 0,
    tools: { water: true, harvest: true },
    selectedSeed: 'sproutbean',
    selectedTool: 'seed',
    inventory: {
      sproutbean: 6,
      sunberry: 2,
      duskroot: 2,
      mistmint: 3,
      harvest: { sproutbean: 0, sunberry: 0, duskroot: 0, mistmint: 0 },
    },
    plots,
    message: 'Plant seeds, water each day, harvest when ripe.',
    messageTimer: 4,
    over: false,
    goal: 120,
    wateringCanHeld: false,
  };
}

export class World {
  constructor(seed = 1) {
    this.state = createWorld(seed);
  }

  reset(seed = this.state.seed) {
    this.state = createWorld(seed);
  }

  get season() {
    return SEASONS[this.state.seasonIndex % SEASONS.length];
  }

  plotAt(col, row) {
    if (col < 0 || row < 0 || col >= BED.cols || row >= BED.rows) return null;
    return this.state.plots[row * BED.cols + col];
  }

  cellFromPoint(x, y) {
    const localX = x - BED.originX;
    const localY = y - BED.originY;
    if (localX < 0 || localY < 0) return null;
    const col = Math.floor(localX / BED.cellW);
    const row = Math.floor(localY / BED.cellH);
    if (col < 0 || row < 0 || col >= BED.cols || row >= BED.rows) return null;
    const insetX = localX - col * BED.cellW;
    const insetY = localY - row * BED.cellH;
    if (insetX < BED.pad || insetY < BED.pad || insetX > BED.cellW - BED.pad || insetY > BED.cellH - BED.pad) {
      return { col, row, plot: this.plotAt(col, row) };
    }
    return { col, row, plot: this.plotAt(col, row) };
  }

  say(text, seconds = 2.4) {
    this.state.message = text;
    this.state.messageTimer = seconds;
  }

  plant(col, row) {
    const plot = this.plotAt(col, row);
    const seed = this.state.selectedSeed;
    const crop = CROPS[seed];
    if (!plot || !crop) return false;
    if (plot.crop) {
      this.say('That bed is already growing.');
      return false;
    }
    if ((this.state.inventory[seed] || 0) < 1) {
      this.say('No ' + crop.name + ' seeds left.');
      return false;
    }
    if (this.state.energy < 4) {
      this.say('You are too tired. Rest by ending the day.');
      return false;
    }
    this.state.inventory[seed] -= 1;
    this.state.energy -= 4;
    plot.crop = seed;
    plot.stage = 0;
    plot.progress = 0;
    plot.watered = false;
    plot.wilt = 0;
    this.state.wateringCanHeld = false;
    this.state.selectedTool = 'seed';
    this.say('Planted ' + crop.name + '.');
    return true;
  }

  water(col, row) {
    const plot = this.plotAt(col, row);
    if (!plot || !plot.crop) {
      this.say('Nothing to water here.');
      return false;
    }
    if (this.state.energy < 2) {
      this.say('Too tired to water.');
      return false;
    }
    if (plot.watered) {
      this.say('Already watered today.');
      return false;
    }
    plot.watered = true;
    plot.wilt = Math.max(0, plot.wilt - 1);
    this.state.energy -= 2;
    this.state.wateringCanHeld = true;
    this.state.selectedTool = 'water';
    this.say('Watered the ' + CROPS[plot.crop].name + '.');
    return true;
  }

  harvest(col, row) {
    const plot = this.plotAt(col, row);
    if (!plot || !plot.crop) return false;
    const crop = CROPS[plot.crop];
    if (plot.stage < crop.stages - 1) {
      this.say('Not ripe yet.');
      return false;
    }
    if (this.state.energy < 3) {
      this.say('Too tired to harvest.');
      return false;
    }
    const bonus = seasonFavors(this.season.id, plot.crop);
    const coins = Math.round(crop.yield.coin * bonus);
    const count = crop.yield.count;
    this.state.coins += coins;
    this.state.score += coins;
    this.state.inventory.harvest[crop.yield.item] += count;
    this.state.energy -= 3;
    this.state.wateringCanHeld = false;
    this.state.selectedTool = 'harvest';
    const id = plot.crop;
    Object.assign(plot, emptyPlot());
    this.say('Harvested ' + count + ' ' + crop.name + ' (+' + coins + ' coins).');
    if (this.state.score >= this.state.goal) {
      this.state.over = true;
      this.say('Season goal reached! Dewyard thrives.', 5);
      return true;
    }
    // buyback a seed sometimes from harvest
    if (Math.random() < 0.35) this.state.inventory[id] += 1;
    return true;
  }

  buySeed(id) {
    const crop = CROPS[id];
    if (!crop) return false;
    if (this.state.coins < crop.seedCost) {
      this.say('Need ' + crop.seedCost + ' coins for ' + crop.name + '.');
      return false;
    }
    this.state.coins -= crop.seedCost;
    this.state.inventory[id] += 1;
    this.state.selectedSeed = id;
    this.state.selectedTool = 'seed';
    this.say('Bought ' + crop.name + ' seed.');
    return true;
  }

  advanceDay() {
    let flags = EVENT_DAY;
    const s = this.state;
    for (let i = 0; i < s.plots.length; i += 1) {
      const plot = s.plots[i];
      if (!plot.crop) continue;
      const crop = CROPS[plot.crop];
      if (plot.watered) {
        plot.progress += 1;
        if (plot.progress >= crop.daysPerStage && plot.stage < crop.stages - 1) {
          plot.stage += 1;
          plot.progress = 0;
        }
      } else {
        plot.wilt += 1;
        if (plot.wilt >= 2) {
          Object.assign(plot, emptyPlot());
        }
      }
      plot.watered = false;
    }
    s.day += 1;
    s.dayTimer = 0;
    s.energy = Math.min(100, s.energy + 55);
    if ((s.day - 1) % DAYS_PER_SEASON === 0 && s.day > 1) {
      s.seasonIndex = (s.seasonIndex + 1) % SEASONS.length;
      flags |= EVENT_SEASON;
      this.say(this.season.name + ' arrives. Favor ' + this.season.bonus + '.', 3.2);
    } else {
      this.say('A new day. Water your beds.', 2);
    }
    if (s.day > DAYS_PER_SEASON * SEASONS.length * 2 && s.score < s.goal) {
      s.over = true;
      flags |= EVENT_OVER;
      this.say('The year ends. Score ' + s.score + '.', 5);
    }
    return flags;
  }

  step(dt, _input, pauseClock) {
    if (this.state.over) return EVENT_OVER;
    if (this.state.messageTimer > 0) this.state.messageTimer -= dt;
    if (pauseClock) return EVENT_NONE;
    this.state.dayTimer += dt;
    if (this.state.dayTimer >= DAY_SECONDS) {
      return this.advanceDay();
    }
    return EVENT_NONE;
  }
}
