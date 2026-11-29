<script setup lang="ts">
import { profile } from "~/components/portfolio/profile";

// Start with the server-rendered HTML, including on a cold visit.
onPrehydrate(() => {
  const stage = document.querySelector<HTMLElement>(".greeting-intro");
  const header = document.querySelector<HTMLElement>(".profile-greeting");
  const overview = stage?.closest(".portfolio")?.querySelector<HTMLElement>("#overview");
  const card = stage?.querySelector<HTMLElement>(".intro-card");
  const openingHello = card?.querySelector<HTMLElement>(".intro-hello");
  const openingName = card?.querySelector<HTMLElement>(".intro-name");
  const hello = header?.querySelector<HTMLElement>(".hello-word");
  const name = header?.querySelector<HTMLElement>(".first-name");
  if (!stage || !header || !card || !openingHello || !openingName || !hello || !name) return;

  const centerY = (box: DOMRect) => box.top + box.height / 2;
  const fontSize = (element: HTMLElement) => parseFloat(getComputedStyle(element).fontSize);
  const align = () => {
    // Measure the centered layout and the resting header, independently of the moving layer.
    const frame = card.getBoundingClientRect();
    const fromHello = openingHello.getBoundingClientRect();
    const fromName = openingName.getBoundingClientRect();
    const to = header.getBoundingClientRect();
    const dx = fromHello.left - to.left - hello.offsetLeft;
    const dy = centerY(fromHello) - to.top - hello.offsetTop - hello.offsetHeight / 2;
    const style = header.style;
    style.setProperty("--start-x", `${dx}px`);
    style.setProperty("--start-y", `${dy}px`);
    style.setProperty("--hello-scale", String(fontSize(openingHello) / fontSize(hello)));
    style.setProperty("--name-scale", String(fontSize(openingName) / fontSize(name)));
    style.setProperty("--name-x", `${fromName.left - to.left - dx - name.offsetLeft}px`);
    style.setProperty(
      "--name-y",
      `${centerY(fromName) - to.top - dy - name.offsetTop - name.offsetHeight / 2}px`,
    );
    style.setProperty("--frame-left", `${frame.left - to.left - dx}px`);
    style.setProperty("--frame-top", `${frame.top - to.top - dy}px`);
    style.setProperty("--frame-width", `${frame.width}px`);
    style.setProperty("--frame-height", `${frame.height}px`);
  };
  const play = () => {
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    const observer = new ResizeObserver(align);
    const endGreeting = () => {
      delete stage.dataset.playing;
      observer.disconnect();
      window.removeEventListener("scroll", align);
      window.removeEventListener("resize", align);
    };
    const endOverview = () => {
      overview?.removeAttribute("data-revealing");
      listeners.abort();
    };
    const finish = () => {
      endGreeting();
      endOverview();
    };
    const start = async () => {
      stage.dataset.playing = "preparing";
      overview?.setAttribute("data-revealing", "");
      align();
      for (const element of [card, openingName, header, hello]) observer.observe(element);
      // The adjacent bio can rewrap and recenter the header within the grid.
      if (header.parentElement) observer.observe(header.parentElement);
      // Keep the card aligned with its destination as the visitor scrolls or resizes.
      window.addEventListener("scroll", align, options);
      window.addEventListener("resize", align, options);
      stage.addEventListener(
        "animationend",
        async (event) => {
          if (event.target !== stage) return;
          endGreeting();
          // The columns finish fading after the greeting overlay has gone.
          const fades = Array.from(overview?.children ?? []).flatMap((section) =>
            section.getAnimations(),
          );
          await Promise.allSettled(fades.map((fade) => fade.finished));
          if (!listeners.signal.aborted) endOverview();
        },
        options,
      );

      // Decode only the embedded greeting face before measuring the first moving frame.
      const greetingFont = '400 1em "Playwrite GB J Greeting"';
      if (!document.fonts.check(greetingFont)) {
        try {
          await document.fonts.load(greetingFont);
        } catch {
          // If the face is unavailable, animate with the browser's fallback.
        }
        if (listeners.signal.aborted) return;
        align();
      }
      stage.dataset.playing = "";
    };

    // A completed click can skip the intro. A touch that becomes a swipe keeps it playing.
    for (const event of ["click", "hashchange", "pagehide"]) {
      window.addEventListener(event, finish, options);
    }
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" || event.key === "Enter" || event.key === "Tab") finish();
      },
      options,
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden) start();
        else if (stage.hasAttribute("data-playing") || overview?.hasAttribute("data-revealing")) {
          finish();
        }
      },
      options,
    );
    if (!document.hidden) start();
  };

  // A cached history entry resumes this document without rerunning its initial HTML.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) play();
  });
  play();
});
</script>

