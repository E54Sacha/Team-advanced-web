<script setup>
import { computed, onMounted } from 'vue';
import { useDragonsStore } from '@/stores/dragons';
import { useItemsStore } from '@/stores/items';
import ProductCard from '@/components/ProductCard.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';

const dragons = useDragonsStore();
const items = useItemsStore();

// "Contraband of the week": the 4 priciest goods still in stock.
const featuredGoods = computed(() =>
  [...items.list]
    .filter((i) => i.stock > 0)
    .sort((a, b) => b.price - a.price)
    .slice(0, 4));

// "Rare catch" section: the most dangerous dragons still in stock.
const featured = computed(() =>
  [...dragons.list]
    .filter((d) => d.stock > 0)
    .sort((a, b) => b.price - a.price)
    .slice(0, 4));

const classes = [
  { name: 'Strike', icon: '⚡', text: 'Fast, smart, deadly accurate.' },
  { name: 'Stoker', icon: '🔥', text: 'Hot-headed fire breathers.' },
  { name: 'Boulder', icon: '🪨', text: 'Rock eaters with thick hides.' },
  { name: 'Tidal', icon: '🌊', text: 'Kings and queens of the sea.' },
  { name: 'Mystery', icon: '🌀', text: 'Sneaky and unpredictable.' },
  { name: 'Sharp', icon: '🗡️', text: 'Proud, spiky, razor-winged.' },
  { name: 'Tracker', icon: '👃', text: 'Will find anything, anywhere.' },
  { name: 'Fear', icon: '☠️', text: 'Nightmares that hunt in packs.' },
];

// Always reload so stock numbers are fresh after an order.
onMounted(() => {
  dragons.fetchAll();
  items.fetchAll();
});
</script>

<template>
  <div>
    <section class="hero">
      <div class="container hero-inner">
        <p class="eyebrow">Whispered about in every tavern of the Archipelago</p>
        <h1>The finest dragons.<br /><span>No questions asked.</span></h1>
        <p class="lead">
          Freshly "acquired" from Dragon Island, Berk's coves and the edge of the Hidden World.
          Pay in gold, fish or stolen axes. Delivery by night, far from the Dragon Riders' eyes.
        </p>
        <div class="hero-actions">
          <RouterLink to="/dragons" class="btn btn-primary">Browse the cages</RouterLink>
          <RouterLink to="/dragons?sort=danger" class="btn btn-ghost">Most dangerous first</RouterLink>
        </div>
      </div>
    </section>

    <section class="container section">
      <div class="section-head">
        <h2>Rare catches</h2>
        <RouterLink to="/dragons">See all dragons →</RouterLink>
      </div>
      <LoadingSpinner v-if="dragons.loading && !featured.length" />
      <p v-else-if="dragons.error" class="muted">{{ dragons.error }}</p>
      <div v-else class="grid">
        <ProductCard v-for="d in featured" :key="d.id" :product="d" kind="dragon" />
      </div>
    </section>

    <section class="container section">
      <div class="section-head">
        <h2>Contraband of the week</h2>
        <RouterLink to="/goods">All contraband →</RouterLink>
      </div>
      <p class="muted">Gronckle iron, dragon root and a few of Hiccup's inventions that "fell off a ship".</p>
      <LoadingSpinner v-if="items.loading && !featuredGoods.length" text="Opening the crates…" />
      <p v-else-if="items.error" class="muted">{{ items.error }}</p>
      <div v-else class="grid">
        <ProductCard v-for="i in featuredGoods" :key="i.id" :product="i" kind="item" />
      </div>
    </section>

    <section class="container section">
      <h2>Shop by class</h2>
      <div class="classes">
        <RouterLink
          v-for="c in classes"
          :key="c.name"
          :to="{ path: '/dragons', query: { class: c.name } }"
          class="class-tile"
          :class="`class-${c.name}`"
        >
          <span class="class-icon" aria-hidden="true">{{ c.icon }}</span>
          <strong>{{ c.name }}</strong>
          <span class="class-text">{{ c.text }}</span>
        </RouterLink>
      </div>
    </section>

    <section class="container section">
      <div class="steps">
        <div class="step panel">
          <span class="step-num">1</span>
          <h3>Pick your beast</h3>
          <p class="muted">Filter by class, danger and price. Every dragon comes with a (mostly) honest description.</p>
        </div>
        <div class="step panel">
          <span class="step-num">2</span>
          <h3>Pay discreetly</h3>
          <p class="muted">Gold, fish, yak furs, Gronckle iron or dragon scales, with a Smuggler's Guild card. No real names needed.</p>
        </div>
        <div class="step panel">
          <span class="step-num">3</span>
          <h3>Night delivery</h3>
          <p class="muted">Track your order in "My orders" until your dragon lands on your island.</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  padding: clamp(56px, 10vw, 110px) 0 clamp(48px, 8vw, 90px);
  border-bottom: 1px solid var(--line);
  background:
    radial-gradient(circle at 80% 30%, rgba(255, 122, 47, 0.22), transparent 45%),
    radial-gradient(circle at 10% 90%, rgba(196, 82, 26, 0.15), transparent 40%);
  overflow: hidden;
}
.hero::after {
  /* faint dragon silhouette in the background */
  content: '🐉';
  position: absolute;
  right: -2%;
  bottom: -18%;
  font-size: clamp(14rem, 30vw, 26rem);
  opacity: 0.06;
  pointer-events: none;
  transform: rotate(-12deg);
}
.hero-inner { position: relative; z-index: 1; }
.eyebrow {
  color: var(--ember);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-size: 0.85rem;
  font-weight: 700;
}
.hero h1 span { color: var(--ember); }
.lead {
  max-width: 56ch;
  color: var(--text-dim);
  font-size: 1.15rem;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.section { padding-top: 56px; }
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.classes {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
}
.class-tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 18px;
  background: var(--bg-card);
  border: 1px solid var(--line);
  border-left: 4px solid currentColor;
  border-radius: var(--radius);
  text-decoration: none;
  transition: background 0.15s, transform 0.15s;
}
.class-tile:hover {
  background: var(--bg-raised);
  transform: translateY(-2px);
  text-decoration: none;
}
.class-tile strong { font-family: var(--font-display); font-size: 1.4rem; font-weight: 400; }
.class-icon { font-size: 1.6rem; }
.class-text { color: var(--text-dim); font-size: 0.95rem; }

.steps {
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}
.step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-bottom: 10px;
  border-radius: 50%;
  background: var(--ember);
  color: #1a0d05;
  font-weight: 700;
}
.step p { margin: 0; }
</style>
