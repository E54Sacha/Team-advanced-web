<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useOrdersStore } from '@/stores/orders';
import { useToastStore } from '@/stores/toast';
import { formatGold, PAYMENT_LABELS } from '@/utils/format';
import EmptyState from '@/components/EmptyState.vue';

const cart = useCartStore();
const orders = useOrdersStore();
const toast = useToastStore();
const router = useRouter();

const islands = ['Berk', 'Outcast Island', 'Berserker Island', 'Dragon\'s Edge', 'Itchy Armpit', 'Breakneck Bog', 'Other (secret)'];
const form = reactive({ customerName: '', island: '', payment: 'gold', note: '' });
const errors = ref({});
const submitting = ref(false);

// Client-side checks give quick feedback; the server checks everything again.
function validate() {
  const e = {};
  if (!form.customerName.trim()) e.customerName = 'A name is required (a fake one is fine).';
  if (!form.island) e.island = 'Choose where to deliver.';
  if (form.note.length > 300) e.note = 'Keep the note under 300 characters.';
  errors.value = e;
  return Object.keys(e).length === 0;
}

async function submit() {
  if (!validate()) return;
  submitting.value = true;
  try {
    const order = await orders.place({ ...form });
    toast.success('Deal sealed! Your dragon is on its way.');
    router.push({ name: 'orders', query: { new: order.id } });
  } catch (err) {
    errors.value = err.details || {};
    toast.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="container page">
    <header class="page-header">
      <h1>Seal the deal</h1>
      <p>Tell us where to land the dragon. We never keep real names — just like the Outcasts.</p>
    </header>

    <EmptyState v-if="cart.isEmpty" icon="🛒" title="Nothing to pay for">
      Your cart is empty.
      <template #actions>
        <RouterLink to="/dragons" class="btn btn-primary">Browse dragons</RouterLink>
      </template>
    </EmptyState>

    <div v-else class="layout">
      <form class="panel" novalidate @submit.prevent="submit">
        <div class="field">
          <label for="name">Your name (or alias)</label>
          <input
            id="name"
            v-model="form.customerName"
            class="input"
            :class="{ 'has-error': errors.customerName }"
            maxlength="60"
            autocomplete="off"
            placeholder="e.g. Not-Snotlout"
          />
          <span v-if="errors.customerName" class="error-text">{{ errors.customerName }}</span>
        </div>

        <div class="field">
          <label for="island">Delivery island</label>
          <select id="island" v-model="form.island" class="input" :class="{ 'has-error': errors.island }">
            <option value="" disabled>Choose an island…</option>
            <option v-for="i in islands" :key="i" :value="i">{{ i }}</option>
          </select>
          <span v-if="errors.island" class="error-text">{{ errors.island }}</span>
        </div>

        <fieldset class="field payment">
          <legend>Payment</legend>
          <label v-for="(label, key) in PAYMENT_LABELS" :key="key" class="pay-option" :class="{ active: form.payment === key }">
            <input v-model="form.payment" type="radio" name="payment" :value="key" />
            {{ label }}
          </label>
          <span v-if="errors.payment" class="error-text">{{ errors.payment }}</span>
        </fieldset>

        <div class="field">
          <label for="note">Secret note for the smuggler <span class="faint">(optional)</span></label>
          <textarea
            id="note"
            v-model="form.note"
            class="input"
            maxlength="300"
            placeholder="Land behind the Great Hall after midnight…"
          />
          <span class="hint">{{ form.note.length }}/300</span>
          <span v-if="errors.note" class="error-text">{{ errors.note }}</span>
        </div>

        <span v-if="errors.items" class="error-text">{{ errors.items }}</span>
        <button class="btn btn-primary btn-block" type="submit" :disabled="submitting">
          {{ submitting ? 'Sealing the deal…' : `Pay ${formatGold(cart.total)}` }}
        </button>
      </form>

      <aside class="panel summary">
        <h2 class="h3">Your order</h2>
        <ul>
          <li v-for="l in cart.lines" :key="l.dragonId">
            <span>{{ l.quantity }} × {{ l.name }}</span>
            <span>{{ formatGold(l.price * l.quantity) }}</span>
          </li>
        </ul>
        <div class="total"><span>Total</span><span class="price">{{ formatGold(cart.total) }}</span></div>
        <RouterLink to="/cart">Edit cart</RouterLink>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: start;
}
.payment {
  border: none;
  padding: 0;
  margin: 0 0 18px;
}
.payment legend { font-weight: 600; margin-bottom: 8px; font-size: 0.95rem; }
.pay-option {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-weight: 400 !important;
}
.pay-option.active { border-color: var(--ember); background: rgba(255, 122, 47, 0.08); }
.pay-option input { accent-color: var(--ember); width: 18px; height: 18px; }
.summary { position: sticky; top: 92px; }
.h3 { font-size: 1.45rem; }
.summary ul { list-style: none; padding: 0; margin: 0 0 12px; }
.summary li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
}
.total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  margin-bottom: 10px;
}

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .summary { position: static; order: -1; }
}
</style>
