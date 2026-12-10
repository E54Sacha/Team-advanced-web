<script setup>
import EmptyState from '@/components/EmptyState.vue';
</script>

<template>
  <div class="container page">
    <EmptyState icon="🌫️" title="Lost in the fog">
      This page doesn't exist — or the Dragon Riders burned it down.
      <template #actions>
        <RouterLink to="/" class="btn btn-primary">Back to the market</RouterLink>
        <RouterLink to="/dragons" class="btn btn-ghost">Browse dragons</RouterLink>
      </template>
    </EmptyState>
  </div>
</template>
