// /api/dragons — the dragon catalog.
import { createCatalogRouter } from '../lib/catalogRouter.js';
import { validateDragon, DRAGON_CLASSES, DANGER_LEVELS } from '../lib/validate.js';

export default createCatalogRouter({
  collection: 'dragons',
  idPrefix: 'drg',
  label: 'Dragon',
  validate: validateDragon,
  defaults: {
    origin: '',
    imageUrl: '',
    emoji: '🐉',
    stats: { speed: 5, firepower: 5, armor: 5, stealth: 5 },
  },
  filterField: 'dragonClass',
  filterParam: 'class',
  searchFields: ['name', 'species', 'origin', 'description'],
  meta: { classes: DRAGON_CLASSES, dangerLevels: DANGER_LEVELS },
  extraSorts: {
    danger: (a, b) => DANGER_LEVELS.indexOf(b.danger) - DANGER_LEVELS.indexOf(a.danger),
  },
});
