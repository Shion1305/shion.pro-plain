<script setup lang="ts">
import SectionNavigation from "~/components/portfolio/SectionNavigation.vue";
import ExperienceTimeline from "~/components/portfolio/ExperienceTimeline.vue";
import InlineDisclosure from "~/components/portfolio/InlineDisclosure.vue";
import ResultList from "~/components/portfolio/ResultList.vue";
import { achievements, featuredAchievements } from "~/components/portfolio/achievements";
import { currentRole } from "~/components/portfolio/experience";
import { profile, socialProfiles } from "~/components/portfolio/profile";

const archive = achievements.filter((entry) => !featuredAchievements.includes(entry));
const recentResults = archive.slice(0, 3);
const earlierResults = archive.slice(3);

const canonicalUrl = profile.url;
const name = `${profile.givenName} ${profile.familyName}`;
const shareTitle = `${name} / ${profile.japaneseName}`;
const title = `${shareTitle} | ${profile.tagline}`;
const description = `${currentRole.role} @ ${currentRole.company} (${currentRole.team}) / Focused on DevSecOps / OSS enthusiast`;

useHead({
  htmlAttrs: { lang: "en" },
  title,
  link: [{ rel: "canonical", href: canonicalUrl }],
  meta: [
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: canonicalUrl },
    { property: "og:title", content: shareTitle },
    { property: "og:description", content: description },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: shareTitle },
    { name: "twitter:description", content: description },
  ],
  script: [
    {
      type: "application/ld+json",
      textContent: {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "@id": canonicalUrl,
        url: canonicalUrl,
        name: title,
        inLanguage: "en",
        mainEntity: {
          "@type": "Person",
          "@id": `${canonicalUrl}#profile`,
          name,
          alternateName: [profile.japaneseName, "Shion1305"],
          url: canonicalUrl,
          jobTitle: currentRole.role,
          worksFor: { "@type": "Organization", name: currentRole.company },
          knowsAbout: ["DevSecOps", "Platform engineering", "Infrastructure", "Security"],
          sameAs: Object.values(socialProfiles),
        },
      },
    },
  ],
});
</script>

<template>
  <main class="portfolio">
    <section id="profile" aria-labelledby="profile-name">
      <ProfileIntro />
      <ProfileLinks class="mt-[1.1rem]" />
    </section>
    <SectionNavigation />
    <section id="overview" aria-label="Experience and achievements">
      <section id="experience" aria-labelledby="experience-heading"><ExperienceTimeline /></section>
      <div id="achievements">
        <section aria-labelledby="achievements-heading">
          <h2 id="achievements-heading">Achievements</h2>
          <article v-for="entry in featuredAchievements" :key="entry.event" class="award">
            <p class="category">
              {{ entry.category === "CTF" ? "Capture the flag" : entry.category }} ·
              {{ entry.year }}
            </p>
            <h3>
              <a :href="entry.source">{{ entry.headline ?? entry.result }}</a>
            </h3>
            <p>{{ entry.event }}</p>
            <p class="entry-meta">
              <a
                v-if="entry.teamSource"
                :href="entry.teamSource"
                class="underline decoration-slate-500 underline-offset-2 hover:text-emerald-300"
              >
                {{ entry.team }}
              </a>
              <span v-else>{{ entry.team }}</span>
              <span v-if="entry.awardDetail"> · {{ entry.awardDetail }}</span>
            </p>
          </article>
        </section>
        <section id="results" aria-labelledby="results-heading">
          <h2 id="results-heading">Competition results</h2>
          <ResultList :results="recentResults" />
          <InlineDisclosure
            v-if="earlierResults.length"
            :show-label="`Show ${earlierResults.length} more results`"
            hide-label="Show fewer results"
          >
            <ResultList class="earlier-results" :results="earlierResults" />
          </InlineDisclosure>
        </section>
      </div>
    </section>
    <footer class="px-[var(--page-edge)] pb-6 text-sm text-slate-400">
      <a
        href="/privacy"
        rel="privacy-policy"
        class="underline underline-offset-2 hover:text-emerald-300"
      >
        Privacy
      </a>
    </footer>
  </main>
</template>

<style scoped src="~/assets/portfolio.css"></style>
