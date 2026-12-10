<script setup>
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import ToastHost from '@/components/ToastHost.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <AppHeader />
  <main id="main">
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
  <ToastHost />
</template>

<style>
#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
main { flex: 1; }

.skip-link {
  position: absolute;
  left: -999px;
  top: 8px;
  z-index: 100;
  background: var(--ember);
  color: #1a0d05;
  padding: 8px 14px;
  border-radius: var(--radius-sm);
}
.skip-link:focus { left: 8px; }

.fade-enter-active,
.fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }
</style>
