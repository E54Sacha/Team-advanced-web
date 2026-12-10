<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: Number, required: true }, // 0..10
});
</script>

<template>
  <div class="stat">
    <span class="label">{{ label }}</span>
    <div class="track" role="meter" :aria-label="label" aria-valuemin="0" aria-valuemax="10" :aria-valuenow="value">
      <div class="fill" :style="{ width: `${value * 10}%` }" />
    </div>
    <span class="value">{{ value }}</span>
  </div>
</template>

<style scoped>
.stat {
  display: grid;
  grid-template-columns: 90px 1fr 28px;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.label { color: var(--text-dim); text-transform: capitalize; font-weight: 600; }
.track {
  height: 10px;
  background: var(--bg-input);
  border: 1px solid var(--line);
  border-radius: 999px;
  overflow: hidden;
}
.fill {
  height: 100%;
  background: linear-gradient(90deg, var(--ember-dark), var(--ember-strong));
  border-radius: 999px;
  transition: width 0.6s ease;
}
.value { text-align: right; font-weight: 700; }
</style>
