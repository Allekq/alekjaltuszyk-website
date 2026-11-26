import {
  whyItMattersAnxietyLabels,
  whyItMattersPreparedLabels,
  whyItMattersRelics,
  whyItMattersSolvedGoal,
} from "../../../components/landing/sections/why-it-matters/why-it-matters.data";

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const normalize = (value: number, start: number, end: number) =>
  clamp((value - start) / Math.max(end - start, 0.001), 0, 1);

/**
 * Writes inline custom properties only when the value actually changes. Scroll
 * handlers call this every frame, and skipping no-op writes avoids needless
 * style invalidation (and, for layout-affecting variables, forced layouts).
 */
export const createStyleWriter = () => {
  const cache = new WeakMap<HTMLElement, Map<string, string | null>>();

  return (element: HTMLElement, property: string, value: string | null) => {
    let values = cache.get(element);

    if (!values) {
      values = new Map();
      cache.set(element, values);
    }

    if (values.has(property) && values.get(property) === value) {
      return false;
    }

    values.set(property, value);

    if (value === null) {
      element.style.removeProperty(property);
    } else {
      element.style.setProperty(property, value);
    }

    return true;
  };
};

export type StyleWriter = ReturnType<typeof createStyleWriter>;

export interface StageElements {
  stage: HTMLElement;
  relicCards: HTMLElement[];
  solvedCount: HTMLElement | null;
  anxietyLabel: HTMLElement | null;
  preparedLabel: HTMLElement | null;
  anxietyBars: HTMLElement[];
  preparedBars: HTMLElement[];
  slider: HTMLElement | null;
}

export const queryStageElements = (stage: HTMLElement): StageElements => ({
  stage,
  relicCards: Array.from(stage.querySelectorAll<HTMLElement>("[data-why-relic]")),
  solvedCount: stage.querySelector<HTMLElement>("[data-why-solved-count]"),
  anxietyLabel: stage.querySelector<HTMLElement>("[data-why-anxiety-label]"),
  preparedLabel: stage.querySelector<HTMLElement>("[data-why-prepared-label]"),
  anxietyBars: Array.from(stage.querySelectorAll<HTMLElement>("[data-why-anxiety-bar]")),
  preparedBars: Array.from(stage.querySelectorAll<HTMLElement>("[data-why-prepared-bar]")),
  slider: stage.querySelector<HTMLElement>("[data-why-scroll-slider]"),
});

const getRelicSpan = (index: number) => {
  const current = whyItMattersRelics[index];
  const next = whyItMattersRelics[index + 1];

  if (!current) {
    return 0.18;
  }

  const span = next ? next.revealAt - current.revealAt : 1 - current.revealAt;
  return Math.max(span, 0.16);
};

export const getSolvedCount = (progress: number) =>
  whyItMattersRelics.filter((relic, index) => {
    const span = getRelicSpan(index);
    return progress >= relic.revealAt + span * 0.6;
  }).length;

const getSolvedProgress = (progress: number) =>
  whyItMattersRelics.reduce((total, relic, index) => {
    const span = getRelicSpan(index);

    return total + normalize(progress, relic.revealAt + span * 0.08, relic.revealAt + span * 0.74);
  }, 0);

const renderRelicCards = (elements: StageElements, progress: number, setStyle: StyleWriter) => {
  elements.relicCards.forEach((card, index) => {
    const relic = whyItMattersRelics[index];

    if (!relic) {
      return;
    }

    const revealAt = relic.revealAt;
    const span = getRelicSpan(index);
    const title = normalize(progress, revealAt + span * 0.1, revealAt + span * 0.28);
    const softenAt = (whyItMattersRelics[index + 2]?.revealAt ?? 1.1) + 0.06;
    const pop = normalize(progress, revealAt - span * 0.12, revealAt + span * 0.16);
    const growth = normalize(progress, revealAt + span * 0.22, revealAt + span * 0.58);
    const retire = normalize(progress, softenAt, softenAt + 0.18);
    const opacity = pop === 0 ? 0 : clamp(0.24 + pop * 0.76 - retire * 0.32, 0, 1);

    setStyle(card, "--relic-pop", pop.toFixed(3));
    setStyle(card, "--relic-title", title.toFixed(3));
    setStyle(card, "--relic-growth", growth.toFixed(3));
    setStyle(card, "--relic-retire", retire.toFixed(3));
    setStyle(card, "--relic-opacity", opacity.toFixed(3));
  });
};

