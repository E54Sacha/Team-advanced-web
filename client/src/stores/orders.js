// Orders store: places orders and remembers which orders belong to this browser.
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/api/client';
import { useCartStore } from './cart';
import { useAuthStore } from './auth';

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
    // Guest orders are remembered by this browser; account orders are found through the account.
    if (!order.userId) {
      myIds.value = [order.id, ...myIds.value];
      saveIds(myIds.value);
    }
    cart.clear();
    return order;
  }

  // Logged in: the account's orders (any device). Guest: the orders this browser remembers.
  async function fetchMine() {
    const auth = useAuthStore();
    loading.value = true;
    error.value = '';
    try {
      if (auth.isLoggedIn) mine.value = await api.get('/orders?mine=true');
      else mine.value = myIds.value.length ? await api.get(`/orders?ids=${myIds.value.join(',')}`) : [];
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  // Smugglers only.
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
