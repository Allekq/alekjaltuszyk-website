import { clamp } from "./stage-render";

interface StageSliderOptions {
  slider: HTMLElement;
  stage: HTMLElement;
  getProgress: () => number;
  /** Scrolls the page so the stage shows `progress`, then renders it. */
  commitProgress: (progress: number) => void;
}

/**
 * Turns the decorative timeline into a draggable, keyboard-operable slider that
 * scrubs the page scroll position (and therefore the stage story).
 */
export const setupStageSlider = ({ slider, stage, getProgress, commitProgress }: StageSliderOptions) => {
  if (slider.dataset.whyScrollEnhanced === "true") {
    return;
  }

  stage.removeAttribute("aria-hidden");
  slider.dataset.whyScrollEnhanced = "true";
  slider.setAttribute("role", "slider");
  slider.setAttribute("tabindex", "0");
  slider.setAttribute("aria-label", "Relic timeline. Drag to scroll through this story.");
  slider.setAttribute("aria-orientation", "horizontal");
  slider.setAttribute("aria-valuemin", "0");
  slider.setAttribute("aria-valuemax", "100");

  let activePointerId: number | null = null;

  const getProgressFromClientX = (clientX: number) => {
    const rect = slider.getBoundingClientRect();
    return clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
  };

  const releasePointer = (pointerId?: number) => {
    if (pointerId !== undefined && activePointerId !== pointerId) {
      return;
    }

    if (activePointerId !== null && slider.hasPointerCapture(activePointerId)) {
      slider.releasePointerCapture(activePointerId);
    }

    activePointerId = null;
    slider.classList.remove("is-dragging");
  };

  slider.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    activePointerId = event.pointerId;
    slider.classList.add("is-dragging");
    slider.setPointerCapture(event.pointerId);
    event.preventDefault();
    commitProgress(getProgressFromClientX(event.clientX));
  });

  slider.addEventListener("pointermove", (event) => {
    if (activePointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();
    commitProgress(getProgressFromClientX(event.clientX));
  });

  slider.addEventListener("pointerup", (event) => releasePointer(event.pointerId));
  slider.addEventListener("pointercancel", (event) => releasePointer(event.pointerId));
  slider.addEventListener("lostpointercapture", () => releasePointer());

  slider.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 0.16 : 0.08;
    const currentProgress = getProgress();
    let nextProgress: number | null = null;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        nextProgress = currentProgress - step;
        break;
      case "ArrowRight":
      case "ArrowUp":
        nextProgress = currentProgress + step;
        break;
      case "PageDown":
        nextProgress = currentProgress + 0.2;
        break;
      case "PageUp":
        nextProgress = currentProgress - 0.2;
        break;
      case "Home":
        nextProgress = 0;
        break;
      case "End":
        nextProgress = 1;
        break;
      default:
        break;
    }

    if (nextProgress === null) {
      return;
    }

    event.preventDefault();
    commitProgress(nextProgress);
  });
};