<template>
  <header class="profile-greeting">
    <div class="greeting-content space-y-2">
      <p class="greeting">
        <span class="hello-word" data-nosnippet>Hello<span class="waving-hand">👋</span></span>
      </p>
      <h1 id="profile-name" class="profile-name">
        <span class="inline-block max-w-full"
          ><span class="first-name"
            ><span class="opening-prefix" aria-hidden="true" data-nosnippet>My name is&nbsp;</span
            ><span class="name-ink">{{ profile.givenName }}</span
            ><span class="opening-punctuation" aria-hidden="true" data-nosnippet>!!</span></span
          >
          {{ " " }}<span class="surname">{{ profile.familyName }}</span></span
        >
        <span lang="ja" class="mt-2 block font-sans">{{ profile.japaneseName }}</span>
      </h1>
      <p class="profile-tagline text-lg text-slate-300">{{ profile.tagline }}</p>
    </div>
  </header>
  <div class="greeting-intro" aria-hidden="true" data-nosnippet>
    <!-- The moving header uses this card's dimensions as its starting layout. -->
    <div class="intro-card">
      <p class="intro-hello">Hello👋</p>
      <p class="intro-line">
        My name is <span class="intro-name">{{ profile.givenName }}</span>!!
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Regular-weight Playwrite glyphs used by the opening card and the final name. */
@font-face {
  font-family: "Playwrite GB J Greeting";
  src: url("../assets/fonts/playwrite-gb-j-greeting.woff2?inline") format("woff2");
  font-style: normal;
  font-weight: 400;
  font-display: block;
}
.profile-name,
.greeting,
.intro-card {
  font-family: "Playwrite GB J Greeting", "Playwrite GB J", cursive;
  font-weight: 400;
}
.greeting {
  color: #d8e3ef;
  font-size: 1.2rem;
  letter-spacing: -0.025em;
}
.profile-name {
  margin-block: 0.58rem 0.8rem;
  font-size: clamp(2.2rem, 4.4vw, 4rem);
  line-height: 1.42;
}
.profile-name [lang="ja"] {
  color: #dbe6f2;
  font-size: clamp(1.05rem, 1.5vw, 1.35rem);
  letter-spacing: 0.12em;
  line-height: 1.4;
}
@media (max-width: 767px) {
  .profile-name {
    font-size: clamp(1.85rem, 7.6vw, 2.9rem);
  }
}

