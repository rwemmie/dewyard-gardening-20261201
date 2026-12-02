/** Layout, timing and palette for Dewyard. */
export const VIEW = { width: 960, height: 600 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 18;
export const DAYS_PER_SEASON = 7;

export const BED = {
  cols: 6,
  rows: 3,
  originX: 90,
  originY: 150,
  cellW: 110,
  cellH: 90,
  pad: 10,
};

export const COLORS = {
  skyDawn: '#7eb8d8',
  skyDay: '#9fd0ea',
  skyDusk: '#c98b6a',
  soil: '#5a3a24',
  soilWet: '#3f2a1a',
  bedFrame: '#6e4a2e',
  grass: '#3d6b3a',
  panel: 'rgba(18, 28, 36, 0.86)',
  panelEdge: '#d7c4a3',
  ink: '#f4efe6',
  muted: '#b9c3cc',
  accent: '#f0c14b',
  water: '#4aa3d9',
  waterSoft: '#a8ddf0',
  danger: '#e07a5f',
  good: '#7cbc6e',
};

export const SEASONS = [
  { id: 'spring', name: 'Spring', tint: '#c8e8b8', bonus: 'greens' },
  { id: 'summer', name: 'Summer', tint: '#ffe7a0', bonus: 'fruit' },
  { id: 'autumn', name: 'Autumn', tint: '#f0b27a', bonus: 'roots' },
  { id: 'winter', name: 'Winter', tint: '#d0e4f2', bonus: 'herbs' },
];
