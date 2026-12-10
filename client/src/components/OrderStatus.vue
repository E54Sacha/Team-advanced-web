<script setup>
import { computed } from 'vue';

const props = defineProps({ status: { type: String, required: true } });

const STYLES = {
  'Smuggling in progress': { icon: '⛵', cls: 'progress' },
  'Shipped by night': { icon: '🌙', cls: 'shipped' },
  Delivered: { icon: '✔', cls: 'delivered' },
  'Seized by Berk': { icon: '⚔', cls: 'seized' },
};
const style = computed(() => STYLES[props.status] || { icon: '•', cls: '' });
</script>

<template>
  <span class="status" :class="style.cls"><span aria-hidden="true">{{ style.icon }}</span> {{ status }}</span>
</template>

<style scoped>
.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.9rem;
  border: 1px solid currentColor;
  white-space: nowrap;
}
.progress { color: var(--gold); }
.shipped { color: var(--info); }
.delivered { color: var(--success); }
.seized { color: var(--danger); }
</style>
