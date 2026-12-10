<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/toast';

const auth = useAuthStore();
const toast = useToastStore();
const route = useRoute();
const router = useRouter();

const form = reactive({
  role: 'customer',
  username: '',
  displayName: '',
  password: '',
  confirm: '',
  guildCode: '',
});
const errors = ref({});
const submitting = ref(false);

const roles = [
  { value: 'customer', icon: '🧔', title: 'Customer', text: 'Buy dragons and contraband, keep your orders in your account.' },
  { value: 'smuggler', icon: '🏴‍☠️', title: 'Smuggler', text: 'Manage the catalog and every order. Needs the secret guild code.' },
];

// Same rules as the server, for instant feedback.
function validate() {
  const e = {};
  if (!/^[a-z0-9_]{3,20}$/i.test(form.username.trim())) e.username = 'Username: 3 to 20 letters, digits or _.';
  if (form.displayName.length > 40) e.displayName = 'Max 40 characters.';
  if (form.password.length < 6) e.password = 'At least 6 characters.';
  if (form.confirm !== form.password) e.confirm = 'The two passwords are different.';
  if (form.role === 'smuggler' && !form.guildCode) e.guildCode = 'Smugglers need the guild code.';
  errors.value = e;
  return Object.keys(e).length === 0;
}

async function submit() {
  if (!validate()) return;
  submitting.value = true;
  try {
    await auth.register({
      username: form.username.trim(),
      displayName: form.displayName.trim(),
      password: form.password,
      role: form.role,
      guildCode: form.role === 'smuggler' ? form.guildCode : undefined,
    });
    toast.success(`Welcome to the market, ${auth.user.displayName}!`);
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : null;
    router.push(redirect || (auth.isSmuggler ? '/dealer' : '/dragons'));
  } catch (err) {
    errors.value = err.details || {};
    toast.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="container page">
    <form class="register panel" novalidate @submit.prevent="submit">
      <h1 class="title">Join the market</h1>
      <p class="muted">Pick your side of the counter.</p>

      <fieldset class="roles">
        <legend class="sr-only">Account type</legend>
        <label v-for="r in roles" :key="r.value" class="role" :class="{ active: form.role === r.value }">
          <input v-model="form.role" type="radio" name="role" :value="r.value" />
          <span class="role-icon" aria-hidden="true">{{ r.icon }}</span>
          <strong>{{ r.title }}</strong>
          <span class="muted small">{{ r.text }}</span>
        </label>
      </fieldset>

      <div class="cols">
        <div class="field">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="form.username"
            class="input"
            :class="{ 'has-error': errors.username }"
            autocomplete="username"
            autocapitalize="none"
            maxlength="20"
          />
          <span v-if="errors.username" class="error-text">{{ errors.username }}</span>
        </div>
        <div class="field">
          <label for="display">Display name <span class="faint">(optional)</span></label>
          <input id="display" v-model="form.displayName" class="input" :class="{ 'has-error': errors.displayName }" maxlength="40" placeholder="e.g. Ruffnut" />
          <span v-if="errors.displayName" class="error-text">{{ errors.displayName }}</span>
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" v-model="form.password" class="input" :class="{ 'has-error': errors.password }" type="password" autocomplete="new-password" />
          <span v-if="errors.password" class="error-text">{{ errors.password }}</span>
        </div>
        <div class="field">
          <label for="confirm">Confirm password</label>
          <input id="confirm" v-model="form.confirm" class="input" :class="{ 'has-error': errors.confirm }" type="password" autocomplete="new-password" />
          <span v-if="errors.confirm" class="error-text">{{ errors.confirm }}</span>
        </div>
      </div>

      <div v-if="form.role === 'smuggler'" class="field">
        <label for="guild">Guild code</label>
        <input id="guild" v-model="form.guildCode" class="input" :class="{ 'has-error': errors.guildCode }" type="password" />
        <span v-if="errors.guildCode" class="error-text">{{ errors.guildCode }}</span>
        <span class="hint">Demo guild code: <code>toothless</code></span>
      </div>

      <button class="btn btn-primary btn-block" :disabled="submitting">
        {{ submitting ? 'Creating your account…' : form.role === 'smuggler' ? 'Join the smugglers' : 'Create my account' }}
      </button>
      <p class="switch">
        Already have an account?
        <RouterLink :to="{ name: 'login', query: route.query }">Log in</RouterLink>
      </p>
    </form>
  </div>
</template>

<style scoped>
.register { max-width: 640px; margin: 16px auto 0; }
.title { font-size: 2.4rem; }
.roles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  border: none;
  padding: 0;
  margin: 0 0 20px;
}
.role {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.role.active { border-color: var(--ember); background: rgba(255, 122, 47, 0.1); box-shadow: 0 0 0 1px var(--ember); }
.role input { position: absolute; opacity: 0; pointer-events: none; }
.role:has(input:focus-visible) { outline: 2px solid var(--ember); outline-offset: 2px; }
.role-icon { font-size: 1.8rem; }
.small { font-size: 0.9rem; }
.cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  column-gap: 16px;
}
.switch { margin: 16px 0 0; text-align: center; }
code { color: var(--ember-strong); }

@media (max-width: 520px) {
  .roles { grid-template-columns: 1fr; }
}
</style>
