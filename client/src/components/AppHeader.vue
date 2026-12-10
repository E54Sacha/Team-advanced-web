<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useAuthStore } from '@/stores/auth';

const cart = useCartStore();
const auth = useAuthStore();
const route = useRoute();
const menuOpen = ref(false);

// Close the mobile menu whenever the page changes.
watch(() => route.fullPath, () => { menuOpen.value = false; });
</script>

<template>
  <header class="header">
    <div class="container header-inner">
      <RouterLink to="/" class="logo" aria-label="Dragon Black Market, home">
        <span class="logo-mark" aria-hidden="true">🐉</span>
        <span class="logo-text">Dragon <em>Black Market</em></span>
      </RouterLink>

      <button
        class="menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="main-nav"
        @click="menuOpen = !menuOpen"
      >
        <span class="sr-only">Menu</span>
        <span class="bar" /><span class="bar" /><span class="bar" />
      </button>

      <nav id="main-nav" class="nav" :class="{ open: menuOpen }" aria-label="Main">
        <RouterLink to="/dragons">Dragons</RouterLink>
        <RouterLink to="/goods">Contraband</RouterLink>
        <RouterLink to="/orders">My orders</RouterLink>
        <RouterLink :to="auth.isDealer ? '/dealer' : '/dealer/login'">
          {{ auth.isDealer ? 'Dealer den' : 'Dealers' }}
        </RouterLink>
        <RouterLink to="/cart" class="cart-link">
          <span aria-hidden="true">🛒</span> Cart
          <span v-if="cart.count" class="cart-count" :aria-label="`${cart.count} items`">{{ cart.count }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(15, 14, 13, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68px;
  gap: 16px;
}
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
  text-decoration: none;
}
.logo-mark { font-size: 1.8rem; filter: drop-shadow(0 0 8px rgba(255, 122, 47, 0.5)); }
.logo-text {
  font-family: var(--font-display);
  font-size: 1.6rem;
  white-space: nowrap;
}
.logo-text em { font-style: normal; color: var(--ember); }

.nav {
  display: flex;
  align-items: center;
  gap: 6px;
}
.nav a {
  color: var(--text-dim);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  text-decoration: none;
}
.nav a:hover { color: var(--text); background: var(--bg-raised); }
.nav a.router-link-active { color: var(--ember-strong); }

.cart-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--line-strong);
}
.cart-count {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--ember);
  color: #1a0d05;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 44px;
  height: 44px;
  padding: 10px;
  background: transparent;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.bar {
  display: block;
  height: 2px;
  background: var(--text);
  border-radius: 2px;
}

@media (max-width: 760px) {
  .menu-toggle { display: flex; }
  .logo-text { font-size: 1.3rem; }
  .nav {
    display: none;
    position: absolute;
    top: 68px;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    padding: 12px var(--gutter) 18px;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
    box-shadow: var(--shadow);
  }
  .nav.open { display: flex; }
  .nav a { padding: 12px; }
}
</style>
