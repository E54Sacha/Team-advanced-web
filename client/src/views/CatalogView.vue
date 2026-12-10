<script setup>
// Catalog: the filters live in the URL (?search=&class=&sort=&inStock=)
// so a filtered list can be bookmarked, shared, and the Back button works.
import { ref, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDragonsStore } from '@/stores/dragons';
import DragonCard from '@/components/DragonCard.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import EmptyState from '@/components/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const dragons = useDragonsStore();

const search = ref(route.query.search || '');
const sortLabels = {
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name (A–Z)',
  danger: 'Most dangerous',
};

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
  timer = setTimeout(() => setQuery({ search: value.trim() }), 300);
});

// Whenever the URL query changes, reload the list from the server.
watch(
  () => route.query,
  (q) => {
    if (route.name !== 'catalog') return;
    search.value = q.search || '';
    dragons.fetchAll({ search: q.search, class: q.class, sort: q.sort, inStock: q.inStock });
  },
  { immediate: true },
);

onMounted(() => dragons.fetchMeta().catch(() => {}));

function resetFilters() {
  search.value = '';
  router.replace({ query: {} });
}
</script>

<template>
  <div class="container page">
    <header class="page-header">
      <h1>The cages</h1>
      <p>Every dragon currently held in our secret pens. Stock is limited — the Dragon Riders keep freeing them.</p>
    </header>

    <form class="filters panel" role="search" @submit.prevent>
      <div class="field grow">
        <label for="search">Search</label>
        <input id="search" v-model="search" class="input" type="search" placeholder="Night Fury, Berk, acid…" />
      </div>
      <div class="field">
        <label for="class">Class</label>
        <select
          id="class"
          class="input"
          :value="route.query.class || 'all'"
          @change="setQuery({ class: $event.target.value })"
        >
          <option value="all">All classes</option>
          <option v-for="c in dragons.meta.classes" :key="c" :value="c">{{ c }}</option>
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

    <p v-if="!dragons.loading && !dragons.error" class="count muted">
      {{ dragons.list.length }} dragon{{ dragons.list.length === 1 ? '' : 's' }} found
    </p>

    <LoadingSpinner v-if="dragons.loading" />
    <EmptyState v-else-if="dragons.error" icon="⛈️" title="The market is closed">
      {{ dragons.error }}
    </EmptyState>
    <EmptyState v-else-if="!dragons.list.length" icon="🕳️" title="No dragon matches">
      Try another search or class.
      <template #actions>
        <button class="btn btn-ghost" @click="resetFilters">Reset filters</button>
      </template>
    </EmptyState>
    <div v-else class="grid">
      <DragonCard v-for="d in dragons.list" :key="d.id" :dragon="d" />
    </div>
  </div>
</template>

<style scoped>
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
