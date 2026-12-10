<script setup>
import { ref, computed, watch } from 'vue';
import { useCartStore } from '@/stores/cart';
import { useItemsStore } from '@/stores/items';
import { useToastStore } from '@/stores/toast';
import { formatGold } from '@/utils/format';
import DragonImage from '@/components/DragonImage.vue';
import QuantityStepper from '@/components/QuantityStepper.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import EmptyState from '@/components/EmptyState.vue';

const props = defineProps({ id: { type: String, required: true } });

const items = useItemsStore();
const cart = useCartStore();
const toast = useToastStore();

const item = ref(null);
const loading = ref(true);
const error = ref('');
const quantity = ref(1);

const inCart = computed(() => (item.value ? cart.quantityOf('item', item.value.id) : 0));
const available = computed(() => (item.value ? Math.max(0, Math.min(20, item.value.stock) - inCart.value) : 0));

async function load() {
  loading.value = true;
  error.value = '';
  try {
    item.value = await items.fetchOne(props.id);
    document.title = `${item.value.name} · Dragon Black Market`;
    quantity.value = 1;
  } catch (err) {
    error.value = err.message;
    item.value = null;
  } finally {
    loading.value = false;
  }
}
watch(() => props.id, load, { immediate: true });

function addToCart() {
  cart.add(item.value, 'item', quantity.value);
  toast.success(`${quantity.value} × ${item.value.name} added to your cart`);
  quantity.value = 1;
}
</script>

<template>
  <div class="container page">
    <RouterLink to="/goods" class="back">← Back to the contraband</RouterLink>

    <LoadingSpinner v-if="loading" text="Opening the crates…" />
    <EmptyState v-else-if="error" icon="📦" title="This crate is empty">
      {{ error }}
      <template #actions>
        <RouterLink to="/goods" class="btn btn-primary">Browse other goods</RouterLink>
      </template>
    </EmptyState>

    <article v-else-if="item" class="detail">
      <DragonImage :src="item.imageUrl" :alt="item.name" :emoji="item.emoji" size="lg" />

      <div class="info">
        <div class="tags">
          <span class="badge category">{{ item.category }}</span>
          <span v-if="item.legality" class="badge legality">⚖ {{ item.legality }}</span>
        </div>
        <h1>{{ item.name }}</h1>
        <p v-if="item.origin" class="origin">Origin: {{ item.origin }}</p>
        <p class="description">{{ item.description }}</p>

        <div class="buy panel">
          <div>
            <span class="price big">{{ formatGold(item.price) }}</span>
            <p class="stock" :class="{ out: item.stock === 0 }">
              {{ item.stock === 0 ? 'Sold out — wait for the next shipment' : `${item.stock} in the hideout` }}
              <span v-if="inCart" class="muted"> · {{ inCart }} in your cart</span>
            </p>
          </div>
          <div v-if="available > 0" class="buy-actions">
            <QuantityStepper v-model="quantity" :max="available" />
            <button class="btn btn-primary" @click="addToCart">Add to cart</button>
          </div>
          <RouterLink v-else-if="inCart" to="/cart" class="btn btn-ghost">Go to cart</RouterLink>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 20px;
  font-weight: 600;
}
.detail {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: clamp(24px, 4vw, 48px);
  align-items: start;
}
.detail > :deep(.dragon-image) {
  position: sticky;
  top: 92px;
  border: 1px solid var(--line);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.category { color: var(--gold); }
.legality { color: var(--danger); }
.origin { color: var(--text-dim); font-size: 1.1rem; }
.description { font-size: 1.1rem; margin-bottom: 24px; }
.buy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.price.big { font-size: 2.2rem; }
.stock { margin: 0; color: var(--success); font-weight: 600; }
.stock.out { color: var(--danger); }
.buy-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

@media (max-width: 820px) {
  .detail { grid-template-columns: 1fr; }
  .detail > :deep(.dragon-image) { position: static; max-width: 420px; margin: 0 auto; }
}
</style>
