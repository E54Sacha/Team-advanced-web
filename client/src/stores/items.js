// Contraband goods catalog store (see catalog.js for the shared logic).
import { createCatalogStore } from './catalog';

export const useItemsStore = createCatalogStore('items', '/items');
