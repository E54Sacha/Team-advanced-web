<script setup>
defineProps({
  icon: { type: String, default: '🐉' },
  title: { type: String, required: true },
});
</script>

<template>
  <div class="empty panel">
    <div class="icon" aria-hidden="true">{{ icon }}</div>
    <h2>{{ title }}</h2>
    <div class="muted"><slot /></div>
    <div class="actions"><slot name="actions" /></div>
  </div>
</template>

<style scoped>
.empty {
  text-align: center;
  padding: 48px 24px;
}
.icon { font-size: 3.5rem; margin-bottom: 8px; }
.actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 16px;
}
</style>
