/** Crop catalogue: growth stages, seasons and harvest yields. */
export const CROPS = {
  sproutbean: {
    id: 'sproutbean',
    name: 'Sproutbean',
    kind: 'greens',
    seedCost: 2,
    stages: 4,
    daysPerStage: 1,
    waterNeed: 1,
    yield: { item: 'sproutbean', count: 3, coin: 6 },
    colors: ['#6b8f3a', '#7fad45', '#95c85a', '#6ea03a'],
  },
  sunberry: {
    id: 'sunberry',
    name: 'Sunberry',
    kind: 'fruit',
    seedCost: 4,
    stages: 5,
    daysPerStage: 1,
    waterNeed: 1,
    yield: { item: 'sunberry', count: 4, coin: 12 },
    colors: ['#8a6a2e', '#c48a2e', '#e0a030', '#ef6a3a', '#d43a2a'],
  },
  duskroot: {
    id: 'duskroot',
    name: 'Duskroot',
    kind: 'roots',
    seedCost: 3,
    stages: 4,
    daysPerStage: 1,
    waterNeed: 1,
    yield: { item: 'duskroot', count: 2, coin: 9 },
    colors: ['#6a4a2e', '#8a5a3a', '#a46a40', '#c07a48'],
  },
  mistmint: {
    id: 'mistmint',
    name: 'Mistmint',
    kind: 'herbs',
    seedCost: 2,
    stages: 3,
    daysPerStage: 1,
    waterNeed: 1,
    yield: { item: 'mistmint', count: 5, coin: 7 },
    colors: ['#3f7a5a', '#4f9a6e', '#6cbc88'],
  },
};

export const SEED_ORDER = ['sproutbean', 'sunberry', 'duskroot', 'mistmint'];

export function seasonFavors(seasonId, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return 1;
  if (seasonId === 'spring' && crop.kind === 'greens') return 1.35;
  if (seasonId === 'summer' && crop.kind === 'fruit') return 1.4;
  if (seasonId === 'autumn' && crop.kind === 'roots') return 1.35;
  if (seasonId === 'winter' && crop.kind === 'herbs') return 1.45;
  return 1;
}
