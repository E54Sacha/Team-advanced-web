<script setup>
// Dealer den (admin): manage the dragons (CRUD) and update order statuses.
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useDragonsStore } from '@/stores/dragons';
import { useOrdersStore } from '@/stores/orders';
import { useToastStore } from '@/stores/toast';
import { formatGold, formatDate, PAYMENT_LABELS } from '@/utils/format';
import DragonForm from '@/components/DragonForm.vue';
import DragonImage from '@/components/DragonImage.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import OrderStatus from '@/components/OrderStatus.vue';

const auth = useAuthStore();
const dragons = useDragonsStore();
const orders = useOrdersStore();
const toast = useToastStore();
const router = useRouter();

const tab = ref('dragons');
const editing = ref(undefined); // undefined = closed, null = new dragon, object = edit
const formErrors = ref({});
const saving = ref(false);
const STATUSES = ['Smuggling in progress', 'Shipped by night', 'Delivered', 'Seized by Berk'];

// If the server restarted, our token is gone: send the dealer back to the login page.
async function handleError(err) {
  if (err.status === 401) {
    await auth.logout();
    toast.error('Session expired, please log in again.');
    router.push({ name: 'login', query: { redirect: '/dealer' } });
    return;
  }
  toast.error(err.message);
}

onMounted(async () => {
  try {
    await dragons.fetchMeta();
  } catch (err) {
    toast.error(err.message);
  }
  dragons.fetchAll({ sort: 'name' });
  orders.fetchAll();
});

function openForm(dragon = null) {
  formErrors.value = {};
  editing.value = dragon;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function save(payload) {
  saving.value = true;
  formErrors.value = {};
  try {
    if (editing.value) {
      await dragons.save(editing.value.id, payload);
      toast.success(`${payload.name} updated`);
    } else {
      await dragons.create(payload);
      toast.success(`${payload.name} added to the cages`);
    }
    editing.value = undefined;
  } catch (err) {
    formErrors.value = err.details || {};
    await handleError(err);
  } finally {
    saving.value = false;
  }
}

async function remove(dragon) {
  if (!window.confirm(`Release ${dragon.name} (${dragon.species}) from the catalog?`)) return;
  try {
    await dragons.remove(dragon.id);
    toast.info(`${dragon.name} was released into the wild`);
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

async function logout() {
  await auth.logout();
  toast.info('You left the den.');
  router.push('/');
}
</script>

<template>
  <div class="container page">
    <header class="page-header head">
      <div>
        <h1>The dealer's den</h1>
        <p>Logged in as <strong>{{ auth.dealer || 'dealer' }}</strong>. Manage the cages and the deliveries.</p>
      </div>
      <button class="btn btn-ghost" @click="logout">Log out</button>
    </header>

    <div class="tabs" role="tablist">
      <button role="tab" :aria-selected="tab === 'dragons'" :class="{ active: tab === 'dragons' }" @click="tab = 'dragons'">
        🐉 Dragons ({{ dragons.list.length }})
      </button>
      <button role="tab" :aria-selected="tab === 'orders'" :class="{ active: tab === 'orders' }" @click="tab = 'orders'">
        📜 Orders ({{ orders.all.length }})
      </button>
    </div>

    <!-- DRAGONS TAB -->
    <section v-if="tab === 'dragons'">
      <div v-if="editing !== undefined" class="panel form-panel">
        <h2 class="h3">{{ editing ? `Edit ${editing.name}` : 'New dragon' }}</h2>
        <DragonForm
          :dragon="editing"
          :classes="dragons.meta.classes"
          :danger-levels="dragons.meta.dangerLevels"
          :errors="formErrors"
          :saving="saving"
          @submit="save"
          @cancel="editing = undefined"
        />
      </div>
      <button v-else class="btn btn-primary add" @click="openForm()">+ Add a dragon</button>

      <LoadingSpinner v-if="dragons.loading" />
      <p v-else-if="dragons.error" class="muted">{{ dragons.error }}</p>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Dragon</th>
              <th scope="col">Class</th>
              <th scope="col">Price</th>
              <th scope="col">Stock</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in dragons.list" :key="d.id">
              <td>
                <div class="dragon-cell">
                  <DragonImage :src="d.imageUrl" :alt="d.species" :emoji="d.emoji" size="sm" />
                  <div>
                    <RouterLink :to="`/dragons/${d.id}`" class="name">{{ d.name }}</RouterLink>
                    <div class="muted">{{ d.species }}</div>
                  </div>
                </div>
              </td>
              <td><span class="badge" :class="`class-${d.dragonClass}`">{{ d.dragonClass }}</span></td>
              <td class="nowrap">{{ formatGold(d.price) }}</td>
              <td :class="{ out: d.stock === 0 }">{{ d.stock }}</td>
              <td class="row-actions">
                <button class="btn btn-ghost btn-sm" @click="openForm(d)">Edit</button>
                <button class="btn btn-danger btn-sm" @click="remove(d)">Delete</button>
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
              <div class="muted small">{{ formatDate(o.createdAt) }} · {{ PAYMENT_LABELS[o.payment] }}</div>
            </div>
            <OrderStatus :status="o.status" />
          </div>
          <p class="items">
            <span v-for="(i, idx) in o.items" :key="i.dragonId">
              {{ i.quantity }} × {{ i.name }}<span v-if="idx < o.items.length - 1">, </span>
            </span>
          </p>
          <p v-if="o.note" class="note">“{{ o.note }}”</p>
          <div class="order-foot">
            <span class="price">{{ formatGold(o.total) }}</span>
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
}
.tabs button.active { color: var(--ember-strong); border-bottom-color: var(--ember); }
.add { margin-bottom: 18px; }
.form-panel { margin-bottom: 24px; }
.h3 { font-size: 1.45rem; }

.table-wrap {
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
.dragon-cell { display: flex; align-items: center; gap: 12px; }
.dragon-cell :deep(.dragon-image) { width: 52px; height: 52px; }
.name { font-weight: 700; color: var(--text); }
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
</style>
