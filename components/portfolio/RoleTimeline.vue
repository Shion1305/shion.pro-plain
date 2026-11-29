<script setup lang="ts">
import { describeTenure, type Role } from "./experience";
const props = defineProps<{ roles: Role[] }>();
const currentMonth = useState("tenure-month", () => new Date().toISOString().slice(0, 7));
const entries = computed(() =>
  props.roles.map((role) => ({ ...role, ...describeTenure(role, currentMonth.value) })),
);
</script>

<template>
  <ol class="role-timeline">
    <li v-for="entry in entries" :key="entry.company + entry.start">
      <span class="company-logo" :data-surface="entry.logoSurface"
        ><img :src="entry.logo" alt="" width="38" height="38"
      /></span>
      <div>
        <h3>{{ entry.company }}</h3>
        <p>
          {{ entry.role }}<template v-if="entry.team"> · {{ entry.team }}</template>
        </p>
        <small
          >{{ entry.period }} <span class="tenure">· {{ entry.duration }}</span></small
        >
      </div>
    </li>
  </ol>
</template>

<style scoped>
.role-timeline li {
  position: relative;
  display: grid;
  grid-template-columns: 0.45rem 3.65rem minmax(0, 1fr);
  column-gap: clamp(0.6rem, 1vw, 0.9rem);
  align-items: start;
}
.role-timeline li:not(:last-child),
.role-timeline:has(+ details[open]) > li:last-child {
  padding-bottom: 1.05rem;
}
.role-timeline li:not(:last-child)::before,
.role-timeline:has(+ details[open]) > li:last-child::before {
  content: "";
  position: absolute;
  left: 0.2rem;
  top: 0.77rem;
  bottom: -0.77rem;
  width: 1px;
  background: var(--line);
}
.role-timeline li::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0.55rem;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: #6f9394;
}
.tenure {
  white-space: nowrap;
}
.company-logo {
  grid-column: 2;
  display: grid;
  place-items: center;
  height: 2.65rem;
}
.company-logo img {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 2.55rem;
  border-radius: 2px;
  object-fit: contain;
}
.company-logo[data-surface="light"] img {
  padding: 0.15rem;
  background: white;
}
.company-logo[data-surface="monochrome"] img {
  max-height: 1.92rem;
  filter: invert(1);
}
.role-timeline p {
  color: #cbd5e1;
}
</style>
