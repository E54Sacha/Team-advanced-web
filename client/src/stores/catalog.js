// Factory for catalog stores (dragons, contraband goods): same state and actions,
// different API endpoint. Each call creates its own Pinia store.
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/api/client';

export function createCatalogStore(id, endpoint) {
  return defineStore(id, () => {
    const list = ref([]);
    const loading = ref(false);
    const error = ref('');
    const meta = ref({ sorts: [] });
    let metaLoaded = false;

    async function fetchMeta() {
      if (metaLoaded) return meta.value;
      meta.value = await api.get(`${endpoint}/meta`);
      metaLoaded = true;
      return meta.value;
    }

    // Filters are applied by the server (search, class/category, sort, inStock).
    async function fetchAll(filters = {}) {
      loading.value = true;
      error.value = '';
      try {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(filters)) {
          if (value !== '' && value !== undefined && value !== null && value !== false) params.set(key, value);
        }
        const qs = params.toString();
        list.value = await api.get(`${endpoint}${qs ? `?${qs}` : ''}`);
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    }

    function fetchOne(recordId) {
      return api.get(`${endpoint}/${encodeURIComponent(recordId)}`);
    }

    async function create(payload) {
      const record = await api.post(endpoint, payload);
      list.value.push(record);
      return record;
    }

    async function save(recordId, payload) {
      const record = await api.put(`${endpoint}/${encodeURIComponent(recordId)}`, payload);
      const i = list.value.findIndex((r) => r.id === recordId);
      if (i !== -1) list.value[i] = record;
      return record;
    }

    async function remove(recordId) {
      await api.delete(`${endpoint}/${encodeURIComponent(recordId)}`);
      list.value = list.value.filter((r) => r.id !== recordId);
    }

    return { list, loading, error, meta, fetchMeta, fetchAll, fetchOne, create, save, remove };
  });
}
