<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/toast';

const auth = useAuthStore();
const toast = useToastStore();
const route = useRoute();
const router = useRouter();

const password = ref('');
const error = ref('');
const submitting = ref(false);

async function submit() {
  if (!password.value) {
    error.value = 'Enter the secret password.';
    return;
  }
  submitting.value = true;
  error.value = '';
  try {
    await auth.login(password.value);
    toast.success('Welcome back to the den.');
    // Only follow internal redirects.
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/dealer';
    router.push(redirect);
  } catch (err) {
    error.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="container page">
    <form class="login panel" novalidate @submit.prevent="submit">
      <div class="icon" aria-hidden="true">🗝️</div>
      <h1 class="title">Dealers only</h1>
      <p class="muted">Say the password to enter the den and manage the cages.</p>
      <div class="field">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          class="input"
          :class="{ 'has-error': error }"
          type="password"
          autocomplete="current-password"
        />
        <span v-if="error" class="error-text">{{ error }}</span>
        <span class="hint">Demo password: <code>toothless</code></span>
      </div>
      <button class="btn btn-primary btn-block" :disabled="submitting">
        {{ submitting ? 'Checking…' : 'Enter the den' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login {
  max-width: 420px;
  margin: 24px auto;
  text-align: center;
}
.login .field { text-align: left; }
.icon { font-size: 3rem; }
.title { font-size: 2.4rem; }
code { color: var(--ember-strong); }
</style>
