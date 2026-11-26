import {
  createCoarseViewportResizeGuard,
  getStableViewportHeight,
} from "../shared/stable-viewport";
import {
  clamp,
  createStyleWriter,
  queryStageElements,
  renderStage,
  type StageElements,
  type StyleWriter,
} from "./stage-render";
import { setupStageSlider } from "./stage-slider";

type WhyScrollRange = {
  startScrollY: number;
  travel: number;
};

type WhyStageContext = {
  root: HTMLElement;
  stageFrame: HTMLElement;
  visualTrack: HTMLElement;
  copy: HTMLElement | null;
  elements: StageElements;
  /** Near the viewport (IntersectionObserver); only active stages track scroll. */
  isNearViewport: boolean;
};

const phoneQuery = window.matchMedia("(max-width: 47.99rem)");
// Matches the CSS breakpoint where .why-showcase stacks into one column.
const stackedQuery = window.matchMedia("(min-width: 48rem) and (max-width: 67.99rem)");

const isRendered = (element: HTMLElement) => element.getClientRects().length > 0;

const getHeaderSafeInset = () => {
  const headerRect = document.querySelector<HTMLElement>("[data-landing-header]")?.getBoundingClientRect();
  return headerRect ? Math.max(headerRect.bottom, 0) : 0;
};

const getDesktopInsets = (viewportHeight: number) => ({
  bottomInset: clamp(viewportHeight * 0.08, 28, 56),
  topInset: clamp(viewportHeight * 0.11, 48, 88),
});

const getMobileStickyTop = (viewportHeight: number) =>
  Math.max(getHeaderSafeInset(), clamp(viewportHeight * 0.045, 14, 44));

/**
 * Sizes the scroll track the stage travels along. Reads first, then writes only
 * when a value changed, so steady-state scrolling never forces a layout here.
 */
const syncTrackLayout = (context: WhyStageContext, setStyle: StyleWriter) => {
  const { visualTrack, stageFrame, copy } = context;
  const viewportHeight = getStableViewportHeight();
  const frameHeight = stageFrame.getBoundingClientRect().height;

  if (phoneQuery.matches) {
    const stickyTop = getMobileStickyTop(viewportHeight);
    const trackSpan = clamp(viewportHeight * 0.96, 320, 560);

    setStyle(visualTrack, "--why-desktop-track-min-height", null);
    setStyle(stageFrame, "--why-mobile-sticky-top", `${stickyTop.toFixed(2)}px`);
    setStyle(visualTrack, "--why-mobile-panel-height", `${frameHeight.toFixed(2)}px`);
    setStyle(visualTrack, "--why-mobile-track-span", `${trackSpan.toFixed(2)}px`);
    return;
  }

  const copyHeight = copy?.getBoundingClientRect().height ?? 0;
  const desktopTrackSpan = clamp(viewportHeight * 0.18, 112, 220);
  const trackHeight = Math.max(copyHeight, frameHeight + desktopTrackSpan);

  setStyle(visualTrack, "--why-desktop-track-min-height", `${trackHeight.toFixed(2)}px`);
  setStyle(stageFrame, "--why-mobile-sticky-top", null);
  setStyle(visualTrack, "--why-mobile-panel-height", null);
  setStyle(visualTrack, "--why-mobile-track-span", null);
};

const getDesktopScrollRange = ({ root, stageFrame }: WhyStageContext): WhyScrollRange => {
  const rect = root.getBoundingClientRect();
  const absoluteTop = rect.top + window.scrollY;
  const viewportHeight = getStableViewportHeight();
  const { topInset, bottomInset } = getDesktopInsets(viewportHeight);
  const baselineEndTop = viewportHeight - bottomInset - rect.height;
  const baselineTravel = Math.max(topInset - baselineEndTop, viewportHeight * 0.58);
  const baselineFullProgressTop = topInset - baselineTravel;
  const frameHeight = stageFrame.getBoundingClientRect().height;
  const rootPaddingTop = Number.parseFloat(window.getComputedStyle(root).paddingTop) || 0;
  const startDelay = clamp(viewportHeight * 0.012, 8, 14);
  const startRootTop = viewportHeight - frameHeight - startDelay - rootPaddingTop;

  return {
    startScrollY: absoluteTop - startRootTop,
    travel: Math.max(startRootTop - baselineFullProgressTop, 1),
  };
};

