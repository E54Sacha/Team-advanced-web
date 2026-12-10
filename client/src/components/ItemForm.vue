<script setup>
// Create / edit form for a contraband item, used in the dealer den.
import { reactive, watch } from 'vue';

const props = defineProps({
  item: { type: Object, default: null }, // null = create mode
  categories: { type: Array, required: true },
  errors: { type: Object, default: () => ({}) },
  saving: { type: Boolean, default: false },
});
const emit = defineEmits(['submit', 'cancel']);

function blank() {
  return {
    name: '',
    category: props.categories[0] || 'Materials',
    price: 100,
    stock: 1,
    legality: 'Illegal',
    origin: '',
    description: '',
    emoji: '📦',
    imageUrl: '',
  };
}

const form = reactive(blank());

watch(
  () => props.item,
  (item) => Object.assign(form, blank(), item ? { ...item } : {}),
  { immediate: true },
);

function submit() {
  emit('submit', {
    name: form.name,
    category: form.category,
    price: Number(form.price),
    stock: Number(form.stock),
    legality: form.legality,
    origin: form.origin,
    description: form.description,
    emoji: form.emoji,
    imageUrl: form.imageUrl,
  });
}
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <div class="cols">
      <div class="field">
        <label for="i-name">Name</label>
        <input id="i-name" v-model="form.name" class="input" :class="{ 'has-error': errors.name }" maxlength="60" />
        <span v-if="errors.name" class="error-text">{{ errors.name }}</span>
      </div>
      <div class="field">
        <label for="i-category">Category</label>
        <select id="i-category" v-model="form.category" class="input">
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <div class="field">
        <label for="i-price">Price (gold)</label>
        <input id="i-price" v-model.number="form.price" class="input" :class="{ 'has-error': errors.price }" type="number" min="1" step="1" />
        <span v-if="errors.price" class="error-text">{{ errors.price }}</span>
      </div>
      <div class="field">
        <label for="i-stock">Stock</label>
        <input id="i-stock" v-model.number="form.stock" class="input" :class="{ 'has-error': errors.stock }" type="number" min="0" step="1" />
        <span v-if="errors.stock" class="error-text">{{ errors.stock }}</span>
      </div>
      <div class="field">
        <label for="i-legality">Legality</label>
        <input id="i-legality" v-model="form.legality" class="input" :class="{ 'has-error': errors.legality }" maxlength="80" />
        <span v-if="errors.legality" class="error-text">{{ errors.legality }}</span>
      </div>
      <div class="field">
        <label for="i-origin">Origin</label>
        <input id="i-origin" v-model="form.origin" class="input" maxlength="80" />
      </div>
      <div class="field">
        <label for="i-emoji">Fallback emoji</label>
        <input id="i-emoji" v-model="form.emoji" class="input" maxlength="8" />
      </div>
    </div>

    <div class="field">
      <label for="i-image">Image URL</label>
      <input id="i-image" v-model="form.imageUrl" class="input" :class="{ 'has-error': errors.imageUrl }" type="url" placeholder="https://…" />
      <span v-if="errors.imageUrl" class="error-text">{{ errors.imageUrl }}</span>
    </div>

    <div class="field">
      <label for="i-desc">Description</label>
      <textarea id="i-desc" v-model="form.description" class="input" :class="{ 'has-error': errors.description }" maxlength="1000" />
      <span v-if="errors.description" class="error-text">{{ errors.description }}</span>
    </div>

    <div class="actions">
      <button type="button" class="btn btn-ghost" @click="emit('cancel')">Cancel</button>
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Saving…' : item ? 'Save changes' : 'Add to the hideout' }}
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
.actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
