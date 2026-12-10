<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useOrdersStore } from '@/stores/orders';
import { useCheckoutStore } from '@/stores/checkout';
import { useToastStore } from '@/stores/toast';
import { useAuthStore } from '@/stores/auth';
import { formatGold, formatAmount } from '@/utils/format';
import EmptyState from '@/components/EmptyState.vue';
import GuildCard from '@/components/GuildCard.vue';

const cart = useCartStore();
const orders = useOrdersStore();
const checkout = useCheckoutStore();
const toast = useToastStore();
const auth = useAuthStore();
const router = useRouter();

const islands = ['Berk', 'Outcast Island', 'Berserker Island', 'Dragon\'s Edge', 'Itchy Armpit', 'Breakneck Bog', 'Other (secret)'];
const form = reactive({ customerName: '', island: '', note: '' });
const card = reactive({ holder: '', number: '', expiry: '', rune: '' });
const useSavedCard = ref(false);
const remember = ref(true);
const runeFocused = ref(false);
const errors = ref({});
const submitting = ref(false);

const saved = computed(() => checkout.saved);
const totalInCurrency = computed(() => checkout.convert(cart.total));

// Pre-fill the form with the details saved on a previous order.
onMounted(() => {
  checkout.fetchCurrencies();
  if (saved.value) {
    form.customerName = saved.value.customerName || '';
    form.island = saved.value.island || '';
    if (saved.value.currency) checkout.currencyCode = saved.value.currency;
    useSavedCard.value = Boolean(saved.value.card?.last4);
  }
  if (!form.customerName && auth.isLoggedIn) form.customerName = auth.user.displayName;
});

// What the card preview shows.
const preview = computed(() => (useSavedCard.value && saved.value?.card
  ? { holder: saved.value.card.holder, number: `••••••••••••${saved.value.card.last4}`, expiry: saved.value.card.expiry }
  : { holder: card.holder, number: card.number, expiry: card.expiry }));

// ---- Input masks ----
function onNumberInput(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
  card.number = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}
function onExpiryInput(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
  card.expiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}
function onRuneInput(e) {
  card.rune = e.target.value.replace(/\D/g, '').slice(0, 3);
}

function expiryError(value) {
  const m = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return 'Use the format MM/YY.';
  const now = new Date();
  const year = 2000 + Number(m[2]);
  if (year < now.getFullYear() || (year === now.getFullYear() && Number(m[1]) < now.getMonth() + 1)) {
    return 'This card has expired.';
  }
  return '';
}

