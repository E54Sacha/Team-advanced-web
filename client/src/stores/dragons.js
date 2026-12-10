// Dragons store: the catalog loaded from the API, plus the admin CRUD actions.
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/api/client';

export const useDragonsStore = defineStore('dragons', () => {
  const list = ref([]);
  const loading = ref(false);
  const error = ref('');
  const meta = ref({ classes: [], dangerLevels: [], sorts: [] });

  async function fetchMeta() {
    if (meta.value.classes.length) return meta.value;
    meta.value = await api.get('/dragons/meta');
    return meta.value;
  }

  // Filters are applied by the server: search, class, sort, inStock.
  async function fetchAll(filters = {}) {
    loading.value = true;
    error.value = '';
    try {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== '' && value !== undefined && value !== null && value !== false) params.set(key, value);
      }
      const qs = params.toString();
      list.value = await api.get(`/dragons${qs ? `?${qs}` : ''}`);
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  function fetchOne(id) {
    return api.get(`/dragons/${encodeURIComponent(id)}`);
  }

  async function create(payload) {
    const dragon = await api.post('/dragons', payload);
    list.value.push(dragon);
    return dragon;
  }

  async function save(id, payload) {
    const dragon = await api.put(`/dragons/${encodeURIComponent(id)}`, payload);
    const i = list.value.findIndex((d) => d.id === id);
    if (i !== -1) list.value[i] = dragon;
    return dragon;
  }

  async function remove(id) {
    await api.delete(`/dragons/${encodeURIComponent(id)}`);
    list.value = list.value.filter((d) => d.id !== id);
  }

  return { list, loading, error, meta, fetchMeta, fetchAll, fetchOne, create, save, remove };
});
