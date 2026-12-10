<script setup>
// Visual preview of the Smuggler's Guild card, updated live while the customer types.
import { computed } from 'vue';

const props = defineProps({
  holder: { type: String, default: '' },
  number: { type: String, default: '' }, // digits typed so far, or "•••• •••• •••• 1234"
  expiry: { type: String, default: '' },
  flipped: { type: Boolean, default: false }, // show the back while typing the rune
  rune: { type: String, default: '' },
});

const shownNumber = computed(() => {
  const digits = props.number.replace(/[^\d•]/g, '').padEnd(16, '•').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
});
</script>

<template>
  <div class="scene" aria-hidden="true">
    <div class="card" :class="{ flipped }">
      <div class="face front">
        <div class="top">
          <span class="guild">Smuggler's Guild</span>
          <span class="emblem">🐉</span>
        </div>
        <div class="chip" />
        <div class="number">{{ shownNumber }}</div>
        <div class="bottom">
          <div>
            <span class="label">Card holder</span>
            <span class="value">{{ holder || 'YOUR ALIAS' }}</span>
          </div>
          <div>
            <span class="label">Valid thru</span>
            <span class="value">{{ expiry || 'MM/YY' }}</span>
          </div>
        </div>
      </div>
      <div class="face back">
        <div class="stripe" />
        <div class="rune-strip">
          <span class="label">Secret rune</span>
          <span class="rune">{{ rune ? rune.replace(/./g, 'ᚱ') : '•••' }}</span>
        </div>
        <p class="small">Property of the Smuggler's Guild. If found, burn it.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scene {
  width: 100%;
  max-width: 360px;
  aspect-ratio: 1.586;
  perspective: 1000px;
  margin: 0 auto 20px;
}
.card {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.6s;
  transform-style: preserve-3d;
}
.card.flipped { transform: rotateY(180deg); }
.face {
  position: absolute;
  inset: 0;
  padding: 18px 20px;
  border-radius: 14px;
  backface-visibility: hidden;
  color: #f6e7c8;
  background:
    radial-gradient(circle at 85% 15%, rgba(255, 154, 82, 0.45), transparent 40%),
    radial-gradient(circle at 10% 110%, rgba(196, 82, 26, 0.55), transparent 50%),
    linear-gradient(135deg, #2b211a, #120d0a);
  border: 1px solid rgba(255, 154, 82, 0.35);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.55);
  display: flex;
  flex-direction: column;
}
.top { display: flex; justify-content: space-between; align-items: center; }
.guild { font-family: var(--font-display); font-size: 1.35rem; }
.emblem { font-size: 1.6rem; }
.chip {
  width: 44px;
  height: 32px;
  margin: 14px 0 10px;
  border-radius: 6px;
  background: linear-gradient(135deg, #e6b84a, #8a6a22);
}
.number {
  font-family: 'Courier New', monospace;
  font-size: clamp(1.05rem, 4.6vw, 1.35rem);
  letter-spacing: 0.12em;
  white-space: nowrap;
}
.bottom {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.bottom > div { display: flex; flex-direction: column; min-width: 0; }
.label { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.12em; opacity: 0.7; }
.value {
  font-weight: 700;
  text-transform: uppercase;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.back { transform: rotateY(180deg); padding: 18px 0; }
.stripe { height: 40px; background: #050403; margin-top: 4px; }
.rune-strip {
  margin: 18px 20px 0;
  padding: 8px 12px;
  background: #efe3c8;
  color: #1a0d05;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.rune-strip .label { opacity: 0.6; }
.rune { font-size: 1.2rem; font-weight: 700; letter-spacing: 0.2em; }
.small { margin: auto 20px 0; font-size: 0.75rem; opacity: 0.7; }
</style>
