// Everything drawn on the canvas: sky, calendar, seed shop, beds
// with crops at four growth stages, the watering can, the harvest
// basket, and the HUD. No image is loaded: every plant is drawn.
import { CALENDAR, CROP_BY_ID, CROPS, FIELD, GRID, PALETTE, PANEL, SEASONS, SHOP } from './config.js';
import { isMature, seasonOfDay, sellPrice, stageOf } from './world.js';

export const SCREEN_PLAY = 'play';

// Hit areas the input module uses, computed from the same constants.
export function plotAt(x, y) {
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      const px = GRID.x + col * (GRID.plotW + GRID.gapX);
      const py = GRID.y + row * (GRID.plotH + GRID.gapY);
      if (x >= px && x <= px + GRID.plotW && y >= py && y <= py + GRID.plotH) {
        return row * GRID.cols + col;
      }
    }
  }
  return -1;
}

export function shopRowAt(x, y) {
  if (x < SHOP.x || x > SHOP.x + SHOP.w) return -1;
  const rel = y - (SHOP.y + 30);
  if (rel < 0) return -1;
  const row = Math.floor(rel / SHOP.rowH);
  return row >= 0 && row < CROPS.length ? row : -1;
}

export function shopBuyAt(x, y) {
  const row = shopRowAt(x, y);
  if (row < 0) return -1;
  const buyX = SHOP.x + SHOP.w - 62;
  const buyY = SHOP.y + 30 + row * SHOP.rowH + 46;
  return x >= buyX && x <= buyX + 54 && y >= buyY && y <= buyY + 26 ? row : -1;
}