const animateMetricValueChange = (element: HTMLElement) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(
    [
      { opacity: 0.38, transform: "translate3d(0, 0.32rem, 0) scale(0.92)" },
      { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
    ],
    {
      duration: 340,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
  );
};

const setText = (element: HTMLElement | null, text: string) => {
  if (!element || element.textContent === text) {
    return false;
  }

  element.textContent = text;
  return true;
};

const renderBars = (bars: HTMLElement[], level: number, property: string, setStyle: StyleWriter) => {
  bars.forEach((bar, index) => {
    const strength = clamp(level - index, 0, 1);

    bar.classList.toggle("is-active", strength > 0.03);
    setStyle(bar, property, strength.toFixed(3));
  });
};

/** Returns true when visible text changed, which can change the stage height. */
const renderMetrics = (elements: StageElements, progress: number, setStyle: StyleWriter) => {
  const solvedProgress = clamp(getSolvedProgress(progress), 0, whyItMattersSolvedGoal);
  const anxietyLevel = clamp(whyItMattersSolvedGoal - solvedProgress, 0.12, whyItMattersSolvedGoal);
  const preparedLevel = solvedProgress;
  const goal = Math.max(whyItMattersSolvedGoal, 1);
  const anxietyIndex = clamp(
    Math.round((solvedProgress / goal) * (whyItMattersAnxietyLabels.length - 1)),
    0,
    whyItMattersAnxietyLabels.length - 1,
  );
  const preparedIndex = clamp(
    Math.round((preparedLevel / goal) * (whyItMattersPreparedLabels.length - 1)),
    0,
    whyItMattersPreparedLabels.length - 1,
  );

  const countChanged = setText(elements.solvedCount, String(getSolvedCount(progress)));

  if (countChanged && elements.solvedCount) {
    animateMetricValueChange(elements.solvedCount);
  }

  const anxietyChanged = setText(elements.anxietyLabel, whyItMattersAnxietyLabels[anxietyIndex]);
  const preparedChanged = setText(elements.preparedLabel, whyItMattersPreparedLabels[preparedIndex]);

  renderBars(elements.anxietyBars, anxietyLevel, "--signal-active", setStyle);
  renderBars(elements.preparedBars, preparedLevel, "--prepared-active", setStyle);

  return countChanged || anxietyChanged || preparedChanged;
};

const renderSlider = (elements: StageElements, progress: number) => {
  const { slider } = elements;

  if (!slider || slider.getAttribute("role") !== "slider") {
    return;
  }

  const value = String(Math.round(progress * 100));
  const valueText = `${getSolvedCount(progress)} of ${whyItMattersSolvedGoal} worries resolved`;

  if (slider.getAttribute("aria-valuenow") !== value) {
    slider.setAttribute("aria-valuenow", value);
  }

  if (slider.getAttribute("aria-valuetext") !== valueText) {
    slider.setAttribute("aria-valuetext", valueText);
  }
};

/** Pure writes for one stage. Returns true when text changed (layout may shift). */
export const renderStage = (elements: StageElements, progress: number, setStyle: StyleWriter) => {
  setStyle(elements.stage, "--why-progress", progress.toFixed(3));
  elements.stage.classList.toggle("is-stage-active", progress > 0.04);

  renderRelicCards(elements, progress, setStyle);
  const textChanged = renderMetrics(elements, progress, setStyle);
  renderSlider(elements, progress);

  return textChanged;
};
