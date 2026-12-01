// Every tuning number, crop, season and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales
// it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 4;
export const DAYS_PER_YEAR = 16;

// Crops: days is how many watered days to mature, seed is the shop
// price in coins, sell is the base harvest price, seasons lists the
// seasons where the crop grows one extra step a day and sells for
// half as much again. Winter stalls every crop.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, seed: 3, sell: 8, seasons: ['Spring', 'Autumn'], fruit: '#e5534b', leaf: '#3f9e4d' },
  { id: 'carrot', name: 'Carrot', days: 3, seed: 5, sell: 14, seasons: ['Spring', 'Summer'], fruit: '#f28c28', leaf: '#2f7d3a' },
  { id: 'tomato', name: 'Tomato', days: 4, seed: 8, sell: 24, seasons: ['Summer'], fruit: '#d7263d', leaf: '#357a38' },
  { id: 'strawberry', name: 'Strawberry', days: 5, seed: 10, sell: 32, seasons: ['Spring', 'Summer'], fruit: '#ff5d8f', leaf: '#2e7d32' },
  { id: 'pumpkin', name: 'Pumpkin', days: 6, seed: 12, sell: 42, seasons: ['Autumn'], fruit: '#ff8c1a', leaf: '#33691e' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const GRID = { cols: 4, rows: 3, x: 324, y: 124, plotW: 152, plotH: 158, gapX: 10, gapY: 10 };
export const SHOP = { x: 16, y: 124, w: 292, rowH: 84 };
export const PANEL = { x: 984, y: 124, w: 280 };
export const CALENDAR = { x: 16, y: 64, cellW: 76, cellH: 34, gap: 3 };

export const START_COINS = 40;
export const START_SEEDS = { radish: 4, carrot: 3, tomato: 2, strawberry: 2, pumpkin: 1 };
export const WATER_BOOST = 60;
export const DRY_LINE = 25;
export const MOISTURE_LOSS = 35;

export const PALETTE = {
  skySpring: '#bfe8c9',
  skySummer: '#a8dcf0',
  skyAutumn: '#f2d3a0',
  skyWinter: '#dfe9f2',
  soilDry: '#8a6b4a',
  soilWet: '#5d4429',
  soilEdge: '#4a3520',
  bedEdge: '#6d4c2f',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  ink: '#2b2118',
  muted: '#6b5b45',
  coin: '#e9a800',
  button: '#4a7c3a',
  buttonText: '#ffffff',
  sleep: '#7a5c2e',
  danger: '#b3261e',
  water: '#2f7fc1',
  highlight: '#ffd54a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
