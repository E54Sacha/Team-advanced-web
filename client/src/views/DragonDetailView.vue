<script setup>
import { ref, computed, watch } from 'vue';
import { useCartStore } from '@/stores/cart';
import { useDragonsStore } from '@/stores/dragons';
import { useToastStore } from '@/stores/toast';
import { formatGold } from '@/utils/format';
import DragonImage from '@/components/DragonImage.vue';
import StatBar from '@/components/StatBar.vue';
import QuantityStepper from '@/components/QuantityStepper.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import EmptyState from '@/components/EmptyState.vue';

const props = defineProps({ id: { type: String, required: true } });

const dragons = useDragonsStore();
const cart = useCartStore();
const toast = useToastStore();

const dragon = ref(null);
const loading = ref(true);
const error = ref('');
const quantity = ref(1);

const inCart = computed(() => (dragon.value ? cart.quantityOf('dragon', dragon.value.id) : 0));
const available = computed(() => (dragon.value ? Math.max(0, Math.min(20, dragon.value.stock) - inCart.value) : 0));

async function load() {
  loading.value = true;
  error.value = '';
  try {
    dragon.value = await dragons.fetchOne(props.id);
    document.title = `${dragon.value.name} · Dragon Black Market`;
    quantity.value = 1;
  } catch (err) {
    error.value = err.message;
    dragon.value = null;
  } finally {
    loading.value = false;
  }
}
watch(() => props.id, load, { immediate: true });

function addToCart() {
  cart.add(dragon.value, 'dragon', quantity.value);
  toast.success(`${quantity.value} × ${dragon.value.name} added to your cart`);
  quantity.value = 1;
}
</script>

<template>
  <div class="container page">
    <RouterLink to="/dragons" class="back">← Back to the cages</RouterLink>

    <LoadingSpinner v-if="loading" />
    <EmptyState v-else-if="error" icon="💨" title="This dragon flew away">
      {{ error }}
      <template #actions>
        <RouterLink to="/dragons" class="btn btn-primary">Browse other dragons</RouterLink>
      </template>
    </EmptyState>

    <article v-else-if="dragon" class="detail">
      <DragonImage :src="dragon.imageUrl" :alt="`${dragon.species} — ${dragon.name}`" :emoji="dragon.emoji" size="lg" />

      <div class="info">
        <div class="tags">
          <span class="badge" :class="`class-${dragon.dragonClass}`">{{ dragon.dragonClass }} class</span>
          <span class="badge" :class="`danger-${dragon.danger}`">☠ {{ dragon.danger }} danger</span>
        </div>
        <h1>{{ dragon.name }}</h1>
        <p class="species">{{ dragon.species }}<span v-if="dragon.origin"> · caught at {{ dragon.origin }}</span></p>
        <p class="description">{{ dragon.description }}</p>

        <section class="stats panel" aria-labelledby="stats-title">
          <h2 id="stats-title" class="h3">Dragon Manual stats</h2>
          <StatBar v-for="(value, key) in dragon.stats" :key="key" :label="key" :value="value" />
        </section>

        <div class="buy panel">
          <div>
            <span class="price big">{{ formatGold(dragon.price) }}</span>
            <p class="stock" :class="{ out: dragon.stock === 0 }">
              {{ dragon.stock === 0 ? 'Sold out — check back after the next raid' : `${dragon.stock} in the cages` }}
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
.species { color: var(--text-dim); font-size: 1.1rem; }
.description { font-size: 1.1rem; }
.h3 { font-size: 1.45rem; }
.stats { margin: 24px 0 18px; }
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
