/*
 * A miniature, playable OverLit board.
 *
 * Cells ignite, heat through warning into critical, and burn out if they are
 * left. Every tap clears one cell and counts once, as in the app. Failure
 * follows the app: a burnout ends the run. This is a taste of the pressure
 * loop, not a port — the app owns the real levels, rulesets, and tuning.
 *
 * Markup contract
 *   [data-board-demo]              root; carries data-board-state
 *     data-board-size="5"          grid edge length
 *     [data-board-grid]            cell container (cells are created here)
 *     [data-board-score]           clears readout
 *     [data-board-clock]           elapsed seconds, counting up like the app
 *     [data-board-start]           start / resume / restart button
 *     [data-board-overlay]         idle + paused + run-end panel
 *     [data-board-result]          run-end headline
 *
 * Nothing is stored: no score leaves the page or survives a reload.
 */

type CellPhase = "idle" | "lit" | "warning" | "critical";

interface Cell {
  button: HTMLButtonElement;
  index: number;
  phase: CellPhase;
  /** Milliseconds left before the cell escalates or burns out. */
  timer: number;
}

interface BoardConfig {
  criticalMs: number;
  litMs: number;
  runMs: number;
  spawnMs: number;
  warningMs: number;
}

const CONFIG: BoardConfig = {
  criticalMs: 1200,
  litMs: 2000,
  runMs: 25_000,
  spawnMs: 1250,
  warningMs: 1500,
};

const PHASE_MS: Record<Exclude<CellPhase, "idle">, number> = {
  lit: CONFIG.litMs,
  warning: CONFIG.warningMs,
  critical: CONFIG.criticalMs,
};

const NEXT_PHASE: Record<Exclude<CellPhase, "idle">, CellPhase | null> = {
  lit: "warning",
  warning: "critical",
  critical: null,
};

/**
 * Attract mode: a few cells sit lit behind the start overlay, so the board reads
 * as a game rather than an empty panel before anyone presses anything. It is
 * also the whole board under reduced motion.
 */
const ATTRACT: { at: number; heat: number; phase: Exclude<CellPhase, "idle"> }[] = [
  { at: 0.08, phase: "lit", heat: 0.15 },
  { at: 0.28, phase: "critical", heat: 0 },
  { at: 0.46, phase: "warning", heat: 0.05 },
  { at: 0.62, phase: "lit", heat: 0.5 },
  { at: 0.88, phase: "warning", heat: 0.5 },
];

/** Builds the cell buttons and returns them, without wiring any behaviour. */
const buildCells = (grid: HTMLElement, total: number) => {
  const cells: Cell[] = [];
  grid.replaceChildren();

  for (let index = 0; index < total; index += 1) {
    const button = document.createElement("button");

    button.type = "button";
    button.disabled = true;
    button.className = "overlit-board__cell";
    button.dataset.phase = "idle";
    button.setAttribute("aria-label", `Cell ${index + 1}`);
    grid.append(button);

    cells.push({ button, index, phase: "idle", timer: 0 });
  }

  return cells;
};

/**
 * The attract phase for one cell. The hero's server-rendered grid uses this
 * too, so the board does not change pattern when the script takes over.
 */
export const attractPhase = (index: number, total: number): CellPhase =>
  ATTRACT.find(({ at }) => Math.floor(at * total) === index)?.phase ?? "idle";

/** How far that cell is through its phase, from 0 to 1. The stylesheet turns it into colour. */
export const attractHeat = (index: number, total: number): number =>
  ATTRACT.find(({ at }) => Math.floor(at * total) === index)?.heat ?? 0;

const applyAttract = (cells: Cell[], total: number) => {
  cells.forEach((cell) => {
    cell.phase = attractPhase(cell.index, total);
    cell.button.dataset.phase = cell.phase;
    cell.button.style.setProperty("--heat", String(attractHeat(cell.index, total)));
  });
};

