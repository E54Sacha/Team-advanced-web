// Auth store: the logged-in account (customer or smuggler), if any.
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, getToken, setToken } from '@/api/client';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(getToken());
  const user = ref(null); // { id, username, displayName, role }
  const checked = ref(false);

  const isLoggedIn = computed(() => Boolean(token.value && user.value));
  const isSmuggler = computed(() => user.value?.role === 'smuggler');
  const isCustomer = computed(() => user.value?.role === 'customer');

  function startSession(data) {
    token.value = data.token;
    user.value = data.user;
    checked.value = true;
    setToken(data.token);
  }

  async function login(username, password) {
    startSession(await api.post('/auth/login', { username, password }));
  }

  /** @param {{username, displayName, password, role, guildCode}} form */
  async function register(form) {
    startSession(await api.post('/auth/register', form));
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      /* already logged out on the server */
    }
    token.value = null;
    user.value = null;
    setToken(null);
  }

  // Restores the session after a page reload: asks the server who owns the saved token.
  async function verify() {
    if (!token.value) {
      checked.value = true;
      return false;
    }
    if (checked.value && user.value) return true;
    try {
      const data = await api.get('/auth/me');
      user.value = data.user;
      return true;
    } catch {
      token.value = null;
      user.value = null;
      setToken(null);
      return false;
    } finally {
      checked.value = true;
    }
  }

  return { token, user, checked, isLoggedIn, isSmuggler, isCustomer, login, register, logout, verify };
});
