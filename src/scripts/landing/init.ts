import { setupActiveSectionNav } from "./active-section-nav";
import { setupFaqAccordion } from "./faq-accordion";
import { setupAppLandingMotion } from "./motion";
import { setupPillRails } from "./pill-rails";
import { setupRevealOnScroll } from "./reveal-on-scroll";
import { setupStickyHeader } from "./sticky-header";

const safeSetup = (label: string, setup: () => void) => {
  try {
    setup();
  } catch (error) {
    console.error(`[landing] ${label} failed`, error);
  }
};

const boot = () => {
  // The scroll-motion engine the app landing pages use. Every module inside is
  // a no-op without its markup hook, so a page pays for it only where it
  // actually uses `[data-scene]`, `[data-rise]`, `[data-parallax]` or `[data-tilt]`.
  safeSetup("app-landing-motion", setupAppLandingMotion);
  safeSetup("reveal-on-scroll", setupRevealOnScroll);
  safeSetup("sticky-header", setupStickyHeader);
  safeSetup("active-section-nav", setupActiveSectionNav);
  safeSetup("faq-accordion", setupFaqAccordion);
  safeSetup("pill-rails", setupPillRails);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
