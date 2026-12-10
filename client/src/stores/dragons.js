// Dragons catalog store (see catalog.js for the shared logic).
import { createCatalogStore } from './catalog';

export const useDragonsStore = createCatalogStore('dragons', '/dragons');
