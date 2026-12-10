// Cart store: the dragons and contraband the customer wants to smuggle home.
// Saved in localStorage so the cart survives a page reload.
import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';

const STORAGE_KEY = 'dbm.cart';
const MAX_PER_PRODUCT = 20;

// A product is identified by its kind and id: "dragon:night-fury", "item:inferno".
export const lineKey = (kind, id) => `${kind}:${id}`;

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    // Carts saved before goods existed only had dragons.
    return parsed
      .map((l) => (l.kind ? l : { ...l, kind: 'dragon', productId: l.dragonId, subtitle: l.species }))
      .filter((l) => l.productId);
  } catch {
    return [];
  }
}

export const useCartStore = defineStore('cart', () => {
  // Each line keeps a snapshot of the product so the cart can render without another request.
  const lines = ref(load());

  const count = computed(() => lines.value.reduce((n, l) => n + l.quantity, 0));
  const total = computed(() => lines.value.reduce((sum, l) => sum + l.price * l.quantity, 0));
  const isEmpty = computed(() => lines.value.length === 0);

  const find = (kind, id) => lines.value.find((l) => l.kind === kind && l.productId === id);

  function quantityOf(kind, id) {
    return find(kind, id)?.quantity || 0;
  }

  /** @param {'dragon'|'item'} kind */
  function add(product, kind, quantity = 1) {
    const max = Math.min(MAX_PER_PRODUCT, product.stock);
    const line = find(kind, product.id);
    if (line) {
      line.quantity = Math.min(max, line.quantity + quantity);
      line.price = product.price;
      line.stock = product.stock;
    } else if (max > 0) {
      lines.value.push({
        kind,
        productId: product.id,
        name: product.name,
        subtitle: kind === 'dragon' ? product.species : product.category,
        price: product.price,
        stock: product.stock,
        emoji: product.emoji,
        imageUrl: product.imageUrl,
        quantity: Math.min(max, quantity),
      });
    }
  }

  function setQuantity(kind, id, quantity) {
    const line = find(kind, id);
    if (!line) return;
    const q = Math.floor(Number(quantity) || 0);
    if (q <= 0) remove(kind, id);
    else line.quantity = Math.min(q, MAX_PER_PRODUCT, line.stock);
  }

  function remove(kind, id) {
    lines.value = lines.value.filter((l) => !(l.kind === kind && l.productId === id));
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
