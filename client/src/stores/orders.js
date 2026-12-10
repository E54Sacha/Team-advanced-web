// Orders store: places orders and remembers which orders belong to this browser.
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/api/client';
import { useCartStore } from './cart';

const STORAGE_KEY = 'dbm.myOrders';

function loadIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function saveIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

export const useOrdersStore = defineStore('orders', () => {
  const myIds = ref(loadIds());
  const mine = ref([]);
  const all = ref([]);
  const loading = ref(false);
  const error = ref('');

  async function place(form) {
    const cart = useCartStore();
    const order = await api.post('/orders', {
      ...form,
      items: cart.lines.map((l) => ({ kind: l.kind, id: l.productId, quantity: l.quantity })),
    });
    myIds.value = [order.id, ...myIds.value];
    saveIds(myIds.value);
    cart.clear();
    return order;
  }

  async function fetchMine() {
    loading.value = true;
    error.value = '';
    try {
      mine.value = myIds.value.length ? await api.get(`/orders?ids=${myIds.value.join(',')}`) : [];
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  // Dealer only.
  async function fetchAll() {
    loading.value = true;
    error.value = '';
    try {
      all.value = await api.get('/orders');
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function setStatus(id, status) {
    const updated = await api.patch(`/orders/${encodeURIComponent(id)}`, { status });
    const i = all.value.findIndex((o) => o.id === id);
    if (i !== -1) all.value[i] = updated;
  }

  return { myIds, mine, all, loading, error, place, fetchMine, fetchAll, setStatus };
});
