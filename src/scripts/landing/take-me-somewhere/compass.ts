/*
 * The hero compass needle.
 *
 * The needle is a damped spring, not a tween: it has velocity, swings past the
 * bearing it is chasing and settles back, the way a magnetised needle does. The
 * integration uses the real frame time (clamped and sub-stepped), so it behaves
 * the same at 60 Hz, 120 Hz or on a phone that drops frames.
 *
 * At rest it wanders a little around a home bearing, pausing between swings.
 * Scrolling moves the home bearing, and a pointer (or a finger dragged across
 * the stage) pulls the needle towards it, taking the short way round: the angle
 * is unwrapped against the current one, so a swing past due north does not send
 * the needle through a full rotation.
 *
 * Nothing runs while the stage is off screen or the tab is hidden, and the loop
 * stops completely whenever the needle has settled.
 *
 * Markup contract
 *   [data-compass]            stage the pointer is tracked against
 *     [data-compass-needle]   receives --needle-angle
 *     [data-compass-bearing]  optional textual bearing readout
 */

import { prefersReducedMotion, setVar } from "../motion/shared";

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

const HOME_ANGLE = -28;
/** Degrees the home bearing turns per viewport height the stage scrolls. */
const SCROLL_SWING = 84;
/** Idle wander around the home bearing, in degrees either side. */
const DRIFT_RANGE = 16;
const DRIFT_PAUSE_MIN_MS = 1400;
const DRIFT_PAUSE_MAX_MS = 3600;
/** After a finger lifts, hold its bearing briefly before wandering again. */
const TOUCH_RELEASE_MS = 900;

/*
 * Spring tunings: natural frequency (rad/s) and damping ratio. Below 1 the
 * needle overshoots; the idle spring is looser so the wander reads as a
 * needle finding north rather than a UI element moving.
 */
const TRACKING = { omega: 9, zeta: 0.5 } as const;
const IDLE = { omega: 3.6, zeta: 0.38 } as const;
/*
 * Going home after the pointer leaves or a finger lifts can be a swing of
 * 150 degrees or more. The loose idle spring would overshoot home by 40-60
 * degrees there, so the return is damped harder and only just swings past.
 */
const RETURN = { omega: 6, zeta: 0.7 } as const;

const MAX_FRAME_S = 1 / 20;
const STEP_S = 1 / 240;
const REST_ANGLE = 0.08;
const REST_VELOCITY = 0.6;

