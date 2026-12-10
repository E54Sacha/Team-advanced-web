// Auth store: is the dealer (admin) logged in?
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, getToken, setToken } from '@/api/client';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(getToken());
  const dealer = ref(null);
  const checked = ref(false);

  const isDealer = computed(() => Boolean(token.value));

  async function login(password) {
    const data = await api.post('/auth/login', { password });
    token.value = data.token;
    dealer.value = data.dealer;
    checked.value = true;
    setToken(data.token);
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      /* already logged out on the server */
    }
    token.value = null;
    dealer.value = null;
    setToken(null);
  }

  // Called by the router guard: confirms a saved token is still valid on the server.
  async function verify() {
    if (!token.value) return false;
    if (checked.value) return true;
    try {
      const data = await api.get('/auth/me');
      dealer.value = data.dealer;
      checked.value = true;
      return true;
    } catch {
      token.value = null;
      setToken(null);
      return false;
    }
  }

  return { token, dealer, isDealer, login, logout, verify };
});