const getMobileScrollRange = ({ visualTrack, stageFrame }: WhyStageContext): WhyScrollRange => {
  const rect = visualTrack.getBoundingClientRect();
  const frameHeight = stageFrame.getBoundingClientRect().height;
  const stickyTop = getMobileStickyTop(getStableViewportHeight());

  return {
    startScrollY: rect.top + window.scrollY - stickyTop,
    travel: Math.max(rect.height - frameHeight, 1),
  };
};

const getPanelTravel = ({ visualTrack, stageFrame }: WhyStageContext) => {
  const visualHeight = visualTrack.getBoundingClientRect().height;
  const frameHeight = stageFrame.getBoundingClientRect().height;

  if (!phoneQuery.matches) {
    return Math.max(visualHeight - frameHeight, 0);
  }

  const frameTop = Number.parseFloat(window.getComputedStyle(stageFrame).top) || 0;
  return Math.max(visualHeight - frameHeight - frameTop, 0);
};

/**
 * Tablet band (48rem–67.99rem): the stage sits above the copy instead of beside
 * it, so the side-by-side range would finish the story after the stage has
 * scrolled under the header. Play it between "stage fully in view at the
 * bottom" and "stage top just below the header" instead.
 *
 * Positions are the frame's top edge in the viewport. The frame also drifts
 * down by `panelTravel` while progress runs 0 → 1, so the scroll distance is
 * the on-screen distance plus that drift.
 */
const getStackedScrollRange = (context: WhyStageContext): WhyScrollRange => {
  const { visualTrack, stageFrame } = context;
  const viewportHeight = getStableViewportHeight();
  const trackTop = visualTrack.getBoundingClientRect().top + window.scrollY;
  const frameHeight = stageFrame.getBoundingClientRect().height;
  const panelTravel = getPanelTravel(context);
  const edgeGap = clamp(viewportHeight * 0.012, 8, 14);
  const fullyVisibleFrom = viewportHeight - frameHeight - edgeGap;
  const fullyVisibleTo = getHeaderSafeInset() + edgeGap;
  const minTravel = viewportHeight * 0.35;
  // Finish where the whole stage is on screen (or as close as the viewport
  // allows), so the final state is never cut off by the header or the fold.
  const endTop = fullyVisibleFrom >= fullyVisibleTo
    ? fullyVisibleTo
    : (fullyVisibleFrom + fullyVisibleTo) / 2;
  // On short viewports the stage cannot stay fully visible for long; start
  // earlier, with its lower edge still below the fold, rather than rushing.
  const startTop = Math.max(fullyVisibleFrom, endTop + minTravel - panelTravel);

  return {
    startScrollY: trackTop - startTop,
    travel: Math.max(startTop - endTop + panelTravel, 1),
  };
};

const getScrollRange = (context: WhyStageContext) => {
  if (phoneQuery.matches) {
    return getMobileScrollRange(context);
  }

  return stackedQuery.matches ? getStackedScrollRange(context) : getDesktopScrollRange(context);
};

const getProgressForScroll = (range: WhyScrollRange, scrollY: number) =>
  clamp((scrollY - range.startScrollY) / Math.max(range.travel, 1), 0, 1);

/**
 * One frame for one stage: every measurement happens before any style write,
 * so the browser lays out at most once per frame instead of once per helper.
 * Returns true when text inside the stage changed and geometry should be
 * re-measured on the next frame.
 */
const updateContext = (context: WhyStageContext, setStyle: StyleWriter, progressOverride?: number) => {
  syncTrackLayout(context, setStyle);

  const range = getScrollRange(context);
  const travel = getPanelTravel(context);
  const progress = progressOverride ?? getProgressForScroll(range, window.scrollY);

  setStyle(context.stageFrame, "--why-panel-travel", `${travel.toFixed(2)}px`);
  setStyle(context.stageFrame, "--why-panel-progress", progress.toFixed(3));

  return renderStage(context.elements, progress, setStyle);
};

