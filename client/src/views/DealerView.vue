<script setup>
// Dealer den (admin): manage dragons and contraband (CRUD) and update order statuses.
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useDragonsStore } from '@/stores/dragons';
import { useItemsStore } from '@/stores/items';
import { useOrdersStore } from '@/stores/orders';
import { useCheckoutStore } from '@/stores/checkout';
import { useToastStore } from '@/stores/toast';
import { formatGold, formatAmount, formatDate, productPath } from '@/utils/format';
import DragonForm from '@/components/DragonForm.vue';
import ItemForm from '@/components/ItemForm.vue';
import DragonImage from '@/components/DragonImage.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import OrderStatus from '@/components/OrderStatus.vue';

const auth = useAuthStore();
const dragons = useDragonsStore();
const items = useItemsStore();
const orders = useOrdersStore();
const checkout = useCheckoutStore();
const toast = useToastStore();
const router = useRouter();

const tab = ref('dragons'); // 'dragons' | 'goods' | 'orders'
const editing = ref(undefined); // undefined = closed, null = new record, object = edit
const formErrors = ref({});
const saving = ref(false);
const STATUSES = ['Smuggling in progress', 'Shipped by night', 'Delivered', 'Seized by Berk'];

// The product tab currently shown: same table and actions for dragons and goods.
const isDragonTab = computed(() => tab.value === 'dragons');
const store = computed(() => (isDragonTab.value ? dragons : items));
const kind = computed(() => (isDragonTab.value ? 'dragon' : 'item'));
const currencyOf = (order) => checkout.currencies.find((c) => c.code === order.currency);

// If the server restarted, our token is gone: send the smuggler back to the login page.
async function handleError(err) {
  if (err.status === 401 || err.status === 403) {
    await auth.logout();
    toast.error('Session expired, please log in again.');
    router.push({ name: 'login', query: { redirect: '/dealer' } });
    return;
  }
  toast.error(err.message);
}

onMounted(async () => {
  try {
    await Promise.all([dragons.fetchMeta(), items.fetchMeta()]);
  } catch (err) {
    toast.error(err.message);
  }
  dragons.fetchAll({ sort: 'name' });
  items.fetchAll({ sort: 'name' });
  orders.fetchAll();
  checkout.fetchCurrencies();
});

const ordersToHandle = computed(() => orders.all.filter((o) => o.status === 'Smuggling in progress').length);

function switchTab(name) {
  tab.value = name;
  editing.value = undefined;
}

