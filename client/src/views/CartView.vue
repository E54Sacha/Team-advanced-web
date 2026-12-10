<script setup>
import { useCartStore } from '@/stores/cart';
import { formatGold, productPath } from '@/utils/format';
import DragonImage from '@/components/DragonImage.vue';
import QuantityStepper from '@/components/QuantityStepper.vue';
import EmptyState from '@/components/EmptyState.vue';

const cart = useCartStore();
</script>

<template>
  <div class="container page">
    <header class="page-header">
      <h1>Your cart</h1>
    </header>

    <EmptyState v-if="cart.isEmpty" icon="🛒" title="Your cart is empty">
      No dragon or contraband yet. The cages and crates are full, though.
      <template #actions>
        <RouterLink to="/dragons" class="btn btn-primary">Browse dragons</RouterLink>
        <RouterLink to="/goods" class="btn btn-ghost">Browse contraband</RouterLink>
      </template>
    </EmptyState>

    <div v-else class="layout">
      <ul class="lines">
        <li v-for="line in cart.lines" :key="`${line.kind}:${line.productId}`" class="line panel">
          <DragonImage :src="line.imageUrl" :alt="line.name" :emoji="line.emoji" size="sm" />
          <div class="line-info">
            <RouterLink :to="productPath(line.kind, line.productId)" class="line-name">{{ line.name }}</RouterLink>
            <span class="muted">
              {{ line.kind === 'dragon' ? '🐉' : '📦' }} {{ line.subtitle }} · {{ formatGold(line.price) }} each
            </span>
          </div>
          <QuantityStepper
            :model-value="line.quantity"
            :max="Math.min(20, line.stock)"
            :label="`Quantity of ${line.name}`"
            @update:model-value="cart.setQuantity(line.kind, line.productId, $event)"
          />
          <span class="price line-total">{{ formatGold(line.price * line.quantity) }}</span>
          <button
            class="btn btn-danger btn-sm"
            :aria-label="`Remove ${line.name}`"
            @click="cart.remove(line.kind, line.productId)"
          >
            Remove
          </button>
        </li>
      </ul>

      <aside class="summary panel">
        <h2 class="h3">Summary</h2>
        <div class="row"><span>Products</span><span>{{ cart.count }}</span></div>
        <div class="row"><span>Night delivery</span><span>Free*</span></div>
        <div class="row total"><span>Total</span><span class="price">{{ formatGold(cart.total) }}</span></div>
        <p class="faint small currency-hint">You can pay in fish, yak furs, Gronckle iron or dragon scales at checkout.</p>
        <RouterLink to="/checkout" class="btn btn-primary btn-block">Proceed to checkout</RouterLink>
        <button class="btn btn-ghost btn-block clear" @click="cart.clear()">Empty cart</button>
        <p class="faint small">*If the Dragon Riders catch the ship, delivery is cancelled.</p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: start;
}
.lines {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.line {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) auto auto auto;
  align-items: center;
  gap: 16px;
  padding: 14px;
}
.line-info { display: flex; flex-direction: column; min-width: 0; }
.line-name {
  font-family: var(--font-display);
  font-size: 1.35rem;
  color: var(--text);
}
.line-total { font-size: 1.25rem; min-width: 110px; text-align: right; }
.summary { position: sticky; top: 92px; }
.h3 { font-size: 1.45rem; }
.row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
}
.row.total { border-bottom: none; align-items: center; font-weight: 700; }
.clear { margin-top: 10px; }
.small { font-size: 0.85rem; margin: 12px 0 0; }
.currency-hint { margin: 0 0 14px; }

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .summary { position: static; }
}
@media (max-width: 640px) {
  .line {
    grid-template-columns: 72px minmax(0, 1fr);
  }
  .line-total { text-align: left; min-width: 0; }
}
</style>
