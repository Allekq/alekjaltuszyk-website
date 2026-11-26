/*
 * Pointer-reactive tilt and glow for panels, devices, and cards.
 *
 *   [data-tilt]                    receives --tilt-x/--tilt-y (deg), --tilt-lift (px),
 *                                  --pointer-x/--pointer-y (%), --tilt-strength (0..1)
 *     data-tilt-strength="1"       multiplier for the rotation
 *
 * OverLit and AudioChoices stay still on compact screens, so scrolling does
 * not repaint glows. Other surfaces ease back to rest when the pointer leaves.
 */

import { clamp, lerp, prefersReducedMotion, readNumber, setVar, usesStaticAppMotion } from "./shared";

interface TiltState {
  currentGlowX: number;
  currentGlowY: number;
  currentStrength: number;
  currentX: number;
  currentY: number;
  element: HTMLElement;
  strength: number;
  targetGlowX: number;
  targetGlowY: number;
  targetStrength: number;
  targetX: number;
  targetY: number;
  touchId: number | null;
}

const MAX_ROTATION = 7.5;
const MAX_LIFT = 10;
/*
 * How quickly a surface closes on its target, per second. Written as a rate
 * rather than a per-frame fraction so a 120Hz display eases over the same time
 * as a 60Hz one instead of twice as fast. 10.5 matches the old 0.16-per-frame
 * feel at 60Hz.
 */
const EASE_RATE = 10.5;
/** A tab coming back from the background should not jump a whole second. */
const MAX_FRAME_SECONDS = 1 / 20;

const aimAt = (state: TiltState, clientX: number, clientY: number, strength: number) => {
  const rect = state.element.getBoundingClientRect();
  const percentX = clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
  const percentY = clamp((clientY - rect.top) / Math.max(rect.height, 1), 0, 1);

  state.targetX = (percentX - 0.5) * 2;
  state.targetY = (percentY - 0.5) * 2;
  state.targetGlowX = percentX;
  state.targetGlowY = percentY;
  state.targetStrength = strength;
};

const rest = (state: TiltState) => {
  state.targetX = 0;
  state.targetY = 0;
  state.targetStrength = 0;
};

const draw = (state: TiltState, ease: number) => {
  state.currentX = lerp(state.currentX, state.targetX, ease);
  state.currentY = lerp(state.currentY, state.targetY, ease);
  state.currentGlowX = lerp(state.currentGlowX, state.targetGlowX, ease);
  state.currentGlowY = lerp(state.currentGlowY, state.targetGlowY, ease);
  state.currentStrength = lerp(state.currentStrength, state.targetStrength, ease);

  const active = state.currentStrength * state.strength;

  state.element.classList.toggle("is-tilt-active", state.currentStrength > 0.04);
  setVar(state.element, "--tilt-strength", state.currentStrength.toFixed(3));
  setVar(state.element, "--tilt-y", `${(state.currentX * MAX_ROTATION * active).toFixed(2)}deg`);
  setVar(state.element, "--tilt-x", `${(-state.currentY * MAX_ROTATION * active).toFixed(2)}deg`);
  setVar(state.element, "--tilt-lift", `${(-Math.abs(state.currentY) * MAX_LIFT * active).toFixed(2)}px`);
  setVar(state.element, "--pointer-x", `${(state.currentGlowX * 100).toFixed(2)}%`);
  setVar(state.element, "--pointer-y", `${(state.currentGlowY * 100).toFixed(2)}%`);
};

const isSettled = (state: TiltState) =>
  Math.abs(state.targetX - state.currentX) < 0.001 &&
  Math.abs(state.targetY - state.currentY) < 0.001 &&
  Math.abs(state.targetGlowX - state.currentGlowX) < 0.001 &&
  Math.abs(state.targetGlowY - state.currentGlowY) < 0.001 &&
  Math.abs(state.targetStrength - state.currentStrength) < 0.001;

export const setupPointerTilt = () => {
  if (
    prefersReducedMotion() ||
    usesStaticAppMotion()
  ) {
    return;
  }

  const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-tilt]"));

  if (!elements.length) {
    return;
  }

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const states: TiltState[] = elements.map((element) => ({
    element,
    strength: readNumber(element.dataset.tiltStrength, 1),
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
    currentGlowX: 0.5,
    currentGlowY: 0.3,
    targetGlowX: 0.5,
    targetGlowY: 0.3,
    currentStrength: 0,
    targetStrength: 0,
    touchId: null,
  }));

  let frameId = 0;
  let lastFrame = 0;

  const render = (now: number) => {
    const elapsed = lastFrame === 0 ? 1 / 60 : (now - lastFrame) / 1000;
    const ease = 1 - Math.exp(-EASE_RATE * Math.min(elapsed, MAX_FRAME_SECONDS));
    let keepGoing = false;

    states.forEach((state) => {
      // A surface already at rest has nothing to redraw.
      if (isSettled(state)) {
        return;
      }

      draw(state, ease);

      if (isSettled(state)) {
        // Land exactly on the target so a rested surface holds no leftover tilt.
        draw(state, 1);
      } else {
        keepGoing = true;
      }
    });

    lastFrame = keepGoing ? now : 0;
    frameId = keepGoing ? window.requestAnimationFrame(render) : 0;
  };

  const wake = () => {
    if (frameId !== 0) {
      return;
    }

    frameId = window.requestAnimationFrame(render);
  };

  states.forEach((state) => {
    state.element.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" || !finePointer.matches) {
        return;
      }

      // Snap the glow to the entry point so it does not sweep in from the middle.
      aimAt(state, event.clientX, event.clientY, 1);
      state.currentGlowX = state.targetGlowX;
      state.currentGlowY = state.targetGlowY;
      wake();
    });

    state.element.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || !finePointer.matches) {
        return;
      }

      aimAt(state, event.clientX, event.clientY, 1);
      wake();
    });

    state.element.addEventListener("pointerleave", () => {
      rest(state);
      wake();
    });

    state.element.addEventListener(
      "touchstart",
      (event) => {
        const touch = event.changedTouches[0];

        if (state.touchId !== null || !touch) {
          return;
        }

        state.touchId = touch.identifier;
        state.currentGlowX = state.targetGlowX;
        state.currentGlowY = state.targetGlowY;
        aimAt(state, touch.clientX, touch.clientY, 0.42);
        wake();
      },
      { passive: true },
    );

    state.element.addEventListener(
      "touchmove",
      (event) => {
        if (state.touchId === null) {
          return;
        }

        const touch = Array.from(event.touches).find(
          ({ identifier }) => identifier === state.touchId,
        );

        if (!touch) {
          return;
        }

        aimAt(state, touch.clientX, touch.clientY, 0.42);
        wake();
      },
      { passive: true },
    );

    const endTouch = () => {
      if (state.touchId === null) {
        return;
      }

      state.touchId = null;
      rest(state);
      wake();
    };

    state.element.addEventListener("touchend", endTouch, { passive: true });
    state.element.addEventListener("touchcancel", endTouch, { passive: true });
  });

  window.addEventListener("blur", () => {
    states.forEach((state) => {
      state.touchId = null;
      rest(state);
    });
    wake();
  });
};
