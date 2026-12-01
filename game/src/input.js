// Mouse and keyboard input: clicking beds, the seed shop, tool
// buttons, Sleep and Sell, plus keys 1-5, P, W, H, S and arrows.
import { CROPS, GRID } from './config.js';
import { advanceDay, buySeed, harvestCrop, plantSeed, sellHarvest, waterPlot } from './world.js';
import { buttonAt, plotAt, shopBuyAt, shopRowAt } from './render.js';

// Use the current tool on the cursor bed.
export function useToolAtCursor(world) {
  const index = world.cursorPlot;
  if (world.tool === 'water') return waterPlot(world, index);
  if (world.tool === 'harvest') return harvestCrop(world, index);
  return plantSeed(world, index);
}

// Move the bed cursor one step, staying inside the 4 by 3 grid.
export function moveCursor(world, dx, dy) {
  const col = world.cursorPlot % GRID.cols;
  const row = Math.floor(world.cursorPlot / GRID.cols);
  const nextCol = Math.min(GRID.cols - 1, Math.max(0, col + dx));
  const nextRow = Math.min(GRID.rows - 1, Math.max(0, row + dy));
  world.cursorPlot = nextRow * GRID.cols + nextCol;
  const px = GRID.x + nextCol * (GRID.plotW + GRID.gapX) + GRID.plotW / 2;
  const py = GRID.y + nextRow * (GRID.plotH + GRID.gapY) + GRID.plotH / 2;
  world.cursor = { x: px, y: py };
}

// Handle one key press. Returns true when the key did something.
export function handleKey(world, key) {
  if (key >= '1' && key <= '5') {
    const crop = CROPS[Number(key) - 1];
    world.selectedSeed = crop.id;
    world.tool = 'plant';
    world.message = `${crop.name} seeds picked. Click an empty bed to plant.`;
    return true;
  }
  if (key === 'p' || key === 'P') {
    world.tool = 'plant';
    world.message = 'Planting tool ready. Click an empty bed.';
    return true;
  }
  if (key === 'w' || key === 'W') {
    world.tool = 'water';
    world.message = 'Watering can in hand. Click a bed to water it.';
    return true;
  }
  if (key === 'h' || key === 'H') {
    world.tool = 'harvest';
    world.message = 'Harvest tool ready. Click a mature crop.';
    return true;
  }
  if (key === 's' || key === 'S') {
    advanceDay(world);
    return true;
  }
  if (key === 'ArrowLeft') { moveCursor(world, -1, 0); return true; }
  if (key === 'ArrowRight') { moveCursor(world, 1, 0); return true; }
  if (key === 'ArrowUp') { moveCursor(world, 0, -1); return true; }
  if (key === 'ArrowDown') { moveCursor(world, 0, 1); return true; }
  if (key === 'Enter' || key === ' ') {
    useToolAtCursor(world);
    return true;
  }
  return false;
}

// Handle one click at logical canvas coordinates. Returns true when hit.
export function handleClick(world, x, y) {
  world.cursor = { x, y };
  const button = buttonAt(x, y);
  if (button === 'sleep') {
    advanceDay(world);
    return true;
  }
  if (button === 'sell') {
    sellHarvest(world);
    return true;
  }
  if (button === 'plant' || button === 'water' || button === 'harvest') {
    world.tool = button;
    world.message = button === 'water'
      ? 'Watering can in hand. Click a bed to water it.'
      : button === 'harvest'
        ? 'Harvest tool ready. Click a mature crop.'
        : 'Planting tool ready. Click an empty bed.';
    return true;
  }
  const buyRow = shopBuyAt(x, y);
  if (buyRow >= 0) {
    buySeed(world, CROPS[buyRow].id);
    return true;
  }
  const shopRow = shopRowAt(x, y);
  if (shopRow >= 0) {
    world.selectedSeed = CROPS[shopRow].id;
    world.tool = 'plant';
    world.message = `${CROPS[shopRow].name} seeds picked. Click an empty bed to plant.`;
    return true;
  }
  const plot = plotAt(x, y);
  if (plot >= 0) {
    world.cursorPlot = plot;
    useToolAtCursor(world);
    return true;
  }
  return false;
}