const toBearingLabel = (angle: number) => {
  const normalized = ((Math.round(angle) % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % CARDINALS.length;

  return `${CARDINALS[index]} · ${normalized}°`;
};

/** Shortest signed difference from `from` to `to`, in degrees. */
const shortestDelta = (from: number, to: number) =>
  ((((to - from + 180) % 360) + 360) % 360) - 180;

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const setupCompass = (stage: HTMLElement) => {
  const needle = stage.querySelector<HTMLElement>("[data-compass-needle]");

  if (!needle) {
    return;
  }

  const bearingOut = stage.querySelector<HTMLElement>("[data-compass-bearing]");

  let angle = HOME_ANGLE;
  let velocity = 0;
  let target = HOME_ANGLE;
  let home = HOME_ANGLE;
  let tracking = false;
  let returning = false;
  let inView = true;
  let frameId = 0;
  let lastTime = 0;
  let driftTimer = 0;
  let releaseTimer = 0;
  let lastLabel = "";

  const canRun = () => inView && document.visibilityState === "visible";

  const paint = () => {
    setVar(needle, "--needle-angle", `${angle.toFixed(2)}deg`);

    if (bearingOut) {
      const label = toBearingLabel(angle);

      if (label !== lastLabel) {
        bearingOut.textContent = label;
        lastLabel = label;
      }
    }
  };

  const stop = () => {
    if (frameId !== 0) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }

    window.clearTimeout(driftTimer);
    driftTimer = 0;
  };

  const scheduleDrift = () => {
    window.clearTimeout(driftTimer);

    if (tracking || !canRun()) {
      driftTimer = 0;
      return;
    }

    driftTimer = window.setTimeout(() => {
      driftTimer = 0;
      target = angle + shortestDelta(angle, home + randomBetween(-DRIFT_RANGE, DRIFT_RANGE));
      wake();
    }, randomBetween(DRIFT_PAUSE_MIN_MS, DRIFT_PAUSE_MAX_MS));
  };

  const step = (dt: number) => {
    const { omega, zeta } = tracking ? TRACKING : returning ? RETURN : IDLE;
    const acceleration = omega * omega * (target - angle) - 2 * zeta * omega * velocity;

    // Semi-implicit Euler: stable for these stiffnesses at the step size used.
    velocity += acceleration * dt;
    angle += velocity * dt;
  };

  const render = (time: number) => {
    frameId = 0;

    const elapsed = lastTime === 0 ? 1 / 60 : Math.min((time - lastTime) / 1000, MAX_FRAME_S);
    lastTime = time;

    let remaining = elapsed;

    while (remaining > 0) {
      const dt = Math.min(STEP_S, remaining);

      step(dt);
      remaining -= dt;
    }

    const settled = Math.abs(target - angle) < REST_ANGLE && Math.abs(velocity) < REST_VELOCITY;

    if (settled) {
      angle = target;
      velocity = 0;
      returning = false;
    }

    paint();

    if (!settled && canRun()) {
      frameId = window.requestAnimationFrame(render);
      return;
    }

    lastTime = 0;

    if (settled) {
      scheduleDrift();
    }
  };

  const wake = () => {
    if (frameId !== 0 || !canRun()) {
      return;
    }

    window.clearTimeout(driftTimer);
    driftTimer = 0;
    lastTime = 0;
    frameId = window.requestAnimationFrame(render);
  };

  const aimAt = (clientX: number, clientY: number) => {
    const rect = stage.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);

    // Too close to the pivot to mean a direction; ignore rather than spin.
    if (Math.hypot(dx, dy) < 6) {
      return;
    }

    const raw = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

    window.clearTimeout(releaseTimer);
    tracking = true;
    returning = false;
    target = angle + shortestDelta(angle, raw);
    wake();
  };

  const release = (delay = 0) => {
    window.clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(() => {
      tracking = false;
      returning = true;
      // Return home through the shortest arc rather than unwinding any turns.
      target = angle + shortestDelta(angle, home);
      wake();
    }, delay);
  };

  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") {
      return;
    }

    aimAt(event.clientX, event.clientY);
  });

  stage.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") {
      release();
    }
  });

  // A tap or click points the needle at that spot too, so touch gets a response
  // without having to drag.
  stage.addEventListener("pointerdown", (event) => {
    aimAt(event.clientX, event.clientY);
  });

  stage.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];

      if (touch) {
        aimAt(touch.clientX, touch.clientY);
      }
    },
    { passive: true },
  );

  const onTouchEnd = () => release(TOUCH_RELEASE_MS);

  stage.addEventListener("touchend", onTouchEnd, { passive: true });
  stage.addEventListener("touchcancel", onTouchEnd, { passive: true });

  // Scrolling swings the home bearing, so the hero keeps moving on a phone.
  const followScroll = () => {
    const rect = stage.getBoundingClientRect();
    const centred = (rect.top + rect.height / 2) / Math.max(window.innerHeight, 1);
    // Clamped, so a stage far off either edge does not wind the needle round.
    const offset = Math.min(Math.max(0.5 - centred, -1), 1);

    home = HOME_ANGLE + offset * SCROLL_SWING;

    if (!tracking) {
      target = angle + shortestDelta(angle, home);
      wake();
    }
  };

  let scrollQueued = false;

  const onScroll = () => {
    if (scrollQueued || !canRun()) {
      return;
    }

    scrollQueued = true;
    window.requestAnimationFrame(() => {
      scrollQueued = false;
      followScroll();
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];

      inView = entry?.isIntersecting ?? true;

      if (inView) {
        // Scroll events were ignored while away, so catch up on entry.
        followScroll();
        wake();
      } else {
        stop();
      }
    }).observe(stage);
  }

  document.addEventListener("visibilitychange", () => {
    if (canRun()) {
      wake();
    } else {
      stop();
    }
  });

  // The server-rendered needle already sits at home. Give it a nudge instead of
  // moving it, so the first thing it does is swing and settle in place.
  velocity = 110;
  wake();
};

export const setupCompassNeedle = () => {
  const stages = Array.from(document.querySelectorAll<HTMLElement>("[data-compass]"));

  if (!stages.length) {
    return;
  }

  if (prefersReducedMotion()) {
    stages.forEach((stage) => {
      const needle = stage.querySelector<HTMLElement>("[data-compass-needle]");
      const bearingOut = stage.querySelector<HTMLElement>("[data-compass-bearing]");

      if (needle) {
        setVar(needle, "--needle-angle", `${HOME_ANGLE}deg`);
      }

      if (bearingOut) {
        bearingOut.textContent = toBearingLabel(HOME_ANGLE);
      }
    });
    return;
  }

  stages.forEach(setupCompass);
};