export const SLEEP_RECT = { x: 1128, y: 12, w: 136, h: 40 };
export const SELL_RECT = { x: PANEL.x + 14, y: 520, w: 252, h: 40 };
export const TOOL_RECTS = {
  plant: { x: PANEL.x + 14, y: 164, w: 76, h: 34 },
  water: { x: PANEL.x + 98, y: 164, w: 76, h: 34 },
  harvest: { x: PANEL.x + 182, y: 164, w: 84, h: 34 },
};

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function buttonAt(x, y) {
  if (inRect(x, y, SLEEP_RECT)) return 'sleep';
  if (inRect(x, y, SELL_RECT)) return 'sell';
  for (const [name, r] of Object.entries(TOOL_RECTS)) {
    if (inRect(x, y, r)) return name;
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function skyFor(season) {
  if (season === 'Summer') return PALETTE.skySummer;
  if (season === 'Autumn') return PALETTE.skyAutumn;
  if (season === 'Winter') return PALETTE.skyWinter;
  return PALETTE.skySpring;
}

// The watering can, drawn at the cursor when the water tool is on
// and large in the tool panel, so the can is always in hand on screen.
export function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#2f7fc1';
  roundRect(ctx, -22, -14, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#25689e';
  ctx.fillRect(-22, 10, 44, 6);
  ctx.strokeStyle = '#25689e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, -6);
  ctx.lineTo(38, -22);
  ctx.lineTo(46, -22);
  ctx.stroke();
  ctx.strokeStyle = '#7fb8e0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-26, 2, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#9fd4f5';
  for (const [dx, dy] of [[44, -14], [50, -6], [42, -4]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCrop(ctx, crop, stage, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = crop.leaf;
  ctx.strokeStyle = '#2b5d2e';
  ctx.lineWidth = 2;
  if (stage === 0) {
    ctx.fillStyle = '#7a5a38';
    ctx.beginPath();
    ctx.ellipse(0, 8, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(-4, 2, 3, 0, Math.PI * 2);
    ctx.arc(5, 1, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-9, -6, 10, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(9, -6, 10, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    ctx.beginPath();
    ctx.arc(-12, 2, 12, 0, Math.PI * 2);
    ctx.arc(12, 2, 12, 0, Math.PI * 2);
    ctx.arc(0, -10, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-8, 0], [8, 2], [0, -6]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.arc(-14, 4, 14, 0, Math.PI * 2);
    ctx.arc(14, 4, 14, 0, Math.PI * 2);
    ctx.arc(0, -12, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-12, 4, 8], [12, 6, 8], [0, -8, 9], [-2, 12, 7]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-14, 1, 2, 0, Math.PI * 2);
    ctx.arc(10, 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCalendar(ctx, world) {
  const season = seasonOfDay(world.day);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, CALENDAR.x - 6, CALENDAR.y - 24, 16 * (CALENDAR.cellW + CALENDAR.gap) + 12, 58, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px ' + 'system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Season calendar', CALENDAR.x, CALENDAR.y - 6);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText('4 seasons, 4 days each. Winter stalls growth.', 1264, CALENDAR.y - 6);
  for (let d = 1; d <= 16; d += 1) {
    const s = SEASONS[Math.floor((d - 1) / 4)];
    const x = CALENDAR.x + (d - 1) * (CALENDAR.cellW + CALENDAR.gap);
    ctx.fillStyle = s === 'Spring' ? '#cfeecf' : s === 'Summer' ? '#cfe8f7' : s === 'Autumn' ? '#f7e3bd' : '#e4ecf5';
    roundRect(ctx, x, CALENDAR.y, CALENDAR.cellW, CALENDAR.cellH, 6);
    ctx.fill();
    if (d === world.day) {
      ctx.strokeStyle = PALETTE.highlight;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
    } else {
      ctx.strokeStyle = '#b9a06a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
    }
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${s.slice(0, 3)} ${((d - 1) % 4) + 1}`, x + CALENDAR.cellW / 2, CALENDAR.y + 15);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(d === world.day ? 'TODAY' : `Day ${d}`, x + CALENDAR.cellW / 2, CALENDAR.y + 29);
  }
}

function drawShop(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, SHOP.x, SHOP.y, SHOP.w, 5 * SHOP.rowH + 34, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seed shop', SHOP.x + 12, SHOP.y + 22);
  const season = seasonOfDay(world.day);
  CROPS.forEach((crop, i) => {
    const y = SHOP.y + 30 + i * SHOP.rowH;
    const selected = world.selectedSeed === crop.id;
    if (selected) {
      ctx.fillStyle = '#ffeeb0';
      roundRect(ctx, SHOP.x + 6, y + 2, SHOP.w - 12, SHOP.rowH - 6, 8);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(SHOP.x + 26, y + 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(crop.name + (crop.seasons.includes(season) ? ' *in season*' : ''), SHOP.x + 46, y + 20);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`${crop.days} days to grow, ${crop.seed} coins a seed`, SHOP.x + 46, y + 38);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`Seeds: ${world.seeds[crop.id]}`, SHOP.x + 14, y + 62);
    ctx.fillStyle = PALETTE.button;
    roundRect(ctx, SHOP.x + SHOP.w - 62, y + 46, 54, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.seed}`, SHOP.x + SHOP.w - 35, y + 64);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, SHOP.x, SHOP.y + 5 * SHOP.rowH + 44, SHOP.w, 62, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Tip: plant what the season rewards.', SHOP.x + 12, SHOP.y + 5 * SHOP.rowH + 68);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Click a seed to pick it, click a bed to plant.', SHOP.x + 12, SHOP.y + 5 * SHOP.rowH + 88);
}

function drawBeds(ctx, world) {
  const season = seasonOfDay(world.day);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Garden beds', GRID.x, GRID.y - 4);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText(season === 'Winter' ? 'Winter: growth is stalled' : 'Watered beds grow overnight', GRID.x + 4 * GRID.plotW + 3 * GRID.gapX, GRID.y - 4);
  ctx.textAlign = 'left';
  world.plots.forEach((plot, i) => {
    const row = Math.floor(i / GRID.cols);
    const col = i % GRID.cols;
    const x = GRID.x + col * (GRID.plotW + GRID.gapX);
    const y = GRID.y + row * (GRID.plotH + GRID.gapY);
    const wet = plot.moisture >= 25;
    ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
    roundRect(ctx, x, y, GRID.plotW, GRID.plotH, 12);
    ctx.fill();
    ctx.strokeStyle = world.cursorPlot === i ? PALETTE.highlight : PALETTE.bedEdge;
    ctx.lineWidth = world.cursorPlot === i ? 4 : 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    for (let f = 1; f < 4; f += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 10, y + (GRID.plotH / 4) * f);
      ctx.lineTo(x + GRID.plotW - 10, y + (GRID.plotH / 4) * f);
      ctx.stroke();
    }
    if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      const stage = stageOf(crop, plot.growth);
      drawCrop(ctx, crop, stage, x + GRID.plotW / 2, y + 78);
      ctx.fillStyle = '#fff8e7';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, x + GRID.plotW / 2, y + 24);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(isMature(plot) ? 'READY TO HARVEST' : `Stage ${stage} of 3, ${plot.growth}/${crop.days} days`, x + GRID.plotW / 2, y + 42);
      if (isMature(plot)) {
        ctx.fillStyle = '#ffd54a';
        roundRect(ctx, x + GRID.plotW / 2 - 52, y + 52, 104, 18, 9);
        ctx.fill();
        ctx.fillStyle = PALETTE.ink;
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText('HARVEST ME', x + GRID.plotW / 2, y + 65);
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,231,0.85)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Empty bed', x + GRID.plotW / 2, y + 30);
      ctx.fillText('click to plant', x + GRID.plotW / 2, y + 48);
    }
    ctx.fillStyle = '#3a2c1c';
    roundRect(ctx, x + 10, y + GRID.plotH - 26, GRID.plotW - 20, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#7fb8e0';
    roundRect(ctx, x + 10, y + GRID.plotH - 26, (GRID.plotW - 20) * (plot.moisture / 100), 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(plot.moisture < 25 ? `THIRSTY ${plot.moisture}%` : `Soil ${plot.moisture}%`, x + GRID.plotW / 2, y + GRID.plotH - 15);
  });
  ctx.textAlign = 'left';
}

function drawPanel(ctx, world) {
  const season = seasonOfDay(world.day);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, 496, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tools', PANEL.x + 14, PANEL.y + 24);
  const tools = [['plant', 'Plant'], ['water', 'Water'], ['harvest', 'Harvest']];
  for (const [name, label] of tools) {
    const r = TOOL_RECTS[name];
    ctx.fillStyle = world.tool === name ? PALETTE.button : '#e8dcc0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = world.tool === name ? '#ffffff' : PALETTE.ink;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, r.x + r.w / 2, r.y + 22);
  }
  ctx.textAlign = 'left';
  drawWateringCan(ctx, PANEL.x + 52, PANEL.y + 232, 1.1);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('Watering can in hand', PANEL.x + 92, PANEL.y + 224);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(world.tool === 'water' ? 'Click a bed to water it.' : 'Press W or click Water to use it.', PANEL.x + 92, PANEL.y + 242);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Harvest basket', PANEL.x + 14, PANEL.y + 272);
  let hy = PANEL.y + 294;
  for (const crop of CROPS) {
    const n = world.harvest[crop.id];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL.x + 24, hy - 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${crop.name}: ${n}  (sells ${sellPrice(crop, season)} each)`, PANEL.x + 38, hy);
    hy += 24;
  }
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, SELL_RECT.x, SELL_RECT.y, SELL_RECT.w, SELL_RECT.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell all harvest', SELL_RECT.x + SELL_RECT.w / 2, SELL_RECT.y + 26);
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, world) {
  const season = seasonOfDay(world.day);
  ctx.fillStyle = skyFor(season);
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (season === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(0, 0, FIELD.width, 110);
  }
  ctx.fillStyle = '#7fae62';
  ctx.fillRect(0, 112, FIELD.width, 516);
  ctx.fillStyle = '#6d9c55';
  ctx.fillRect(0, 112, FIELD.width, 8);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Meadowlight Garden', 16, 40);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd54a';
  ctx.fillText(`Day ${world.day} of ${season}, Year ${world.year}`, 400, 39);
  ctx.fillStyle = '#e9a800';
  ctx.beginPath();
  ctx.arc(780, 32, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c2e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('C', 780, 37);
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`${world.coins} coins`, 800, 39);
  ctx.fillStyle = '#ffd54a';
  roundRect(ctx, SLEEP_RECT.x, SLEEP_RECT.y, SLEEP_RECT.w, SLEEP_RECT.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sleep (S)', SLEEP_RECT.x + SLEEP_RECT.w / 2, SLEEP_RECT.y + 26);
  ctx.textAlign = 'left';
  drawCalendar(ctx, world);
  drawShop(ctx, world);
  drawBeds(ctx, world);
  drawPanel(ctx, world);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, 636, FIELD.width, 84);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(world.message, 16, 664, 1248);
  ctx.fillStyle = '#cbb98f';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Keys: 1-5 pick a seed, P plant, W water, H harvest, S sleep, arrows move the bed cursor, Enter uses the tool. Click works too.', 16, 694);
  if (world.tool === 'water') {
    drawWateringCan(ctx, world.cursor.x, world.cursor.y - 18, 0.9);
  }
  if (world.tool === 'plant') {
    ctx.strokeStyle = PALETTE.highlight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(world.cursor.x, world.cursor.y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}