// Client-side checks give quick feedback; the server checks everything again.
function validate() {
  const e = {};
  if (!form.customerName.trim()) e.customerName = 'A name is required (a fake one is fine).';
  if (!form.island) e.island = 'Choose where to deliver.';
  if (form.note.length > 300) e.note = 'Keep the note under 300 characters.';
  if (!useSavedCard.value) {
    if (!/^[\p{L}][\p{L} .'-]{1,39}$/u.test(card.holder.trim())) e['card.holder'] = 'Enter the name on the card (letters only).';
    if (card.number.replace(/\D/g, '').length !== 16) e['card.number'] = 'The card number has 16 digits.';
    const exp = expiryError(card.expiry);
    if (exp) e['card.expiry'] = exp;
  }
  if (!/^\d{3}$/.test(card.rune)) e['card.rune'] = 'The secret rune has 3 digits.';
  errors.value = e;
  return Object.keys(e).length === 0;
}

function cardPayload() {
  if (useSavedCard.value) {
    return { ...saved.value.card, saved: true, rune: card.rune };
  }
  return {
    holder: card.holder.trim(),
    number: card.number.replace(/\D/g, ''),
    expiry: card.expiry,
    rune: card.rune,
  };
}

async function submit() {
  if (!validate()) {
    toast.error('Some fields need fixing.');
    return;
  }
  submitting.value = true;
  try {
    const payload = { ...form, currency: checkout.currencyCode, card: cardPayload() };
    const order = await orders.place(payload);

    if (remember.value) {
      checkout.saveDetails({
        customerName: form.customerName.trim(),
        island: form.island,
        currency: checkout.currencyCode,
        card: useSavedCard.value ? saved.value.card : { holder: payload.card.holder, number: payload.card.number, expiry: card.expiry },
      });
    } else {
      checkout.forgetDetails();
    }

    toast.success('Deal sealed! Your order is on its way.');
    router.push({ name: 'orders', query: { new: order.id } });
  } catch (err) {
    errors.value = err.details || {};
    toast.error(err.message);
  } finally {
    submitting.value = false;
  }
}

function forget() {
  checkout.forgetDetails();
  useSavedCard.value = false;
  toast.info('Your saved details were burned.');
}
</script>

<template>
  <div class="container page">
    <header class="page-header">
      <h1>Seal the deal</h1>
      <p>Tell us where to land your goods and how you pay. We never keep real names — just like the Outcasts.</p>
    </header>

    <EmptyState v-if="cart.isEmpty" icon="🛒" title="Nothing to pay for">
      Your cart is empty.
      <template #actions>
        <RouterLink to="/dragons" class="btn btn-primary">Browse dragons</RouterLink>
      </template>
    </EmptyState>

    <div v-else class="layout">
      <form class="steps" novalidate @submit.prevent="submit">
        <!-- 1. Delivery -->
        <section class="panel">
          <div class="step-head">
            <h2 class="h3"><span class="num">1</span> Delivery</h2>
            <button v-if="saved" type="button" class="link-btn" @click="forget">Forget my saved details</button>
          </div>
          <p v-if="auth.isLoggedIn" class="account-note">
            🧔 Ordering as <strong>@{{ auth.user.username }}</strong> — this order will appear in your account.
          </p>
          <p v-else class="account-note muted">
            Ordering as a guest.
            <RouterLink :to="{ name: 'login', query: { redirect: '/checkout' } }">Log in</RouterLink> or
            <RouterLink :to="{ name: 'register', query: { redirect: '/checkout' } }">sign up</RouterLink>
            to keep your orders in an account.
          </p>
          <p v-if="saved" class="saved-note">✔ Filled in with your saved details.</p>

          <div class="cols">
            <div class="field">
              <label for="name">Your name (or alias)</label>
              <input
                id="name"
                v-model="form.customerName"
                class="input"
                :class="{ 'has-error': errors.customerName }"
                maxlength="60"
                autocomplete="name"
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
          </div>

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
          </div>
        </section>

        <!-- 2. Currency -->
        <section class="panel">
          <h2 class="h3"><span class="num">2</span> Currency</h2>
          <p class="muted">Prices are set in gold. Pick what you pay with — the amounts convert instantly.</p>
          <div class="currencies" role="radiogroup" aria-label="Currency">
            <label
              v-for="c in checkout.currencies"
              :key="c.code"
              class="currency"
              :class="{ active: checkout.currencyCode === c.code }"
            >
              <input v-model="checkout.currencyCode" type="radio" name="currency" :value="c.code" />
              <span class="c-icon" aria-hidden="true">{{ c.icon }}</span>
              <span class="c-label">{{ c.label }}</span>
              <span class="c-total">{{ formatAmount(checkout.convert(cart.total, c.code), c) }}</span>
              <span class="c-rate faint">{{ c.rate === 1 ? 'Base currency' : `1 = ${c.rate} gold` }}</span>
            </label>
          </div>
          <span v-if="errors.currency" class="error-text">{{ errors.currency }}</span>
        </section>

        <!-- 3. Card -->
        <section class="panel">
          <h2 class="h3"><span class="num">3</span> Smuggler's Guild card</h2>
          <GuildCard
            :holder="preview.holder"
            :number="preview.number"
            :expiry="preview.expiry"
            :rune="card.rune"
            :flipped="runeFocused"
          />

          <div v-if="saved?.card" class="card-choice">
            <label class="choice" :class="{ active: useSavedCard }">
              <input v-model="useSavedCard" type="radio" :value="true" name="card-choice" />
              Saved card •••• {{ saved.card.last4 }} <span class="faint">({{ saved.card.holder }}, exp. {{ saved.card.expiry }})</span>
            </label>
            <label class="choice" :class="{ active: !useSavedCard }">
              <input v-model="useSavedCard" type="radio" :value="false" name="card-choice" />
              Use another card
            </label>
          </div>

          <div v-if="!useSavedCard" class="card-fields">
            <div class="field span-2">
              <label for="holder">Name on the card</label>
              <input
                id="holder"
                v-model="card.holder"
                class="input"
                :class="{ 'has-error': errors['card.holder'] }"
                maxlength="40"
                autocomplete="cc-name"
              />
              <span v-if="errors['card.holder']" class="error-text">{{ errors['card.holder'] }}</span>
            </div>
            <div class="field span-2">
              <label for="number">Card number</label>
              <input
                id="number"
                :value="card.number"
                class="input mono"
                :class="{ 'has-error': errors['card.number'] }"
                inputmode="numeric"
                autocomplete="cc-number"
                placeholder="1234 5678 9012 3456"
                @input="onNumberInput"
              />
              <span v-if="errors['card.number']" class="error-text">{{ errors['card.number'] }}</span>
            </div>
            <div class="field">
              <label for="expiry">Expiry</label>
              <input
                id="expiry"
                :value="card.expiry"
                class="input mono"
                :class="{ 'has-error': errors['card.expiry'] }"
                inputmode="numeric"
                autocomplete="cc-exp"
                placeholder="MM/YY"
                @input="onExpiryInput"
              />
              <span v-if="errors['card.expiry']" class="error-text">{{ errors['card.expiry'] }}</span>
            </div>
          </div>

          <div class="field rune-field">
            <label for="rune">Secret rune <span class="faint">(3 digits on the back)</span></label>
            <input
              id="rune"
              :value="card.rune"
              class="input mono"
              :class="{ 'has-error': errors['card.rune'] }"
              type="password"
              inputmode="numeric"
              autocomplete="cc-csc"
              placeholder="•••"
              @input="onRuneInput"
              @focus="runeFocused = true"
              @blur="runeFocused = false"
            />
            <span v-if="errors['card.rune']" class="error-text">{{ errors['card.rune'] }}</span>
          </div>

          <label class="remember">
            <input v-model="remember" type="checkbox" />
            <span>
              Remember my details on this device
              <span class="hint">Name, island, currency and the card's last 4 digits. The full number and the rune are never saved.</span>
            </span>
          </label>
          <p class="faint small">This is a school project: no real payment is made and nothing leaves your computer except the order.</p>
        </section>

        <span v-if="errors.items" class="error-text">{{ errors.items }}</span>
        <button class="btn btn-primary btn-block pay" type="submit" :disabled="submitting">
          {{ submitting ? 'Sealing the deal…' : `Pay ${formatAmount(totalInCurrency, checkout.currency)}` }}
        </button>
      </form>

      <aside class="panel summary">
        <h2 class="h3">Your order</h2>
        <ul>
          <li v-for="l in cart.lines" :key="`${l.kind}:${l.productId}`">
            <span>{{ l.quantity }} × {{ l.name }}</span>
            <span class="line-amount">
              {{ formatAmount(checkout.convert(l.price * l.quantity), checkout.currency) }}
              <small v-if="checkout.currency.rate !== 1" class="faint">{{ formatGold(l.price * l.quantity) }}</small>
            </span>
          </li>
        </ul>
        <div class="total">
          <span>Total</span>
          <span class="price">{{ formatAmount(totalInCurrency, checkout.currency) }}</span>
        </div>
        <p v-if="checkout.currency.rate !== 1" class="faint small">
          = {{ formatGold(cart.total) }} ÷ {{ checkout.currency.rate }} gold per unit, rounded up.
        </p>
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
.steps { display: flex; flex-direction: column; gap: 18px; }
.h3 { font-size: 1.45rem; display: flex; align-items: center; gap: 10px; }
.num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--ember);
  color: #1a0d05;
  font: 700 1rem var(--font-body);
}
.step-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.link-btn {
  background: none;
  border: none;
  color: var(--ember-strong);
  font: 600 0.92rem var(--font-body);
  cursor: pointer;
  padding: 4px 0;
}
.link-btn:hover { text-decoration: underline; }
.saved-note { color: var(--success); font-weight: 600; }
.account-note {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--line);
}
.cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  column-gap: 16px;
}

