<script setup>
// Shows the dragon picture, or a big emoji if there is no image or the link is broken.
import { ref, watch } from 'vue';

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, required: true },
  emoji: { type: String, default: '🐉' },
  size: { type: String, default: 'md' }, // sm | md | lg
});

const failed = ref(false);
watch(() => props.src, () => { failed.value = false; });
</script>

<template>
  <div class="dragon-image" :class="size">
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt"
      loading="lazy"
      referrerpolicy="no-referrer"
      @error="failed = true"
    />
    <span v-else class="fallback" role="img" :aria-label="alt">{{ emoji || '🐉' }}</span>
  </div>
</template>

<style scoped>
.dragon-image {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 60%, rgba(255, 122, 47, 0.18), transparent 65%),
    linear-gradient(180deg, #1d1a17, #141210);
  border-radius: var(--radius-sm);
}
.dragon-image.sm { width: 72px; height: 72px; flex-shrink: 0; }
.dragon-image.md { width: 100%; aspect-ratio: 4 / 3; }
.dragon-image.lg { width: 100%; aspect-ratio: 1 / 1; border-radius: var(--radius); }

img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 6%;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.6));
}
.fallback { font-size: 3.5rem; }
.sm .fallback { font-size: 2rem; }
.lg .fallback { font-size: 7rem; }
</style>
