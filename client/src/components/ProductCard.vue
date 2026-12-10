<script setup>
// Catalog card for a dragon or a contraband item.
import { computed } from 'vue';
import DragonImage from './DragonImage.vue';
import { useCartStore } from '@/stores/cart';
import { useToastStore } from '@/stores/toast';
import { formatGold, productPath } from '@/utils/format';

const props = defineProps({
  product: { type: Object, required: true },
  kind: { type: String, default: 'dragon' }, // 'dragon' | 'item'
});

const cart = useCartStore();
const toast = useToastStore();

const isDragon = computed(() => props.kind === 'dragon');
const subtitle = computed(() => (isDragon.value ? props.product.species : props.product.legality));
const inCart = computed(() => cart.quantityOf(props.kind, props.product.id));
const canAdd = computed(() => props.product.stock > inCart.value);

function addToCart() {
  cart.add(props.product, props.kind);
  toast.success(`${props.product.name} added to your cart`);
}
</script>

<template>
  <article class="card">
    <RouterLink :to="productPath(kind, product.id)" class="card-link">
      <DragonImage :src="product.imageUrl" :alt="product.name" :emoji="product.emoji" />
      <div class="card-body">
        <div class="tags">
          <span v-if="isDragon" class="badge" :class="`class-${product.dragonClass}`">{{ product.dragonClass }}</span>
          <span v-else class="badge category">{{ product.category }}</span>
          <span v-if="isDragon" class="danger" :class="`danger-${product.danger}`">☠ {{ product.danger }}</span>
          <span v-else class="stock faint">{{ product.stock }} left</span>
        </div>
        <h3>{{ product.name }}</h3>
        <p class="subtitle">{{ subtitle }}</p>
      </div>
    </RouterLink>
    <div class="card-footer">
      <span class="price">{{ formatGold(product.price) }}</span>
      <button class="btn btn-primary btn-sm" :disabled="!canAdd" @click="addToCart">
        {{ product.stock === 0 ? 'Sold out' : canAdd ? 'Add to cart' : 'Max in cart' }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.card:hover {
  border-color: var(--ember-dark);
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 122, 47, 0.15);
}
.card-link {
  color: inherit;
  text-decoration: none;
  flex: 1;
}
.card-link:hover { text-decoration: none; }
.card-link :deep(.dragon-image) { border-radius: 0; }
.card-body { padding: 14px 16px 4px; }
.tags {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.category { color: var(--gold); }
.danger, .stock { font-size: 0.85rem; font-weight: 700; white-space: nowrap; }
h3 { margin: 0 0 2px; }
.subtitle { color: var(--text-dim); margin: 0; }
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px 16px;
}
</style>
