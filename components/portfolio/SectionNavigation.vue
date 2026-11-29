<script setup lang="ts">
const links = [
  { id: "profile", label: "Profile" },
  { id: "overview", label: "Experience" },
  { id: "achievements", label: "Achievements" },
];
const navigation = ref<HTMLElement | null>(null);
const active = ref("profile");
let animationFrame = 0;
let mobile: MediaQueryList | undefined;
let observer: ResizeObserver | undefined;

function syncSection() {
  animationFrame = 0;
  if (!navigation.value) return;
  const readingLine = navigation.value.offsetHeight + 2;
  const atPageEnd =
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = "profile";
  for (const { id } of links) {
    const bounds = document.getElementById(id)?.getBoundingClientRect();
    if (!bounds || bounds.bottom <= readingLine) continue;
    if (
      bounds.top <= readingLine ||
      (id === "achievements" && atPageEnd && bounds.top < window.innerHeight)
    ) {
      current = id;
    }
  }
  active.value = current;
}

function scheduleSync() {
  if (!animationFrame) animationFrame = requestAnimationFrame(syncSection);
}

function stopTracking() {
  window.removeEventListener("scroll", scheduleSync);
  window.removeEventListener("resize", scheduleSync);
  observer?.disconnect();
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
}

function updateTracking() {
  if (!mobile?.matches) {
    stopTracking();
    return;
  }
  syncSection();
  window.addEventListener("scroll", scheduleSync, { passive: true });
  window.addEventListener("resize", scheduleSync);
  observer?.observe(document.body);
}

onMounted(() => {
  mobile = window.matchMedia("(max-width: 767px)");
  observer = new ResizeObserver(scheduleSync);
  mobile.addEventListener("change", updateTracking);
  updateTracking();
});
onBeforeUnmount(() => {
  mobile?.removeEventListener("change", updateTracking);
  stopTracking();
});
</script>

<template>
  <nav ref="navigation" class="section-navigation" aria-label="Page sections">
    <a
      v-for="link in links"
      :key="link.id"
      :href="`#${link.id}`"
      :aria-current="active === link.id ? 'location' : undefined"
    >
      {{ link.label }}
    </a>
  </nav>
</template>

<style scoped>
.section-navigation {
  position: sticky;
  top: 0;
  z-index: 4;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 0.1rem;
  border-block: 1px solid var(--line);
  background: rgb(9 17 28 / 94%);
  backdrop-filter: blur(18px);
}
.section-navigation a {
  display: flex;
  align-items: center;
  min-height: var(--nav-height);
  padding-inline: 0.12rem;
  color: #cbd5e1;
  font-size: 0.98rem;
}
.section-navigation a:hover {
  color: #fff;
}
.section-navigation a[aria-current="location"] {
  color: #6ee7b7;
  box-shadow: inset 0 -2px var(--accent);
}
@media (max-width: 767px) {
  .section-navigation {
    display: flex;
  }
}
</style>
