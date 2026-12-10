<script setup>
defineProps({ text: { type: String, default: 'Sneaking into the cages…' } });
</script>

<template>
  <div class="loading" role="status">
    <span class="flame" aria-hidden="true">🔥</span>
    <span class="muted">{{ text }}</span>
  </div>
</template>

<style scoped>
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 60px 0;
}
.flame {
  font-size: 2.4rem;
  animation: flicker 0.9s ease-in-out infinite alternate;
}
@keyframes flicker {
  from { transform: scale(0.9) rotate(-4deg); opacity: 0.7; }
  to { transform: scale(1.1) rotate(4deg); opacity: 1; }
}
</style>
