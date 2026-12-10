<script setup>
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useOrdersStore } from '@/stores/orders';
import { useCheckoutStore } from '@/stores/checkout';
import { useAuthStore } from '@/stores/auth';
import { formatGold, formatAmount, formatDate, productPath } from '@/utils/format';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import EmptyState from '@/components/EmptyState.vue';
import OrderStatus from '@/components/OrderStatus.vue';

const orders = useOrdersStore();
const checkout = useCheckoutStore();
const auth = useAuthStore();
const route = useRoute();

const currencyOf = (order) => checkout.currencies.find((c) => c.code === order.currency);

onMounted(() => {
  orders.fetchMine();
  checkout.fetchCurrencies();
});
</script>

<template>
  <div class="container page">
    <header class="page-header">
      <h1>My orders</h1>
      <p v-if="auth.isLoggedIn">Every order of <strong>@{{ auth.user.username }}</strong>, on any device.</p>
      <p v-else>Orders placed from this browser as a guest. Keep this page secret.</p>
    </header>

    <div v-if="!auth.isLoggedIn" class="guest-banner panel">
      <span aria-hidden="true">🧔</span>
      <span>
        <RouterLink :to="{ name: 'login', query: { redirect: '/orders' } }">Log in</RouterLink> or
        <RouterLink :to="{ name: 'register', query: { redirect: '/orders' } }">create an account</RouterLink>
        to find your orders on any device. Try the demo customer <code>snotlout</code> / <code>hookfang123</code>.
      </span>
    </div>

    <LoadingSpinner v-if="orders.loading" text="Reading the smuggler's ledger…" />
    <EmptyState v-else-if="orders.error" icon="⛈️" title="Ledger unavailable">{{ orders.error }}</EmptyState>
    <EmptyState v-else-if="!orders.mine.length" icon="📜" title="No orders yet">
      Your ledger is clean. For now.
      <template #actions>
        <RouterLink to="/dragons" class="btn btn-primary">Find a dragon</RouterLink>
      </template>
    </EmptyState>

    <div v-else class="orders">
      <article
        v-for="order in orders.mine"
        :key="order.id"
        class="order panel"
        :class="{ fresh: route.query.new === order.id }"
      >
        <header class="order-head">
          <div>
            <p v-if="route.query.new === order.id" class="fresh-label">✔ Order received</p>
            <h2 class="h3">Order {{ order.id.split('-').slice(1).join('-').toUpperCase() }}</h2>
            <p class="muted">
              {{ formatDate(order.createdAt) }} · to {{ order.island }}
              <span v-if="order.card"> · Guild card •••• {{ order.card.last4 }}</span>
            </p>
          </div>
          <OrderStatus :status="order.status" />
        </header>
        <ul class="items">
          <li v-for="item in order.items" :key="`${item.kind}:${item.productId}`">
            <RouterLink :to="productPath(item.kind, item.productId)">{{ item.quantity }} × {{ item.name }}</RouterLink>
            <span class="muted">({{ item.subtitle }})</span>
            <span class="item-price">{{ formatGold(item.unitPrice * item.quantity) }}</span>
          </li>
        </ul>
        <p v-if="order.note" class="note">“{{ order.note }}”</p>
        <footer class="order-total">
          <span>Total paid</span>
          <span class="paid">
            <span class="price">
              {{ currencyOf(order)?.icon }} {{ formatAmount(order.totalInCurrency ?? order.total, currencyOf(order)) }}
            </span>
            <small v-if="order.currency && order.currency !== 'gold'" class="faint">= {{ formatGold(order.total) }}</small>
          </span>
        </footer>
      </article>
    </div>
  </div>
</template>

<style scoped>
.orders { display: flex; flex-direction: column; gap: 18px; }
.guest-banner {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 20px;
  padding: 14px 18px;
  border-color: var(--ember-dark);
}
.guest-banner code { color: var(--ember-strong); }
.order.fresh { border-color: var(--success); box-shadow: 0 0 0 1px var(--success); }
.fresh-label { color: var(--success); font-weight: 700; margin: 0 0 4px; }
.order-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}
.h3 { font-size: 1.45rem; margin-bottom: 2px; }
.order-head p { margin: 0; }
.items { list-style: none; padding: 0; margin: 14px 0; }
.items li {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
}
.item-price { margin-left: auto; }
.note { font-style: italic; color: var(--text-dim); }
.order-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-weight: 700;
}
.paid { display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
.paid .price { white-space: normal; }
</style>
