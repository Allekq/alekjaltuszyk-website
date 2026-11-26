/** Circuit state lives only in this page's memory. No storage or network calls. */
/** How long one wire takes to fill; each gate passes the signal on after one stage. */
const STAGE_MS = 240;

export function setupLogicCircuits() {
  const circuits = [...document.querySelectorAll<HTMLElement>("[data-logic-circuit]")];
  if (!circuits.length) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const { signal } = events;
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  let frame = 0;

  for (const circuit of circuits) {
    if (circuit.dataset.interactive !== "true") continue;
    const inputs = { a: true, b: true };
    const buttons = [...circuit.querySelectorAll<HTMLButtonElement>("[data-input]")];
    const result = circuit.querySelector("[data-circuit-result]");
    let pending: number[] = [];
    const setSignal = (key: string, value: boolean) => {
      circuit.querySelectorAll<SVGElement>(`[data-signal="${key}"]`).forEach((node) => {
        node.dataset.high = String(value);
      });
      const text = circuit.querySelector(`[data-value="${key}"]`);
      if (text) text.textContent = String(Number(value));
    };
    // The signal travels: inputs, then the AND output, then the inverter, one
    // wire-draw apart. Reduced motion applies every stage at once.
    const render = () => {
      pending.forEach(clearTimeout);
      pending = [];
      const and = inputs.a && inputs.b;
      const stages: [string, boolean][][] = [[["a", inputs.a], ["b", inputs.b]], [["and", and]], [["out", !and]]];
      const stageMs = motion.matches ? 0 : STAGE_MS;
      circuit.style.setProperty("--logic-stage", `${stageMs}ms`);
      stages.forEach((stage, index) => {
        const apply = () => stage.forEach(([key, value]) => setSignal(key, value));
        if (!index || !stageMs) apply();
        else pending.push(window.setTimeout(apply, index * stageMs));
      });
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(inputs[button.dataset.input as "a" | "b"]));
      }
      if (result) result.textContent = `${Number(inputs.a)} AND ${Number(inputs.b)} = ${Number(and)}; NOT ${Number(and)} = ${Number(!and)}`;
    };
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const key = button.dataset.input as "a" | "b";
        inputs[key] = !inputs[key];
        render();
      }, { signal });
    }
    signal.addEventListener("abort", () => pending.forEach(clearTimeout));
    circuit.querySelectorAll<HTMLElement>(".logic-circuit__controls, [data-circuit-hint]").forEach((node) => { node.hidden = false; });
    render();
  }

  function update() {
    frame = 0;
    for (const circuit of circuits) {
      const target = circuit.closest<HTMLElement>(".workshop-project") ?? circuit;
      const rect = target.getBoundingClientRect();
      const gallery = target.closest("[data-workshop-gallery]");
      const vertical = clamp((innerHeight - rect.top) / (innerHeight * 0.7));
      const horizontal = gallery ? clamp((innerWidth - rect.left) / (rect.width * 0.85)) : 1;
      const progress = motion.matches ? 1 : Math.min(vertical, horizontal);
      // Scroll affects the card's pose, never its logic or signal values.
      circuit.style.setProperty("--logic-progress", String(progress));
      circuit.style.setProperty("--logic-tilt", `${motion.matches ? 0 : (1 - progress) * 9}deg`);
    }
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  document.addEventListener("scroll", schedule, { passive: true, capture: true, signal });
  addEventListener("resize", schedule, { passive: true, signal });
  addEventListener("pageshow", schedule, { signal });
  motion.addEventListener("change", schedule, { signal });
  addEventListener("pagehide", (event) => {
    if (!event.persisted) { events.abort(); cancelAnimationFrame(frame); }
  }, { signal });
  update();
}
