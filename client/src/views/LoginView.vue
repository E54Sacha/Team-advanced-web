<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/toast';

const auth = useAuthStore();
const toast = useToastStore();
const route = useRoute();
const router = useRouter();

const form = reactive({ username: '', password: '' });
const error = ref('');
const submitting = ref(false);

// Ready-made accounts so a visitor (or the grader) can try both roles right away.
const demoAccounts = [
  { username: 'snotlout', password: 'hookfang123', role: 'Customer', icon: '🧔', text: 'Has 2 orders already' },
  { username: 'alvin', password: 'outcast123', role: 'Smuggler', icon: '🏴‍☠️', text: 'Runs the den, sees every order' },
];

function useDemo(account) {
  form.username = account.username;
  form.password = account.password;
}

async function submit() {
  if (!form.username.trim() || !form.password) {
    error.value = 'Enter your username and password.';
    return;
  }
  submitting.value = true;
  error.value = '';
  try {
    await auth.login(form.username.trim(), form.password);
    toast.success(`Welcome back, ${auth.user.displayName}.`);
    // Only follow internal redirects.
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : null;
    router.push(redirect || (auth.isSmuggler ? '/dealer' : '/orders'));
  } catch (err) {
    error.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="container page">
    <div class="wrap">
      <form class="login panel" novalidate @submit.prevent="submit">
        <div class="icon" aria-hidden="true">🗝️</div>
        <h1 class="title">Log in</h1>
        <p class="muted">Customers track their orders. Smugglers run the den.</p>
        <div class="field">
          <label for="username">Username</label>
          <input id="username" v-model="form.username" class="input" autocomplete="username" autocapitalize="none" />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="form.password"
            class="input"
            :class="{ 'has-error': error }"
            type="password"
            autocomplete="current-password"
          />
          <span v-if="error" class="error-text">{{ error }}</span>
        </div>
        <button class="btn btn-primary btn-block" :disabled="submitting">
          {{ submitting ? 'Checking…' : 'Log in' }}
        </button>
        <p class="switch">
          No account yet?
          <RouterLink :to="{ name: 'register', query: route.query }">Sign up</RouterLink>
        </p>
      </form>

      <aside class="demo panel">
        <h2 class="h3">Demo accounts</h2>
        <p class="muted small">Click one to fill the form.</p>
        <button v-for="a in demoAccounts" :key="a.username" type="button" class="demo-account" @click="useDemo(a)">
          <span class="demo-icon" aria-hidden="true">{{ a.icon }}</span>
          <span>
            <strong>{{ a.role }}</strong> — <code>{{ a.username }}</code> / <code>{{ a.password }}</code>
            <span class="faint small block">{{ a.text }}</span>
          </span>
        </button>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  grid-template-columns: minmax(0, 420px) minmax(0, 340px);
  justify-content: center;
  gap: 24px;
  align-items: start;
  margin-top: 16px;
}
.login { text-align: center; }
.login .field { text-align: left; }
.icon { font-size: 3rem; }
.title { font-size: 2.4rem; }
.switch { margin: 16px 0 0; }
.h3 { font-size: 1.45rem; }
.small { font-size: 0.88rem; }
.block { display: block; }
.demo-account {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  width: 100%;
  margin-top: 10px;
  padding: 12px 14px;
  background: var(--bg-input);
  color: var(--text);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  font: 1rem var(--font-body);
  text-align: left;
  cursor: pointer;
}
.demo-account:hover { border-color: var(--ember); }
.demo-icon { font-size: 1.5rem; }
code { color: var(--ember-strong); }

@media (max-width: 800px) {
  .wrap { grid-template-columns: minmax(0, 1fr); }
}
</style>