.profile-greeting,
.greeting-intro {
  --playback: var(--greeting-duration) var(--greeting-play-state, running);
  --glide: cubic-bezier(0.45, 0, 0.16, 1);
}
.greeting-content {
  position: relative;
}
.hello-word,
.first-name,
.intro-name,
.surname {
  display: inline-block;
}
.waving-hand {
  display: inline-block;
  transform-origin: 72% 78%;
  /* Keep the native emoji on the same layer when the surrounding word stops scaling. */
  will-change: transform;
}
.first-name {
  position: relative;
}
.name-ink,
.surname {
  color: transparent;
  background: linear-gradient(100deg, #34d399, #2dd4bf);
  background-clip: text;
}
.surname {
  background-image: linear-gradient(100deg, #2dd4bf, #22d3ee);
}
.greeting-intro,
.opening-prefix,
.opening-punctuation {
  display: none;
}

.greeting-intro[data-playing] {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #0d1424, #05070c 58%, #0b1220);
  animation: reveal-page var(--playback) ease-in-out both;
}
.intro-card {
  visibility: hidden;
  width: min(38rem, calc(100% - 2rem));
  padding: clamp(1.5rem, 5vw, 3rem);
  line-height: 1.5;
}
.intro-hello {
  font-size: clamp(2.25rem, 6.8vw, 3rem);
  letter-spacing: -0.025em;
}
.intro-line {
  margin-block-start: 0.2rem;
  font-size: clamp(1.35rem, 5.4vw, 2.25rem);
}

.profile-greeting:has(+ [data-playing]) {
  position: relative;
  z-index: 11;
  pointer-events: none;

  .greeting-content {
    isolation: isolate;
    animation: settle-card var(--playback) var(--glide) both;
  }
  .greeting-content::before {
    content: "";
    position: absolute;
    z-index: -1;
    border: 1px solid transparent;
    border-radius: 1.5rem;
    background:
      linear-gradient(112deg, #171d2a, #131519 70%, #101816) padding-box,
      linear-gradient(128deg, #47525e, #262932 52%, #23423e) border-box;
    box-shadow: 0 1.25rem 3.5rem rgb(0 0 0 / 26%);
    animation:
      shape-frame var(--playback) var(--glide) both,
      fade-frame var(--playback) ease-in-out both;
  }
  .hello-word,
  .first-name {
    transform-origin: left center;
  }
  .hello-word {
    animation: settle-hello var(--playback) var(--glide) both;
  }
  .waving-hand {
    animation: wave-hello var(--playback) ease-in-out both;
  }
  .first-name {
    animation: settle-name var(--playback) var(--glide) both;
  }
  .opening-prefix,
  .opening-punctuation {
    position: absolute;
    display: block;
    top: 0;
    white-space: pre;
    color: #f1f5f9;
    animation: dissolve var(--playback) ease-in-out both;
  }
  .opening-prefix {
    right: 100%;
  }
  .opening-punctuation {
    left: 100%;
    color: #22d3ee;
  }
  .surname {
    animation: reveal-surname var(--playback) ease-out both;
  }
  [lang="ja"] {
    animation: reveal-detail var(--playback) ease-out both;
  }
  .profile-tagline {
    animation: reveal-tagline var(--playback) ease-out both;
  }
}

@keyframes wave-hello {
  0%,
  3% {
    transform: none;
  }
  11% {
    transform: rotate(16deg);
  }
  19% {
    transform: rotate(-9deg);
  }
  26% {
    transform: rotate(11deg);
  }
  32% {
    transform: rotate(-4deg);
  }
  38%,
  100% {
    transform: none;
  }
}
@keyframes settle-card {
  0%,
  33% {
    transform: translate(var(--start-x), var(--start-y));
  }
  90%,
  100% {
    transform: none;
  }
}
@keyframes shape-frame {
  0%,
  33% {
    left: var(--frame-left);
    top: var(--frame-top);
    width: var(--frame-width);
    height: var(--frame-height);
  }
  90%,
  100% {
    left: -1rem;
    top: -1rem;
    width: calc(100% + 2rem);
    height: calc(100% + 2rem);
  }
}
@keyframes fade-frame {
  0%,
  57% {
    opacity: 1;
  }
  96%,
  100% {
    opacity: 0;
  }
}
@keyframes settle-hello {
  0%,
  36% {
    transform: scale(var(--hello-scale));
    color: #f1f5f9;
  }
  87%,
  100% {
    transform: none;
    color: #d8e3ef;
  }
}
@keyframes settle-name {
  0%,
  41% {
    transform: translate(var(--name-x), var(--name-y)) scale(var(--name-scale));
  }
  86%,
  100% {
    transform: none;
  }
}
@keyframes dissolve {
  0%,
  35% {
    opacity: 1;
  }
  60%,
  100% {
    opacity: 0;
  }
}
@keyframes reveal-surname {
  0%,
  73% {
    opacity: 0;
    clip-path: inset(-20% 100% -20% -0.15em);
  }
  92%,
  100% {
    opacity: 1;
    clip-path: inset(-20% -0.15em);
  }
}
@keyframes reveal-detail {
  0%,
  73% {
    opacity: 0;
    transform: translateY(0.35rem);
  }
  94%,
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes reveal-tagline {
  0%,
  79% {
    opacity: 0;
    transform: translateY(0.3rem);
  }
  98%,
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes reveal-page {
  0%,
  37% {
    opacity: 1;
  }
  90%,
  100% {
    opacity: 0;
  }
}
</style>
