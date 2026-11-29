<script setup lang="ts">
import type { Achievement } from "./achievements";
defineProps<{ results: Achievement[] }>();
</script>

<template>
  <ul class="result-list">
    <li v-for="entry in results" :key="entry.event">
      <p class="entry-meta">{{ entry.date }} {{ entry.year }} · {{ entry.team }}</p>
      <h3>
        <a :href="entry.source">{{ entry.event }}</a>
      </h3>
      <p>{{ entry.result }}</p>
    </li>
  </ul>
</template>

<style scoped>
.result-list {
  max-width: 48rem;
}
.result-list li + li {
  margin-top: 0.85rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--line);
}
.result-list h3 {
  margin: 0.13rem 0;
}
.result-list p {
  color: #cbd5e1;
}
</style>
