import { profile } from "~/components/portfolio/profile";

export default defineNuxtPlugin(() => {
  if (import.meta.dev || location.origin !== new URL(profile.url).origin) return;

  const measurementId = "G-2ERFSK6X6Y";
  useHead({
    script: [
      {
        key: "google-analytics-config",
        textContent: `window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "${measurementId}");`,
      },
      {
        key: "google-analytics",
        src: `https://www.googletagmanager.com/gtag/js?id=${measurementId}`,
        async: true,
      },
    ],
  });
});
