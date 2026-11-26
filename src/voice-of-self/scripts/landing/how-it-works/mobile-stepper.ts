import { clamp, lerp } from "./shared";
import { createFrameClock, getFrameLerpAmount } from "../shared/frame-smoothing";
import {
  createCoarseViewportResizeGuard,
  getStableViewportHeight,
} from "../shared/stable-viewport";

interface MobileRootState {
  root: HTMLElement;
  cards: HTMLElement[];
  nodes: HTMLElement[];
  line: HTMLElement;
  fill: HTMLElement;
  progress: HTMLElement;
  lineStartY: number;
  lineLength: number;
  currentProgress: number;
  targetProgress: number;
  currentY: number;
  targetY: number;
  initialized: boolean;
  isNearViewport: boolean;
  written: Map<string, string>;
}

/** Inline-style write that is skipped when the value has not changed. */
const writeStyle = (state: MobileRootState, element: HTMLElement, key: string, property: string, value: string) => {
  if (state.written.get(key) === value) {
    return;
  }

  state.written.set(key, value);
  element.style.setProperty(property, value);
};

const resolveContinuousProgress = (centers: Array<{ viewportY: number; rootY: number }>) => {
  if (centers.length <= 1) {
    return { progressUnit: 0, progressY: centers[0]?.rootY ?? 0 };
  }

  const targetY = getStableViewportHeight() / 2;
  const lastIndex = centers.length - 1;

  if (targetY <= centers[0].viewportY) {
    return { progressUnit: 0, progressY: centers[0].rootY };
  }

  if (targetY >= centers[lastIndex].viewportY) {
    return { progressUnit: lastIndex, progressY: centers[lastIndex].rootY };
  }

  for (let index = 0; index < lastIndex; index += 1) {
    const current = centers[index];
    const next = centers[index + 1];

    if (targetY >= current.viewportY && targetY <= next.viewportY) {
      const amount = clamp(
        (targetY - current.viewportY) / Math.max(next.viewportY - current.viewportY, 1),
        0,
        1,
      );

      return {
        progressUnit: index + amount,
        progressY: lerp(current.rootY, next.rootY, amount),
      };
    }
  }

  return { progressUnit: 0, progressY: centers[0].rootY };
};

/**
 * The line and fill keep a fixed box spanning the whole track; progress moves
 * the fill (scaleY) and the marker (translateY) with transforms only, so the
 * per-frame animation never triggers layout.
 */
const applyVisuals = (state: MobileRootState) => {
  const fillScale = state.lineLength > 0
    ? clamp((state.currentY - state.lineStartY) / state.lineLength, 0, 1)
    : 0;

  writeStyle(state, state.fill, "fill-scale", "--steps-mobile-fill-scale", fillScale.toFixed(4));
  writeStyle(state, state.progress, "progress-y", "--steps-mobile-progress-y", `${state.currentY.toFixed(2)}px`);

  state.cards.forEach((card, index) => {
    const strength = Math.max(0, 1 - Math.abs(state.currentProgress - index));
    writeStyle(state, card, `card-${index}`, "--step-activity", strength.toFixed(3));
  });
};

const syncRootTargets = (state: MobileRootState, immediate = false) => {
  if (state.root.offsetParent === null) {
    return;
  }

  const rootRect = state.root.getBoundingClientRect();
  const centers = state.nodes.map((node) => {
    const rect = node.getBoundingClientRect();

    return {
      viewportY: rect.top + rect.height / 2,
      rootY: rect.top - rootRect.top + rect.height / 2,
    };
  });

  const firstY = centers[0]?.rootY ?? 0;
  const lastY = centers[centers.length - 1]?.rootY ?? firstY;
  const { progressUnit, progressY } = resolveContinuousProgress(centers);
  const lineLength = Math.max(lastY - firstY, 0);

  state.lineStartY = firstY;
  state.lineLength = lineLength;
  writeStyle(state, state.line, "line-top", "top", `${firstY}px`);
  writeStyle(state, state.line, "line-height", "height", `${lineLength}px`);
  writeStyle(state, state.fill, "fill-top", "top", `${firstY}px`);
  writeStyle(state, state.fill, "fill-height", "height", `${lineLength}px`);
  state.targetProgress = progressUnit;
  state.targetY = progressY;

  if (!state.initialized || immediate) {
    state.currentProgress = progressUnit;
    state.currentY = progressY;
    state.initialized = true;
  }

  applyVisuals(state);
};

