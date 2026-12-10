// Cart store: what the customer wants to smuggle home.
// Saved in localStorage so the cart survives a page reload.
import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';

const STORAGE_KEY = 'dbm.cart';
const MAX_PER_DRAGON = 20;

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const useCartStore = defineStore('cart', () => {
  // Each line keeps a snapshot of the dragon so the cart can render without another request.
  const lines = ref(load());

  const count = computed(() => lines.value.reduce((n, l) => n + l.quantity, 0));
  const total = computed(() => lines.value.reduce((sum, l) => sum + l.price * l.quantity, 0));
  const isEmpty = computed(() => lines.value.length === 0);

  function quantityOf(dragonId) {
    return lines.value.find((l) => l.dragonId === dragonId)?.quantity || 0;
  }

  function add(dragon, quantity = 1) {
    const max = Math.min(MAX_PER_DRAGON, dragon.stock);
    const line = lines.value.find((l) => l.dragonId === dragon.id);
    if (line) {
      line.quantity = Math.min(max, line.quantity + quantity);
      line.price = dragon.price;
      line.stock = dragon.stock;
    } else if (max > 0) {
      lines.value.push({
        dragonId: dragon.id,
        name: dragon.name,
        species: dragon.species,
        price: dragon.price,
        stock: dragon.stock,
        emoji: dragon.emoji,
        imageUrl: dragon.imageUrl,
        quantity: Math.min(max, quantity),
      });
    }
  }

  function setQuantity(dragonId, quantity) {
    const line = lines.value.find((l) => l.dragonId === dragonId);
    if (!line) return;
    const q = Math.floor(Number(quantity) || 0);
    if (q <= 0) remove(dragonId);
    else line.quantity = Math.min(q, MAX_PER_DRAGON, line.stock);
  }

  function remove(dragonId) {
    lines.value = lines.value.filter((l) => l.dragonId !== dragonId);
  }

  function clear() {
    lines.value = [];
  }

  watch(lines, (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      /* storage unavailable: cart stays in memory only */
    }
  }, { deep: true });

  return { lines, count, total, isEmpty, quantityOf, add, setQuantity, remove, clear };
});
