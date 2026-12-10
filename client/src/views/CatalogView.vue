<script setup>
// Catalog of dragons (/dragons) or contraband goods (/goods).
// The filters live in the URL (?search=&class=|category=&sort=&inStock=)
// so a filtered list can be bookmarked, shared, and the Back button works.
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDragonsStore } from '@/stores/dragons';
import { useItemsStore } from '@/stores/items';
import ProductCard from '@/components/ProductCard.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import EmptyState from '@/components/EmptyState.vue';

const props = defineProps({
  kind: { type: String, required: true }, // 'dragon' | 'item'
});

const route = useRoute();
const router = useRouter();
const dragons = useDragonsStore();
const items = useItemsStore();

const isDragon = computed(() => props.kind === 'dragon');
const store = computed(() => (isDragon.value ? dragons : items));
// Dragons are filtered by class, goods by category.
const filterParam = computed(() => (isDragon.value ? 'class' : 'category'));
const filterOptions = computed(() => (isDragon.value ? store.value.meta.classes : store.value.meta.categories) || []);

const text = computed(() => (isDragon.value
  ? {
    title: 'The cages',
    intro: 'Every dragon currently held in our secret pens. Stock is limited — the Dragon Riders keep freeing them.',
    placeholder: 'Night Fury, Berk, acid…',
    filterLabel: 'Class',
    allLabel: 'All classes',
    noun: 'dragon',
  }
  : {
    title: 'Contraband goods',
    intro: 'Gronckle iron, dragon root and a few of Hiccup\'s inventions that "fell off a ship". Everything a smuggler needs.',
    placeholder: 'Gronckle iron, sword, Dragon Eye…',
    filterLabel: 'Category',
    allLabel: 'All categories',
    noun: 'item',
  }));

const sortLabels = computed(() => {
  const labels = {
    'price-asc': 'Price: low to high',
    'price-desc': 'Price: high to low',
    name: 'Name (A–Z)',
  };
  if (isDragon.value) labels.danger = 'Most dangerous';
  return labels;
});

const search = ref(route.query.search || '');

function setQuery(patch) {
  const query = { ...route.query, ...patch };
  for (const key of Object.keys(query)) {
    if (query[key] === '' || query[key] === 'all' || query[key] === false || query[key] === undefined) delete query[key];
  }
  router.replace({ query });
}

// Debounce typing so we don't call the API on every key press.
let timer;
watch(search, (value) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if ((route.query.search || '') !== value.trim()) setQuery({ search: value.trim() });
  }, 300);
});

// Reload from the server whenever the tab (kind) or the URL query changes.
watch(
  () => [props.kind, route.query],
  () => {
    if (route.name !== 'catalog' && route.name !== 'goods') return;
    const q = route.query;
    search.value = q.search || '';
    store.value.fetchMeta().catch(() => {});
    store.value.fetchAll({
      search: q.search,
      [filterParam.value]: q[filterParam.value],
      sort: q.sort,
      inStock: q.inStock,
    });
  },
  { immediate: true },
);

function resetFilters() {
  search.value = '';
  router.replace({ query: {} });
}
</script>

<template>
  <div class="container page">
    <nav class="tabs" aria-label="Catalog">
      <RouterLink to="/dragons" :class="{ active: isDragon }">🐉 Dragons</RouterLink>
      <RouterLink to="/goods" :class="{ active: !isDragon }">📦 Contraband goods</RouterLink>
    </nav>

    <header class="page-header">
      <h1>{{ text.title }}</h1>
      <p>{{ text.intro }}</p>
    </header>

    <form class="filters panel" role="search" @submit.prevent>
      <div class="field grow">
        <label for="search">Search</label>
        <input id="search" v-model="search" class="input" type="search" :placeholder="text.placeholder" />
      </div>
      <div class="field">
        <label for="filter">{{ text.filterLabel }}</label>
        <select
          id="filter"
          class="input"
          :value="route.query[filterParam] || 'all'"
          @change="setQuery({ [filterParam]: $event.target.value })"
        >
          <option value="all">{{ text.allLabel }}</option>
          <option v-for="option in filterOptions" :key="option" :value="option">{{ option }}</option>
        </select>
      </div>
      <div class="field">
        <label for="sort">Sort by</label>
        <select id="sort" class="input" :value="route.query.sort || ''" @change="setQuery({ sort: $event.target.value })">
          <option value="">Featured</option>
          <option v-for="(label, key) in sortLabels" :key="key" :value="key">{{ label }}</option>
        </select>
      </div>
      <label class="check">
        <input
          type="checkbox"
          :checked="route.query.inStock === 'true'"
          @change="setQuery({ inStock: $event.target.checked ? 'true' : '' })"
        />
        In stock only
      </label>
    </form>

    <p v-if="!store.loading && !store.error" class="count muted">
      {{ store.list.length }} {{ text.noun }}{{ store.list.length === 1 ? '' : 's' }} found
    </p>

    <LoadingSpinner v-if="store.loading" />
    <EmptyState v-else-if="store.error" icon="⛈️" title="The market is closed">
      {{ store.error }}
    </EmptyState>
    <EmptyState v-else-if="!store.list.length" icon="🕳️" :title="`No ${text.noun} matches`">
      Try another search or filter.
      <template #actions>
        <button class="btn btn-ghost" @click="resetFilters">Reset filters</button>
      </template>
    </EmptyState>
    <div v-else class="grid">
      <ProductCard v-for="p in store.list" :key="p.id" :product="p" :kind="kind" />
    </div>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
}
.tabs a {
  padding: 10px 18px;
  border-bottom: 3px solid transparent;
  color: var(--text-dim);
  font-weight: 700;
  white-space: nowrap;
  text-decoration: none;
}
.tabs a:hover { color: var(--text); }
.tabs a.active { color: var(--ember-strong); border-bottom-color: var(--ember); }

.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 18px;
  padding: 18px 20px;
}
.filters .field { margin: 0; min-width: 170px; }
.filters .grow { flex: 1 1 240px; }
.check {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font-weight: 600;
  cursor: pointer;
}
.check input { width: 18px; height: 18px; accent-color: var(--ember); }
.count { margin-bottom: 14px; }

@media (max-width: 600px) {
  .filters .field { min-width: 100%; }
}
</style>