/** Restarts a one-shot CSS animation class, even on a rapid second tap. */
const flashTimers = new WeakMap<HTMLElement, number>();
const flash = (element: HTMLElement, className: string, ms: number) => {
  window.clearTimeout(flashTimers.get(element));
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  flashTimers.set(element, window.setTimeout(() => element.classList.remove(className), ms));
};

const clears = (count: number) => `${count} ${count === 1 ? "clear" : "clears"}`;

const setText = (element: HTMLElement | null, text: string) => {
  if (element && element.textContent !== text) {
    element.textContent = text;
  }
};

const setupBoard = (root: HTMLElement) => {
  const grid = root.querySelector<HTMLElement>("[data-board-grid]");
  const startButton = root.querySelector<HTMLButtonElement>("[data-board-start]");

  if (!grid || !startButton) {
    return;
  }

  const size = Number.parseInt(root.dataset.boardSize ?? "5", 10) || 5;
  const total = size * size;
  const scoreOut = root.querySelector<HTMLElement>("[data-board-score]");
  const clockOut = root.querySelector<HTMLElement>("[data-board-clock]");
  const resultOut = root.querySelector<HTMLElement>("[data-board-result]");

  const cells = buildCells(grid, total);

  let running = false;
  let paused = false;
  let score = 0;
  let remaining = CONFIG.runMs;
  let sinceSpawn = 0;
  let lastFrame = 0;
  let frameId = 0;

  const paint = (cell: Cell) => {
    cell.button.dataset.phase = cell.phase;
    cell.button.setAttribute("aria-label", `Cell ${cell.index + 1}, ${cell.phase}`);
  };

  /** Colour travels with the time left, as in the app; coarse steps limit repaints. */
  const paintHeat = (cell: Cell) => {
    const progress = cell.phase === "idle" ? 0 : 1 - cell.timer / PHASE_MS[cell.phase];
    const heat = (Math.round(progress * 20) / 20).toFixed(2);

    if (cell.button.style.getPropertyValue("--heat") !== heat) {
      cell.button.style.setProperty("--heat", heat);
    }
  };

  const setPhase = (cell: Cell, phase: CellPhase) => {
    cell.phase = phase;
    cell.timer = phase === "idle" ? 0 : PHASE_MS[phase];
    paint(cell);
    paintHeat(cell);
  };

  const renderReadouts = () => {
    const elapsed = CONFIG.runMs - Math.max(remaining, 0);

    setText(scoreOut, String(score));
    // The app counts elapsed time up rather than counting a budget down.
    setText(clockOut, (elapsed / 1000).toFixed(1));

    // Heat rises as the run gets on, which is what tints the board. Two
    // decimals keep the gradient repaint to a few times a second, not every frame.
    const heat = (elapsed / CONFIG.runMs).toFixed(2);

    if (root.style.getPropertyValue("--board-heat") !== heat) {
      root.style.setProperty("--board-heat", heat);
    }
  };

  /** Disabling the cells drops their focus, so hand it to the overlay button. */
  const disableCells = () => {
    const hadFocus = grid.contains(document.activeElement);
    cells.forEach(({ button }) => { button.disabled = true; });

    if (hadFocus) {
      startButton.focus({ preventScroll: true });
    }
  };

  const stop = (reason: "time" | "burnout") => {
    running = false;
    root.dataset.boardState = "over";
    disableCells();
    cells.forEach((cell) => setPhase(cell, "idle"));

    if (resultOut) {
      resultOut.textContent =
        reason === "burnout"
          ? `A cell burned out after ${clears(score)}.`
          : `Survived with ${clears(score)}.`;
    }

    startButton.textContent = "Play again";
    renderReadouts();

    if (frameId !== 0) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  const spawn = () => {
    const idle = cells.filter((cell) => cell.phase === "idle");

    if (!idle.length) {
      return;
    }

    const pick = idle[Math.floor(Math.random() * idle.length)];
    setPhase(pick, "lit");
  };

  const tick = (now: number) => {
    if (!running) {
      frameId = 0;
      return;
    }

    frameId = window.requestAnimationFrame(tick);

    // Never advance a cell beyond the end of the survival window.
    const delta = Math.min(now - lastFrame, 120, remaining);
    lastFrame = now;
    remaining -= delta;
    sinceSpawn += delta;

    // Spawns speed up as the clock runs down, so the last seconds bite.
    const urgency = 1 - Math.max(remaining, 0) / CONFIG.runMs;
    const spawnEvery = CONFIG.spawnMs * (1 - urgency * 0.42);

    if (sinceSpawn >= spawnEvery) {
      sinceSpawn -= spawnEvery;
      spawn();
    }

    cells.forEach((cell) => {
      // `stop` resets every cell, so a burnout earlier in this pass ends the
      // loop for the rest of it.
      if (!running || cell.phase === "idle") {
        return;
      }

      cell.timer -= delta;

      if (cell.timer > 0) {
        paintHeat(cell);
        return;
      }

      const next = NEXT_PHASE[cell.phase];

      if (next) {
        const overshoot = -cell.timer;
        setPhase(cell, next);
        cell.timer -= overshoot;
        return;
      }

      // Burnout ends the run, as it does in the app.
      flash(root, "is-hit", 320);
      stop("burnout");
    });

    if (!running) {
      return;
    }

    renderReadouts();

    if (remaining <= 0) {
      stop("time");
    }
  };

  const start = () => {
    if (document.hidden) {
      return;
    }

    if (!paused) {
      score = 0;
      remaining = CONFIG.runMs;
      sinceSpawn = 0;
      cells.forEach((cell) => setPhase(cell, "idle"));
      spawn();
    }

    const fromKeyboard = document.activeElement === startButton;
    paused = false;
    running = true;
    lastFrame = performance.now();
    cells.forEach(({ button }) => { button.disabled = false; });
    root.dataset.boardState = "playing";
    startButton.textContent = "Restart";
    renderReadouts();

    // The overlay (and the focused button) hides while playing; keep keyboard
    // players on the board instead of dropping focus to the page.
    if (fromKeyboard) {
      cells[0]?.button.focus({ preventScroll: true });
    }

    if (frameId === 0) {
      frameId = window.requestAnimationFrame(tick);
    }
  };

  grid.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const button = target.closest<HTMLButtonElement>(".overlit-board__cell");

    if (!button) {
      return;
    }

    if (!running) {
      return;
    }

    const cell = cells.find((entry) => entry.button === button);

    if (!cell || cell.phase === "idle") {
      // Hitting a dead cell is a miss, but a cheap one: no life, just noise.
      flash(button, "is-miss", 260);
      return;
    }

    score += 1;
    flash(button, "is-cleared", 320);
    setPhase(cell, "idle");
    renderReadouts();
  });

  startButton.addEventListener("click", start);

  const pause = () => {
    if (!running) {
      return;
    }

    running = false;
    paused = true;
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    root.dataset.boardState = "paused";
    disableCells();
    setText(resultOut, "Paused. Your run is waiting.");
    startButton.textContent = "Resume";
  };

  // Pause when the tab is hidden or the board is scrolled mostly out of view,
  // so a run is never lost to something the player cannot see.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
    }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio < 0.35) {
          pause();
        }
      },
      { threshold: [0, 0.35] },
    ).observe(root);
  }

  applyAttract(cells, total);
  root.dataset.boardState = "idle";
  renderReadouts();
};

/**
 * Reduced motion gets a board that is filled in and labelled rather than one
 * that flashes: same cells, same colours, no timers and no start button.
 */
const setupStaticBoard = (root: HTMLElement) => {
  const grid = root.querySelector<HTMLElement>("[data-board-grid]");

  if (!grid) {
    return;
  }

  const size = Number.parseInt(root.dataset.boardSize ?? "5", 10) || 5;
  const total = size * size;

  const cells = buildCells(grid, total);
  applyAttract(cells, total);
  cells.forEach(({ button }) => { button.disabled = true; });
  root.dataset.boardState = "static";
};

export const setupBoardDemo = () => {
  const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document
    .querySelectorAll<HTMLElement>("[data-board-demo]")
    .forEach(isReduced ? setupStaticBoard : setupBoard);
};