const getMaxWindowScroll = () =>
  Math.max(
    Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0) - window.innerHeight,
    0,
  );

const scrollWindowInstant = (target: number) => {
  const rootStyle = document.documentElement.style;
  const bodyStyle = document.body?.style;
  const previousRootScrollBehavior = rootStyle.scrollBehavior;
  const previousBodyScrollBehavior = bodyStyle?.scrollBehavior ?? "";

  try {
    rootStyle.scrollBehavior = "auto";

    if (bodyStyle) {
      bodyStyle.scrollBehavior = "auto";
    }

    window.scrollTo({ behavior: "auto", top: target });
  } finally {
    rootStyle.scrollBehavior = previousRootScrollBehavior;

    if (bodyStyle) {
      bodyStyle.scrollBehavior = previousBodyScrollBehavior;
    }
  }
};

export const setupWhyItMattersStage = () => {
  const contexts = Array.from(document.querySelectorAll<HTMLElement>("[data-why-progress-root]"))
    .map<WhyStageContext | null>((root) => {
      const stage = root.querySelector<HTMLElement>("[data-why-stage]");
      const stageFrame = root.querySelector<HTMLElement>("[data-why-stage-frame]");
      const visualTrack = root.querySelector<HTMLElement>("[data-why-visual-track]");

      if (!stage || !stageFrame || !visualTrack) {
        return null;
      }

      return {
        root,
        stageFrame,
        visualTrack,
        copy: root.querySelector<HTMLElement>(".why-showcase__copy"),
        elements: queryStageElements(stage),
        isNearViewport: true,
      };
    })
    .filter((context): context is WhyStageContext => context !== null);

  if (!contexts.length) {
    return;
  }

  const setStyle = createStyleWriter();
  const ignoreResize = createCoarseViewportResizeGuard();
  let frameId = 0;
  let syncEveryStage = true;

  const render = () => {
    frameId = 0;
    const includeDistant = syncEveryStage;
    syncEveryStage = false;
    let needsFollowUp = false;

    contexts.forEach((context) => {
      if (!(includeDistant || context.isNearViewport) || !isRendered(context.root)) {
        return;
      }

      needsFollowUp = updateContext(context, setStyle) || needsFollowUp;
    });

    if (needsFollowUp) {
      requestRender();
    }
  };

  function requestRender(syncAll = false) {
    syncEveryStage ||= syncAll;

    if (frameId === 0) {
      frameId = window.requestAnimationFrame(render);
    }
  }

  contexts.forEach((context) => {
    const { slider, stage } = context.elements;

    if (!slider) {
      return;
    }

    setupStageSlider({
      slider,
      stage,
      getProgress: () => getProgressForScroll(getScrollRange(context), window.scrollY),
      commitProgress: (progress) => {
        syncTrackLayout(context, setStyle);
        const range = getScrollRange(context);
        const target = clamp(range.startScrollY + clamp(progress, 0, 1) * range.travel, 0, getMaxWindowScroll());

        scrollWindowInstant(target);
        updateContext(context, setStyle, getProgressForScroll(range, target));
      },
    });
  });

  // Stages far from the viewport (or hidden by the other breakpoint) skip the
  // per-scroll work entirely; they are re-synced as they approach.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const context = contexts.find(({ root }) => root === entry.target);

          if (context) {
            context.isNearViewport = entry.isIntersecting;
          }
        });

        requestRender();
      },
      { rootMargin: "100% 0px" },
    );

    contexts.forEach(({ root }) => observer.observe(root));
  }

  requestRender(true);

  window.addEventListener("scroll", () => requestRender(), { passive: true });
  window.addEventListener("resize", () => {
    if (!ignoreResize()) {
      requestRender(true);
    }
  });
  window.addEventListener("load", () => requestRender(true), { once: true });
  document.fonts?.ready.then(() => requestRender(true)).catch(() => {});
};
