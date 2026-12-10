<script setup>
// v-model compatible +/- control.
const model = defineModel({ type: Number, required: true });
const props = defineProps({
  min: { type: Number, default: 1 },
  max: { type: Number, default: 20 },
  label: { type: String, default: 'Quantity' },
});

function set(value) {
  const n = Math.floor(Number(value) || props.min);
  model.value = Math.max(props.min, Math.min(props.max, n));
}
</script>

<template>
  <div class="stepper" role="group" :aria-label="label">
    <button type="button" :disabled="model <= min" aria-label="Decrease" @click="set(model - 1)">−</button>
    <input
      type="number"
      :min="min"
      :max="max"
      :value="model"
      :aria-label="label"
      @change="set($event.target.value)"
    />
    <button type="button" :disabled="model >= max" aria-label="Increase" @click="set(model + 1)">+</button>
  </div>
</template>

<style scoped>
.stepper {
  display: inline-flex;
  align-items: stretch;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
button {
  width: 40px;
  min-height: 40px;
  background: var(--bg-raised);
  color: var(--text);
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
}
button:hover:not(:disabled) { color: var(--ember-strong); }
button:disabled { opacity: 0.4; cursor: not-allowed; }
input {
  width: 48px;
  text-align: center;
  background: var(--bg-input);
  color: var(--text);
  border: none;
  border-left: 1px solid var(--line);
  border-right: 1px solid var(--line);
  font: 600 1rem var(--font-body);
  -moz-appearance: textfield;
}
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
</style>
