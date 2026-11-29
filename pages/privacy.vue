<script setup lang="ts">
import { profile } from "~/components/portfolio/profile";

useHead({
  htmlAttrs: { lang: "en" },
  title: `Privacy | ${profile.givenName} ${profile.familyName}`,
  link: [{ rel: "canonical", href: new URL("/privacy", profile.url).href }],
});
</script>

<template>
  <main class="mx-auto max-w-2xl space-y-5 px-6 py-12 text-slate-300">
    <a href="/" class="text-sm text-emerald-300 underline underline-offset-2">Back to portfolio</a>
    <h1 class="text-3xl font-semibold text-slate-100">Privacy</h1>
    <p>
      I use Google Analytics to understand how people find and use shion.dev. Google Analytics uses
      cookies to recognize returning browsers and receives information such as page URLs, scrolls,
      and outbound link clicks.
      <a
        href="https://policies.google.com/technologies/partner-sites"
        class="text-emerald-300 underline"
        >How Google uses this data</a
      >
    </p>
    <p>
      I also use Cloudflare Web Analytics to measure visits and page performance.
      <a href="https://developers.cloudflare.com/web-analytics/" class="text-emerald-300 underline"
        >About Cloudflare Web Analytics</a
      >
    </p>
  </main>
</template>
