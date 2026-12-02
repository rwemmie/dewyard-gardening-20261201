/** Draw terrace garden, HUD, inventory and season calendar. */
import { BED, COLORS, SEASONS, VIEW } from './config.js';
import { CROPS, SEED_ORDER } from './crops.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSky(ctx, seasonIndex, dayFrac) {
  const season = SEASONS[seasonIndex % SEASONS.length];
  let top = COLORS.skyDay;
  if (dayFrac < 0.15) top = COLORS.skyDawn;
  if (dayFrac > 0.82) top = COLORS.skyDusk;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, top);
  g.addColorStop(0.55, season.tint);
  g.addColorStop(1, COLORS.grass);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawCrop(ctx, plot, cx, cy) {
  const crop = CROPS[plot.crop];
  if (!crop) return;
  const stage = Math.min(plot.stage, crop.stages - 1);
  const color = crop.colors[stage];
  const h = 14 + stage * 11;
  // soil mound
  ctx.fillStyle = plot.watered ? '#2c1c12' : '#4a3220';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 24, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (crop.kind === 'roots') {
    ctx.fillStyle = '#3f6a32';
    ctx.fillRect(cx - 2, cy - h + 18, 4, h - 10);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 18);
    ctx.lineTo(cx - 10 - stage, cy + 6);
    ctx.lineTo(cx + 10 + stage, cy + 6);
    ctx.closePath();
    ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = '#c48a48';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 14, 9 + stage, 6 + stage * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.kind === 'fruit') {
    ctx.fillStyle = '#3f6a2e';
    ctx.fillRect(cx - 3, cy - h + 10, 6, h);
    ctx.strokeStyle = '#2f5222';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h + 22);
    ctx.quadraticCurveTo(cx - 16, cy - h + 10, cx - 18, cy - h + 28);
    ctx.moveTo(cx, cy - h + 26);
    ctx.quadraticCurveTo(cx + 16, cy - h + 12, cx + 18, cy - h + 30);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx - 14, cy - h + 30, 5 + stage * 0.7, 0, Math.PI * 2);
    ctx.arc(cx + 14, cy - h + 32, 4 + stage * 0.7, 0, Math.PI * 2);
    if (stage >= 3) ctx.arc(cx, cy - h + 18, 5 + stage * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.kind === 'herbs') {
    for (let i = 0; i < 3 + stage; i += 1) {
      const ox = (i - (2 + stage) / 2) * 7;
      ctx.beginPath();
      ctx.moveTo(cx + ox * 0.2, cy + 16);
      ctx.quadraticCurveTo(cx + ox, cy - h + 24, cx + ox * 0.6, cy - h + 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx + ox * 0.6, cy - h + 2, 5, 3, ox * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#3f6a2e';
    ctx.fillRect(cx - 2, cy - h + 12, 4, h);
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i += 1) {
      const oy = -h + 18 + i * 6;
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + oy, 8 + stage, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 8, cy + oy, 8 + stage, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 2) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - h + 10, 9 + stage, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.watered) {
    ctx.fillStyle = COLORS.waterSoft;
    ctx.globalAlpha = 0.65;
    for (let d = 0; d < 4; d += 1) {
      ctx.beginPath();
      ctx.arc(cx - 10 + d * 7, cy + 18, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (plot.stage >= crop.stages - 1) {
    ctx.fillStyle = COLORS.accent;
    ctx.beginPath();
    ctx.arc(cx + 18, cy - h + 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d0';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - h + 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.wilt > 0 && !plot.watered) {
    ctx.fillStyle = COLORS.danger;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('!', cx + 16, cy - 4);
  }
}

function drawBeds(ctx, world, hover) {
  const s = world.state;
  for (let row = 0; row < BED.rows; row += 1) {
    for (let col = 0; col < BED.cols; col += 1) {
      const x = BED.originX + col * BED.cellW;
      const y = BED.originY + row * BED.cellH;
      const plot = world.plotAt(col, row);
      const hot = hover && hover.col === col && hover.row === row;
      ctx.fillStyle = COLORS.bedFrame;
      roundRect(ctx, x, y, BED.cellW - 6, BED.cellH - 6, 10);
      ctx.fill();
      ctx.fillStyle = plot && plot.watered ? COLORS.soilWet : COLORS.soil;
      roundRect(ctx, x + 8, y + 10, BED.cellW - 22, BED.cellH - 26, 8);
      ctx.fill();
      if (hot) {
        ctx.strokeStyle = COLORS.accent;
        ctx.lineWidth = 2;
        roundRect(ctx, x + 2, y + 2, BED.cellW - 10, BED.cellH - 10, 10);
        ctx.stroke();
      }
      if (plot && plot.crop) {
        drawCrop(ctx, plot, x + (BED.cellW - 6) / 2, y + BED.cellH - 34);
      }
    }
  }
}

function drawWateringCan(ctx, x, y, held) {
  ctx.save();
  ctx.translate(x, y);
  if (held) ctx.rotate(-0.25);
  ctx.fillStyle = COLORS.water;
  roundRect(ctx, -16, -8, 28, 18, 4);
  ctx.fill();
  ctx.fillStyle = COLORS.waterSoft;
  ctx.fillRect(8, -4, 18, 6);
  ctx.beginPath();
  ctx.moveTo(24, -4);
  ctx.lineTo(34, -14);
  ctx.lineTo(36, -10);
  ctx.lineTo(26, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6f96';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, -10, 10, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
}

function drawInventory(ctx, world) {
  const s = world.state;
  drawPanel(ctx, 18, 470, 560, 110);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('Seeds', 34, 494);
  ctx.fillText('Harvest', 34, 546);
  let x = 100;
  for (const id of SEED_ORDER) {
    const crop = CROPS[id];
    const selected = s.selectedSeed === id && s.selectedTool === 'seed';
    roundRect(ctx, x, 478, 100, 36, 8);
    ctx.fillStyle = selected ? 'rgba(240,193,75,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.fillStyle = crop.colors[crop.colors.length - 1];
    ctx.beginPath();
    ctx.arc(x + 16, 496, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(crop.name, x + 28, 493);
    ctx.fillStyle = COLORS.muted;
    ctx.fillText('x' + (s.inventory[id] || 0), x + 30, 508);
    x += 108;
  }
  x = 100;
  for (const id of SEED_ORDER) {
    const crop = CROPS[id];
    const count = s.inventory.harvest[id] || 0;
    roundRect(ctx, x, 528, 100, 36, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.fillStyle = crop.colors[Math.min(2, crop.colors.length - 1)];
    ctx.fillRect(x + 10, 538, 14, 14);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(crop.name, x + 28, 544);
    ctx.fillStyle = COLORS.muted;
    ctx.fillText('x' + count, x + 30, 558);
    x += 108;
  }
}

function drawCalendar(ctx, world) {
  const s = world.state;
  drawPanel(ctx, 700, 24, 240, 168);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('Season Calendar', 718, 50);
  for (let i = 0; i < SEASONS.length; i += 1) {
    const season = SEASONS[i];
    const y = 66 + i * 28;
    const active = i === s.seasonIndex % SEASONS.length;
    ctx.fillStyle = active ? season.tint : 'rgba(255,255,255,0.08)';
    roundRect(ctx, 718, y, 200, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#1a2430';
    ctx.font = (active ? '700 ' : '500 ') + '13px system-ui, sans-serif';
    ctx.fillText(season.name + '  ·  favors ' + season.bonus, 728, y + 16);
  }
}

function drawTools(ctx, world) {
  const s = world.state;
  drawPanel(ctx, 700, 210, 240, 150);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('Tools', 718, 236);
  const tools = [
    { id: 'seed', label: 'Seed bag', key: '1' },
    { id: 'water', label: 'Watering can', key: '2' },
    { id: 'harvest', label: 'Harvest', key: '3' },
  ];
  for (let i = 0; i < tools.length; i += 1) {
    const t = tools[i];
    const y = 250 + i * 32;
    const on = s.selectedTool === t.id;
    ctx.fillStyle = on ? 'rgba(74,163,217,0.35)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, 718, y, 200, 28, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('[' + t.key + ']  ' + t.label, 730, y + 18);
  }
  if (s.wateringCanHeld || s.selectedTool === 'water') {
    drawWateringCan(ctx, 880, 300, true);
  }
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('B buys the selected seed · N ends the day', 718, 348);
}

function drawStatus(ctx, world) {
  const s = world.state;
  const dayFrac = s.dayTimer / 18;
  drawPanel(ctx, 18, 24, 420, 92);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Dewyard', 36, 54);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(
    world.season.name + '  ·  Day ' + s.day + '  ·  Goal ' + s.goal,
    36,
    76,
  );
  ctx.fillStyle = COLORS.accent;
  ctx.fillText('Coins ' + s.coins + '   Score ' + s.score + '   Energy ' + Math.floor(s.energy), 36, 98);

  // day progress
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, 250, 42, 160, 10, 5);
  ctx.fill();
  ctx.fillStyle = COLORS.water;
  roundRect(ctx, 250, 42, 160 * Math.min(1, dayFrac), 10, 5);
  ctx.fill();

  if (s.messageTimer > 0) {
    drawPanel(ctx, 220, 420, 520, 40);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(s.message, 236, 445);
  }
}

export function drawFrame(ctx, world, screen, hover, cursor) {
  const s = world.state;
  const dayFrac = s.dayTimer / 18;
  drawSky(ctx, s.seasonIndex, dayFrac);
  // stone path and terrace ledge
  ctx.fillStyle = '#5a6e48';
  ctx.fillRect(40, 140, 640, 310);
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#6a7f55' : '#536848';
    ctx.fillRect(48 + i * 78, 432, 70, 18);
  }
  ctx.fillStyle = '#3a4a32';
  ctx.fillRect(40, 450, 640, 14);
  // fence posts
  for (let i = 0; i < 9; i += 1) {
    const fx = 50 + i * 78;
    ctx.fillStyle = '#6e5238';
    ctx.fillRect(fx, 128, 8, 20);
  }

  drawBeds(ctx, world, hover);
  drawStatus(ctx, world);
  drawInventory(ctx, world);
  drawCalendar(ctx, world);
  drawTools(ctx, world);

  if (s.selectedTool === 'water' || s.wateringCanHeld) {
    drawWateringCan(ctx, cursor.x + 18, cursor.y - 8, true);
  }

  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(10,16,22,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawPanel(ctx, 220, 160, 520, 220);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '800 40px system-ui, sans-serif';
    ctx.fillText('Dewyard', 390, 230);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText('Plant with 1, water with 2, harvest with 3.', 300, 270);
    ctx.fillText('Click beds. Buy seeds with B. End day with N.', 292, 298);
    ctx.fillStyle = COLORS.accent;
    ctx.fillText('Press Enter or click to begin', 340, 340);
  }

  if (screen === SCREEN_OVER) {
    ctx.fillStyle = 'rgba(10,16,22,0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawPanel(ctx, 260, 180, 440, 180);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '800 32px system-ui, sans-serif';
    ctx.fillText(s.score >= s.goal ? 'Garden Goal Met' : 'Year Complete', 320, 240);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText('Final score ' + s.score + '   coins ' + s.coins, 345, 280);
    ctx.fillStyle = COLORS.accent;
    ctx.fillText('Press R to tend another year', 340, 320);
  }
}

/** Hit tests for seed chips and tool buttons. */
export function hitSeedChip(x, y) {
  let sx = 100;
  for (let i = 0; i < SEED_ORDER.length; i += 1) {
    if (x >= sx && x <= sx + 100 && y >= 478 && y <= 514) return SEED_ORDER[i];
    sx += 108;
  }
  return null;
}

export function hitTool(x, y) {
  const tools = ['seed', 'water', 'harvest'];
  for (let i = 0; i < tools.length; i += 1) {
    const ty = 250 + i * 32;
    if (x >= 718 && x <= 918 && y >= ty && y <= ty + 28) return tools[i];
  }
  return null;
}