function openForm(record = null) {
  formErrors.value = {};
  editing.value = record;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function save(payload) {
  saving.value = true;
  formErrors.value = {};
  try {
    if (editing.value) {
      await store.value.save(editing.value.id, payload);
      toast.success(`${payload.name} updated`);
    } else {
      await store.value.create(payload);
      toast.success(`${payload.name} added to the ${isDragonTab.value ? 'cages' : 'hideout'}`);
    }
    editing.value = undefined;
  } catch (err) {
    formErrors.value = err.details || {};
    await handleError(err);
  } finally {
    saving.value = false;
  }
}

async function remove(record) {
  if (!window.confirm(`Remove ${record.name} from the catalog?`)) return;
  try {
    await store.value.remove(record.id);
    toast.info(`${record.name} was removed`);
  } catch (err) {
    await handleError(err);
  }
}

async function changeStatus(order, status) {
  try {
    await orders.setStatus(order.id, status);
    toast.success('Order status updated');
  } catch (err) {
    await handleError(err);
  }
}

</script>

<template>
  <div class="container page">
    <header class="page-header head">
      <div>
        <h1>The smuggler's den</h1>
        <p>Ahoy, <strong>{{ auth.user?.displayName }}</strong>. Manage the cages, the hideout and the deliveries.</p>
      </div>
      <p v-if="ordersToHandle" class="todo">⛵ {{ ordersToHandle }} order{{ ordersToHandle === 1 ? '' : 's' }} waiting to ship</p>
    </header>

    <div class="tabs" role="tablist">
      <button role="tab" :aria-selected="tab === 'dragons'" :class="{ active: tab === 'dragons' }" @click="switchTab('dragons')">
        🐉 Dragons ({{ dragons.list.length }})
      </button>
      <button role="tab" :aria-selected="tab === 'goods'" :class="{ active: tab === 'goods' }" @click="switchTab('goods')">
        📦 Contraband ({{ items.list.length }})
      </button>
      <button role="tab" :aria-selected="tab === 'orders'" :class="{ active: tab === 'orders' }" @click="switchTab('orders')">
        📜 Orders ({{ orders.all.length }})
      </button>
    </div>

    <!-- DRAGONS & GOODS TABS -->
    <section v-if="tab !== 'orders'">
      <div v-if="editing !== undefined" class="panel form-panel">
        <h2 class="h3">{{ editing ? `Edit ${editing.name}` : isDragonTab ? 'New dragon' : 'New contraband item' }}</h2>
        <DragonForm
          v-if="isDragonTab"
          :dragon="editing"
          :classes="dragons.meta.classes || []"
          :danger-levels="dragons.meta.dangerLevels || []"
          :errors="formErrors"
          :saving="saving"
          @submit="save"
          @cancel="editing = undefined"
        />
        <ItemForm
          v-else
          :item="editing"
          :categories="items.meta.categories || []"
          :errors="formErrors"
          :saving="saving"
          @submit="save"
          @cancel="editing = undefined"
        />
      </div>
      <button v-else class="btn btn-primary add" @click="openForm()">
        + Add {{ isDragonTab ? 'a dragon' : 'an item' }}
      </button>

      <LoadingSpinner v-if="store.loading" />
      <p v-else-if="store.error" class="muted">{{ store.error }}</p>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">{{ isDragonTab ? 'Dragon' : 'Item' }}</th>
              <th scope="col">{{ isDragonTab ? 'Class' : 'Category' }}</th>
              <th scope="col">Price</th>
              <th scope="col">Stock</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in store.list" :key="p.id">
              <td>
                <div class="product-cell">
                  <DragonImage :src="p.imageUrl" :alt="p.name" :emoji="p.emoji" size="sm" />
                  <div>
                    <RouterLink :to="productPath(kind, p.id)" class="name">{{ p.name }}</RouterLink>
                    <div class="muted">{{ isDragonTab ? p.species : p.legality }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span v-if="isDragonTab" class="badge" :class="`class-${p.dragonClass}`">{{ p.dragonClass }}</span>
                <span v-else class="badge category">{{ p.category }}</span>
              </td>
              <td class="nowrap">{{ formatGold(p.price) }}</td>
              <td :class="{ out: p.stock === 0 }">{{ p.stock }}</td>
              <td class="row-actions">
                <button class="btn btn-ghost btn-sm" @click="openForm(p)">Edit</button>
                <button class="btn btn-danger btn-sm" @click="remove(p)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ORDERS TAB -->
    <section v-else>
      <LoadingSpinner v-if="orders.loading" />
      <p v-else-if="orders.error" class="muted">{{ orders.error }}</p>
      <p v-else-if="!orders.all.length" class="muted">No orders yet. Business is slow.</p>
      <div v-else class="orders">
        <article v-for="o in orders.all" :key="o.id" class="panel order">
          <div class="order-head">
            <div>
              <strong>{{ o.customerName }}</strong> → {{ o.island }}
              <span v-if="o.username" class="account-tag">🧔 @{{ o.username }}</span>
              <span v-else class="account-tag guest">guest</span>
              <div class="muted small">
                {{ formatDate(o.createdAt) }}
                <span v-if="o.card"> · card •••• {{ o.card.last4 }} ({{ o.card.holder }})</span>
              </div>
            </div>
            <OrderStatus :status="o.status" />
          </div>
          <p class="items">
            <span v-for="(i, idx) in o.items" :key="`${i.kind}:${i.productId}`">
              {{ i.quantity }} × {{ i.name }}<span v-if="idx < o.items.length - 1">, </span>
            </span>
          </p>
          <p v-if="o.note" class="note">“{{ o.note }}”</p>
          <div class="order-foot">
            <span>
              <span class="price">{{ currencyOf(o)?.icon }} {{ formatAmount(o.totalInCurrency ?? o.total, currencyOf(o)) }}</span>
              <span v-if="o.currency && o.currency !== 'gold'" class="faint small"> = {{ formatGold(o.total) }}</span>
            </span>
            <label class="status-select">
              <span class="sr-only">Status</span>
              <select class="input" :value="o.status" @change="changeStatus(o, $event.target.value)">
                <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
}
.tabs button {
  min-height: 44px;
  padding: 10px 18px;
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  color: var(--text-dim);
  font: 600 1rem var(--font-body);
  cursor: pointer;
  white-space: nowrap;
}
.tabs button.active { color: var(--ember-strong); border-bottom-color: var(--ember); }
.add { margin-bottom: 18px; }
.form-panel { margin-bottom: 24px; }
.h3 { font-size: 1.45rem; }

.table-wrap {
  position: relative; /* keeps the screen-reader-only header inside the scroll area */
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
.table {
  width: 100%;
  border-collapse: collapse;
  min-width: 620px;
}
.table th,
.table td {
  padding: 10px 14px;
  text-align: left;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
}
.table th {
  background: var(--bg-raised);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-dim);
}
.table tbody tr:hover { background: rgba(255, 255, 255, 0.02); }
.product-cell { display: flex; align-items: center; gap: 12px; }
.product-cell :deep(.dragon-image) { width: 52px; height: 52px; }
.name { font-weight: 700; color: var(--text); }
.category { color: var(--gold); }
.nowrap { white-space: nowrap; }
.out { color: var(--danger); font-weight: 700; }
.row-actions { text-align: right; white-space: nowrap; }
.row-actions .btn + .btn { margin-left: 8px; }

.orders { display: flex; flex-direction: column; gap: 14px; }
.order-head, .order-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.small { font-size: 0.88rem; }
.items { margin: 10px 0; }
.note { font-style: italic; color: var(--text-dim); }
.status-select .input { min-width: 220px; }
.todo {
  margin: 0;
  padding: 8px 14px;
  border: 1px solid var(--gold);
  border-radius: 999px;
  color: var(--gold);
  font-weight: 700;
}
.account-tag {
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(255, 122, 47, 0.12);
  color: var(--ember-strong);
  font-size: 0.85rem;
  font-weight: 700;
}
.account-tag.guest { background: var(--bg-raised); color: var(--text-faint); }
</style>
