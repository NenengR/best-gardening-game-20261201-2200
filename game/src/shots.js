// The screenshot scenes behind ?shot=cover|start|end. Each one sets
// a fixed, deterministic garden through the world's own rules, so the
// frame is what real play looks like and the same seed always gives
// the same frame. The cover shows all four required elements at once:
// beds at several growth stages, the watering can in hand, the seed
// and harvest inventory, and the season calendar on screen.
import { forcePlot, resetWorld } from './world.js';

// Plant a fixed mixed garden: every stage from seed to mature.
function plantMixedGarden(world) {
  const plan = [
    ['radish', 2, 80], ['carrot', 2, 60], ['tomato', 1, 45], ['strawberry', 3, 70],
    ['pumpkin', 0, 55], ['radish', 1, 30], ['carrot', 3, 85], ['tomato', 2, 40],
    ['strawberry', 1, 65], ['pumpkin', 2, 50], ['radish', 1, 75], ['carrot', 1, 20],
  ];
  plan.forEach(([crop, growth, moisture], i) => forcePlot(world, i, crop, growth, moisture));
}

export function stageShot(name, world) {
  resetWorld(world);
  if (name === 'start') {
    world.day = 1;
    world.tool = 'plant';
    world.selectedSeed = 'radish';
    world.cursorPlot = 0;
    world.cursor = { x: 400, y: 200 };
    world.message = 'Day 1 of Spring. Pick a seed, plant it in an empty bed, then water it.';
    return;
  }
  if (name === 'end') {
    world.day = 10;
    world.year = 1;
    world.coins = 132;
    world.seeds = { radish: 2, carrot: 1, tomato: 3, strawberry: 1, pumpkin: 2 };
    world.harvest = { radish: 6, carrot: 4, tomato: 3, strawberry: 2, pumpkin: 2 };
    world.tool = 'harvest';
    world.cursorPlot = 6;
    world.cursor = { x: 562, y: 370 };
    plantMixedGarden(world);
    world.message = 'Day 10 of Autumn. Pumpkins are ready. Harvest them, then sell the basket.';
    return;
  }
  // Cover and play: day 3 of Spring, mixed stages, can in hand.
  world.day = 3;
  world.coins = 58;
  world.seeds = { radish: 3, carrot: 2, tomato: 2, strawberry: 1, pumpkin: 1 };
  world.harvest = { radish: 2, carrot: 1, tomato: 0, strawberry: 1, pumpkin: 0 };
  world.tool = 'water';
  world.cursorPlot = 1;
  world.cursor = { x: 562, y: 212 };
  plantMixedGarden(world);
  world.message = 'Day 3 of Spring. Watering can in hand: the carrot bed is thirsty, water it.';
}
