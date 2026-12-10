<script setup>
// Create / edit form used in the dealer den. Emits `submit` with a clean payload.
import { reactive, watch } from 'vue';

const props = defineProps({
  dragon: { type: Object, default: null }, // null = create mode
  classes: { type: Array, required: true },
  dangerLevels: { type: Array, required: true },
  errors: { type: Object, default: () => ({}) },
  saving: { type: Boolean, default: false },
});
const emit = defineEmits(['submit', 'cancel']);

const STAT_KEYS = ['speed', 'firepower', 'armor', 'stealth'];

function blank() {
  return {
    name: '',
    species: '',
    dragonClass: props.classes[0] || 'Strike',
    price: 1000,
    stock: 1,
    danger: 'Medium',
    origin: '',
    description: '',
    emoji: '🐉',
    imageUrl: '',
    stats: { speed: 5, firepower: 5, armor: 5, stealth: 5 },
  };
}

const form = reactive(blank());

watch(
  () => props.dragon,
  (d) => Object.assign(form, blank(), d ? structuredClone({ ...d, stats: { ...d.stats } }) : {}),
  { immediate: true },
);

function submit() {
  emit('submit', {
    name: form.name,
    species: form.species,
    dragonClass: form.dragonClass,
    price: Number(form.price),
    stock: Number(form.stock),
    danger: form.danger,
    origin: form.origin,
    description: form.description,
    emoji: form.emoji,
    imageUrl: form.imageUrl,
    stats: Object.fromEntries(STAT_KEYS.map((k) => [k, Number(form.stats[k])])),
  });
}
</script>

<template>
  <form class="dragon-form" novalidate @submit.prevent="submit">
    <div class="cols">
      <div class="field">
        <label for="f-name">Market name</label>
        <input id="f-name" v-model="form.name" class="input" :class="{ 'has-error': errors.name }" maxlength="60" />
        <span v-if="errors.name" class="error-text">{{ errors.name }}</span>
      </div>
      <div class="field">
        <label for="f-species">Species</label>
        <input id="f-species" v-model="form.species" class="input" :class="{ 'has-error': errors.species }" maxlength="60" />
        <span v-if="errors.species" class="error-text">{{ errors.species }}</span>
      </div>
      <div class="field">
        <label for="f-class">Class</label>
        <select id="f-class" v-model="form.dragonClass" class="input">
          <option v-for="c in classes" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <div class="field">
        <label for="f-danger">Danger</label>
        <select id="f-danger" v-model="form.danger" class="input">
          <option v-for="d in dangerLevels" :key="d" :value="d">{{ d }}</option>
        </select>
      </div>
      <div class="field">
        <label for="f-price">Price (gold)</label>
        <input id="f-price" v-model.number="form.price" class="input" :class="{ 'has-error': errors.price }" type="number" min="1" step="1" />
        <span v-if="errors.price" class="error-text">{{ errors.price }}</span>
      </div>
      <div class="field">
        <label for="f-stock">Stock</label>
        <input id="f-stock" v-model.number="form.stock" class="input" :class="{ 'has-error': errors.stock }" type="number" min="0" step="1" />
        <span v-if="errors.stock" class="error-text">{{ errors.stock }}</span>
      </div>
      <div class="field">
        <label for="f-origin">Caught at</label>
        <input id="f-origin" v-model="form.origin" class="input" maxlength="80" />
      </div>
      <div class="field">
        <label for="f-emoji">Fallback emoji</label>
        <input id="f-emoji" v-model="form.emoji" class="input" maxlength="8" />
      </div>
    </div>

    <div class="field">
      <label for="f-image">Image URL</label>
      <input id="f-image" v-model="form.imageUrl" class="input" :class="{ 'has-error': errors.imageUrl }" type="url" placeholder="https://…" />
      <span v-if="errors.imageUrl" class="error-text">{{ errors.imageUrl }}</span>
    </div>

    <div class="field">
      <label for="f-desc">Description</label>
      <textarea id="f-desc" v-model="form.description" class="input" :class="{ 'has-error': errors.description }" maxlength="1000" />
      <span v-if="errors.description" class="error-text">{{ errors.description }}</span>
    </div>

    <fieldset class="stats">
      <legend>Stats (0–10)</legend>
      <label v-for="k in STAT_KEYS" :key="k" class="stat-input">
        <span>{{ k }}</span>
        <input v-model.number="form.stats[k]" type="range" min="0" max="10" />
        <strong>{{ form.stats[k] }}</strong>
      </label>
    </fieldset>

    <div class="actions">
      <button type="button" class="btn btn-ghost" @click="emit('cancel')">Cancel</button>
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Saving…' : dragon ? 'Save changes' : 'Add to the cages' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  column-gap: 16px;
}
.stats {
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 12px 16px;
  margin: 0 0 18px;
}
.stats legend { font-weight: 600; padding: 0 6px; }
.stat-input {
  display: grid;
  grid-template-columns: 90px 1fr 28px;
  align-items: center;
  gap: 10px;
  text-transform: capitalize;
}
.stat-input input { accent-color: var(--ember); }
.actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
