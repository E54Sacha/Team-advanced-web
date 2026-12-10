// Checkout store: accepted currencies, the selected one, and the customer's saved details.
// Saved details live in this browser only. Like real shops, the full card number and the
// secret rune (CVV) are never saved — only the holder, the last 4 digits and the expiry.
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/api/client';

const PROFILE_KEY = 'dbm.savedDetails';

// Used until the server answers (and if it can't be reached).
const FALLBACK_CURRENCIES = [{ code: 'gold', label: 'Gold coins', unit: 'gold', icon: '💰', rate: 1 }];

function loadProfile() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export const useCheckoutStore = defineStore('checkout', () => {
  const currencies = ref(FALLBACK_CURRENCIES);
  const saved = ref(loadProfile());
  const currencyCode = ref(saved.value?.currency || 'gold');

  const currency = computed(
    () => currencies.value.find((c) => c.code === currencyCode.value) || currencies.value[0],
  );

  async function fetchCurrencies() {
    if (currencies.value.length > 1) return;
    try {
      currencies.value = await api.get('/currencies');
    } catch {
      /* keep gold only */
    }
  }

  /** Converts a gold amount into the selected (or given) currency, rounded up like the server. */
  function convert(gold, code = currencyCode.value) {
    const c = currencies.value.find((x) => x.code === code) || currencies.value[0];
    return Math.ceil(gold / c.rate);
  }

  /** @param {{customerName, island, currency, card: {holder, number, expiry}}} details */
  function saveDetails(details) {
    const digits = String(details.card.number || '').replace(/\D/g, '');
    saved.value = {
      customerName: details.customerName,
      island: details.island,
      currency: details.currency,
      card: {
        holder: details.card.holder,
        last4: details.card.last4 || digits.slice(-4),
        expiry: details.card.expiry,
      },
    };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(saved.value));
    } catch {
      /* storage unavailable */
    }
  }

  function forgetDetails() {
    saved.value = null;
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      /* ignore */
    }
  }

  return { currencies, currencyCode, currency, saved, fetchCurrencies, convert, saveDetails, forgetDetails };
});
