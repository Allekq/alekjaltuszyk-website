export const setupRevealOnScroll = () => {
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

  if (!items.length) {
    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const isCompactViewport = window.matchMedia("(max-width: 64rem)").matches;

  if (isCompactViewport) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
      // The tall top margin counts everything above the viewport as seen, so a
      // jump past a section (anchor link, fast fling) cannot leave it hidden.
      rootMargin: "100000px 0px -40px 0px",
    },
  );

  items.forEach((item) => observer.observe(item));
};
