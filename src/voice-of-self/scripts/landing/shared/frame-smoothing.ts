const referenceFrameMs = 1000 / 60;
const maxFrameMs = 100;

/**
 * Converts a per-frame easing factor tuned at 60 Hz into the factor for the
 * actual frame time, so smoothing feels the same at 60 Hz, 120 Hz or when
 * frames are dropped. `frameMs` is clamped so a stalled tab does not snap.
 */
export const getFrameLerpAmount = (amountAt60Hz: number, frameMs: number) => {
  const elapsed = Math.min(Math.max(frameMs, 0), maxFrameMs);
  return 1 - Math.pow(1 - amountAt60Hz, elapsed / referenceFrameMs);
};

/** Tracks the time between consecutive animation frames. Call reset() when a loop stops. */
export const createFrameClock = () => {
  let lastTime = 0;

  return {
    tick(now: number) {
      const frameMs = lastTime === 0 ? referenceFrameMs : now - lastTime;
      lastTime = now;
      return frameMs;
    },
    reset() {
      lastTime = 0;
    },
  };
};