export const setupMobileHowItWorks = () => {
  const roots = Array.from(
    document.querySelectorAll<HTMLElement>("[data-step-showcase-mobile]"),
  );
  if (!roots.length) {
    return;
  }

  const states = roots
    .map<MobileRootState | null>((root) => {
      const cards = Array.from(
        root.querySelectorAll<HTMLElement>("[data-step-showcase-mobile-card]"),
      );
      const nodes = Array.from(
        root.querySelectorAll<HTMLElement>("[data-step-showcase-mobile-node]"),
      );
      const line = root.querySelector<HTMLElement>("[data-step-showcase-mobile-line]");
      const fill = root.querySelector<HTMLElement>("[data-step-showcase-mobile-fill]");
      const progress = root.querySelector<HTMLElement>("[data-step-showcase-mobile-progress]");

      if (!cards.length || cards.length !== nodes.length || !line || !fill || !progress) {
        return null;
      }

      return {
        root,
        cards,
        nodes,
        line,
        fill,
        progress,
        lineStartY: 0,
        lineLength: 0,
        currentProgress: 0,
        targetProgress: 0,
        currentY: 0,
        targetY: 0,
        initialized: false,
        isNearViewport: true,
        written: new Map(),
      };
    })
    .filter((state): state is MobileRootState => state !== null);

  if (!states.length) {
    return;
  }

  let syncFrameId = 0;
  let animationFrameId = 0;
  const clock = createFrameClock();
  const ignoreResize = createCoarseViewportResizeGuard();

  const animate = (now: number) => {
    const frameMs = clock.tick(now);
    const progressAmount = getFrameLerpAmount(0.18, frameMs);
    const yAmount = getFrameLerpAmount(0.2, frameMs);
    let keepAnimating = false;

    states.forEach((state) => {
      const progressDelta = state.targetProgress - state.currentProgress;
      const yDelta = state.targetY - state.currentY;

      if (Math.abs(progressDelta) < 0.001 && Math.abs(yDelta) < 0.5) {
        state.currentProgress = state.targetProgress;
        state.currentY = state.targetY;
      } else {
        state.currentProgress = Math.abs(progressDelta) < 0.001
          ? state.targetProgress
          : lerp(state.currentProgress, state.targetProgress, progressAmount);
        state.currentY = Math.abs(yDelta) < 0.5
          ? state.targetY
          : lerp(state.currentY, state.targetY, yAmount);
        keepAnimating = true;
      }

      applyVisuals(state);
    });

    if (keepAnimating) {
      animationFrameId = window.requestAnimationFrame(animate);
    } else {
      animationFrameId = 0;
      clock.reset();
    }
  };

  const ensureAnimation = () => {
    if (animationFrameId === 0) {
      animationFrameId = window.requestAnimationFrame(animate);
    }
  };

  const runSync = (immediate = false) => {
    syncFrameId = 0;
    states.forEach((state) => {
      if (immediate || state.isNearViewport) {
        syncRootTargets(state, immediate);
      }
    });
    ensureAnimation();
  };

  const schedule = () => {
    if (syncFrameId === 0) {
      syncFrameId = window.requestAnimationFrame(() => runSync(false));
    }
  };

  // Off-screen steppers skip the per-scroll measuring entirely.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const state = states.find(({ root }) => root === entry.target);

          if (state) {
            state.isNearViewport = entry.isIntersecting;
          }
        });

        schedule();
      },
      { rootMargin: "50% 0px" },
    );

    states.forEach(({ root }) => observer.observe(root));
  }

  runSync(true);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => {
    if (ignoreResize()) {
      return;
    }

    runSync(true);
  });
};
