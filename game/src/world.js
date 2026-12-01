// The garden state and every rule that changes it: planting,
// watering, harvesting, buying seeds, selling the harvest, and the
// day cycle that grows crops, dries soil and turns the seasons.
import { CROPS, CROP_BY_ID, DAYS_PER_SEASON, DAYS_PER_YEAR, DRY_LINE, MOISTURE_LOSS, SEASONS, START_COINS, START_SEEDS, WATER_BOOST } from './config.js';

export const PLOT_COUNT = 12;

// The season of a day of the year (1 to 16): four days each.
export function seasonOfDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON)];
}

// A crop's growth stage, 0 seed to 3 mature, from days grown.
export function stageOf(crop, growth) {
  if (growth >= crop.days) return 3;
  return Math.min(3, Math.floor((growth / crop.days) * 4));
}

export function isMature(plot) {
  if (!plot.crop) return false;
  return plot.growth >= CROP_BY_ID[plot.crop].days;
}

// A crop's sell price today: half again in one of its best seasons.
export function sellPrice(crop, season) {
  return crop.seasons.includes(season) ? Math.round(crop.sell * 1.5) : crop.sell;
}

function emptyPlot() {
  return { crop: null, growth: 0, moisture: 50 };
}

export function createWorld() {
  const world = {
    day: 1,
    year: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, carrot: 0, tomato: 0, strawberry: 0, pumpkin: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    selectedSeed: 'radish',
    tool: 'plant',
    cursorPlot: 0,
    cursor: { x: 560, y: 300 },
    message: 'Welcome to Meadowlight Garden. Pick a seed, plant it, water it, sleep, harvest.',
    lastSleep: '',
  };
  return world;
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
}

// Plant the selected seed in an empty plot. Returns true when planted.
export function plantSeed(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.crop) {
    world.message = plot && plot.crop ? 'That bed is already planted.' : 'No bed there.';
    return false;
  }
  const crop = CROP_BY_ID[world.selectedSeed];
  if (world.seeds[crop.id] <= 0) {
    world.message = `No ${crop.name} seeds left. Buy more in the seed shop.`;
    return false;
  }
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  if (seasonOfDay(world.day) === 'Winter') {
    world.message = `${crop.name} planted, but winter stalls growth. It will wait for spring.`;
  } else {
    world.message = `${crop.name} planted. Water it so it grows by tomorrow.`;
  }
  return true;
}

// Water a plot: soil moisture rises, never past 100.
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return false;
  const before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + WATER_BOOST);
  world.message = plot.crop
    ? `${CROP_BY_ID[plot.crop].name} watered: soil ${before} to ${plot.moisture}.`
    : `Empty bed watered: soil ${before} to ${plot.moisture}. Plant a seed here.`;
  return true;
}

// Harvest a mature crop into the harvest inventory.
export function harvestCrop(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) {
    world.message = 'Nothing to harvest in that bed.';
    return false;
  }
  if (!isMature(plot)) {
    const crop = CROP_BY_ID[plot.crop];
    world.message = `${crop.name} is only stage ${stageOf(crop, plot.growth)} of 3. Let it grow.`;
    return false;
  }
  world.harvest[plot.crop] += 1;
  world.message = `${CROP_BY_ID[plot.crop].name} harvested. Sell it from the harvest basket.`;
  plot.crop = null;
  plot.growth = 0;
  return true;
}

// Buy one seed of a crop from the shop, paying coins.
export function buySeed(world, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (world.coins < crop.seed) {
    world.message = `Not enough coins for ${crop.name} seeds (${crop.seed} coins).`;
    return false;
  }
  world.coins -= crop.seed;
  world.seeds[cropId] += 1;
  world.selectedSeed = cropId;
  world.message = `Bought 1 ${crop.name} seed for ${crop.seed} coins.`;
  return true;
}

// Sell the whole harvest basket at today's prices.
export function sellHarvest(world) {
  const season = seasonOfDay(world.day);
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = world.harvest[crop.id];
    if (n > 0) {
      total += n * sellPrice(crop, season);
      count += n;
      world.harvest[crop.id] = 0;
    }
  }
  if (count === 0) {
    world.message = 'The harvest basket is empty. Nothing to sell yet.';
    return 0;
  }
  world.coins += total;
  world.message = `Sold ${count} crops for ${total} coins in ${season}.`;
  return total;
}

// End the day: crops grow when watered, soil dries, the calendar moves.
export function advanceDay(world) {
  const season = seasonOfDay(world.day);
  let grown = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (!plot.crop) {
      plot.moisture = Math.max(0, plot.moisture - 10);
      continue;
    }
    if (season === 'Winter') {
      plot.moisture = Math.max(0, plot.moisture - 10);
      continue;
    }
    if (plot.moisture >= DRY_LINE) {
      const crop = CROP_BY_ID[plot.crop];
      plot.growth += 1;
      if (crop.seasons.includes(season)) plot.growth += 1;
      grown += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_LOSS);
  }
  world.day += 1;
  if (world.day > DAYS_PER_YEAR) {
    world.day = 1;
    world.year += 1;
  }
  const next = seasonOfDay(world.day);
  let note = `Day ${world.day} of ${next}, year ${world.year}. ${grown} crops grew.`;
  if (thirsty > 0) note += ` ${thirsty} crops were too dry to grow. Water them.`;
  if (next !== season) note += ` Season changed to ${next}.`;
  if (next === 'Winter') note += ' Winter stalls growth, plan spring planting.';
  world.lastSleep = note;
  world.message = note;
  return note;
}

// Set one plot directly, for deterministic screenshot scenes only.
export function forcePlot(world, index, cropId, growth, moisture) {
  const plot = world.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
}