.currencies {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 10px;
}
.currency {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-areas: 'icon label' 'total total' 'rate rate';
  column-gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.currency:hover { border-color: var(--ember-dark); }
.currency.active { border-color: var(--ember); background: rgba(255, 122, 47, 0.1); box-shadow: 0 0 0 1px var(--ember); }
.currency input { position: absolute; opacity: 0; pointer-events: none; }
.currency:has(input:focus-visible) { outline: 2px solid var(--ember); outline-offset: 2px; }
.c-icon { grid-area: icon; font-size: 1.3rem; }
.c-label { grid-area: label; font-weight: 700; align-self: center; }
.c-total { grid-area: total; font-family: var(--font-display); color: var(--gold); font-size: 1.25rem; margin-top: 6px; }
.c-rate { grid-area: rate; font-size: 0.82rem; }

.card-choice { display: flex; flex-direction: column; gap: 8px; margin-bottom: 18px; }
.choice {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.choice.active { border-color: var(--ember); background: rgba(255, 122, 47, 0.08); }
.choice input { accent-color: var(--ember); width: 18px; height: 18px; }

.card-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;
}
.span-2 { grid-column: span 2; }
.rune-field { max-width: 220px; }
.mono { font-family: 'Courier New', monospace; letter-spacing: 0.08em; }

.remember {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px 14px;
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-weight: 600;
}
.remember input { margin-top: 4px; width: 18px; height: 18px; accent-color: var(--ember); flex-shrink: 0; }
.remember .hint { display: block; font-weight: 400; margin-top: 2px; }
.small { font-size: 0.85rem; margin: 12px 0 0; }
.pay { min-height: 52px; font-size: 1.1rem; }

.summary { position: sticky; top: 92px; }
.summary ul { list-style: none; padding: 0; margin: 0 0 12px; }
.summary li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
}
.line-amount { text-align: right; display: flex; flex-direction: column; }
.total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-weight: 700;
  margin-bottom: 4px;
}
.total .price { text-align: right; white-space: normal; }
.summary .small { margin: 0 0 12px; }

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .summary { position: static; order: -1; }
}
@media (max-width: 520px) {
  .card-fields { grid-template-columns: 1fr; }
  .span-2 { grid-column: auto; }
}
</style>
