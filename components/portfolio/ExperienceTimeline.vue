<script setup lang="ts">
import { currentRole, internships } from "./experience";
import RoleTimeline from "./RoleTimeline.vue";
import InlineDisclosure from "./InlineDisclosure.vue";

const roles = [currentRole, ...internships];
const recent = roles.slice(0, 8);
const earlier = roles.slice(recent.length);
</script>

<template>
  <div class="experience-heading">
    <h2 id="experience-heading">Experience</h2>
    <span class="role-count">{{ roles.length }} roles</span>
  </div>
  <RoleTimeline :roles="recent" />
  <InlineDisclosure
    v-if="earlier.length"
    :show-label="`Show all ${roles.length} roles`"
    hide-label="Show fewer roles"
  >
    <RoleTimeline :roles="earlier" />
  </InlineDisclosure>
</template>

<style scoped>
.experience-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem 1rem;
  margin-bottom: 1rem;
}
.experience-heading h2 {
  margin: 0;
}
.role-count {
  color: var(--muted);
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}
</style>
