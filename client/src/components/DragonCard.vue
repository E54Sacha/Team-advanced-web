<script setup>
import DragonImage from './DragonImage.vue';
import { useCartStore } from '@/stores/cart';
import { useToastStore } from '@/stores/toast';
import { formatGold } from '@/utils/format';
import { computed } from 'vue';

const props = defineProps({
  dragon: { type: Object, required: true },
});

const cart = useCartStore();
const toast = useToastStore();

const inCart = computed(() => cart.quantityOf(props.dragon.id));
const canAdd = computed(() => props.dragon.stock > inCart.value);

function addToCart() {
  cart.add(props.dragon);
  toast.success(`${props.dragon.name} added to your cart`);
}
</script>

<template>
  <article class="card">
    <RouterLink :to="`/dragons/${dragon.id}`" class="card-link">
      <DragonImage :src="dragon.imageUrl" :alt="`${dragon.species} — ${dragon.name}`" :emoji="dragon.emoji" />
      <div class="card-body">
        <div class="tags">
          <span class="badge" :class="`class-${dragon.dragonClass}`">{{ dragon.dragonClass }}</span>
          <span class="danger" :class="`danger-${dragon.danger}`">☠ {{ dragon.danger }}</span>
        </div>
        <h3>{{ dragon.name }}</h3>
        <p class="species">{{ dragon.species }}</p>
      </div>
    </RouterLink>
    <div class="card-footer">
      <span class="price">{{ formatGold(dragon.price) }}</span>
      <button
        class="btn btn-primary btn-sm"
        :disabled="!canAdd"
        @click="addToCart"
      >
        {{ dragon.stock === 0 ? 'Sold out' : canAdd ? 'Add to cart' : 'Max in cart' }}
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
  margin-bottom: 8px;
}
.danger { font-size: 0.85rem; font-weight: 700; }
h3 { margin: 0 0 2px; }
.species { color: var(--text-dim); margin: 0; }
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px 16px;
}
</style>
