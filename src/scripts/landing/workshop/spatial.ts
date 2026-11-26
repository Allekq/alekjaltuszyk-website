import * as THREE from "three";
import { approach, sceneProgress } from "./geometry";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createIsland } from "./scenes/island";
import { worldStory } from "./world-story";
import { createLandscape } from "./scenes/terrain";
import { createWorld } from "./scenes/world";
import { createProducts } from "./scenes/products";
import type { SceneInput, SpatialModel } from "./scenes/shared";

const builders = {
  island: createIsland,
  terrain: createLandscape,
  world: createWorld,
  products: createProducts,
};
type SceneName = keyof typeof builders;
interface View {
  element: HTMLElement;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  model?: SpatialModel;
  story?: ReturnType<typeof worldStory>;
  name: SceneName;
  button: HTMLButtonElement | null;
  label: HTMLElement | null;
  visible: boolean;
  /** Measured at the start of a frame, before any view writes to the DOM. */
  rect?: DOMRect;
  progress: number;
  action: number;
  x: number;
  y: number;
  current: SceneInput;
}

/** One GPU context serves every view. Offscreen scenes do not render; idle scenes stop scheduling frames. */
export function setupSpatialScenes() {
  const elements = [
    ...document.querySelectorAll<HTMLElement>("[data-spatial-scene]"),
  ];
  if (!elements.length) return;
  let renderer: THREE.WebGLRenderer;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!context) return;
    renderer = new THREE.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return;
  } // The authored illustration remains visible without WebGL.
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  const events = new AbortController(),
    { signal } = events;
  let frame = 0,
    last = 0,
    failed = false,
    disposed = false;
  const views: View[] = elements.flatMap((element) => {
    const canvas = element.querySelector<HTMLCanvasElement>("canvas")!;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return [];
    return [
      {
        element,
        canvas,
        context,
        name: element.dataset.spatialScene as SceneName,
        button: element.querySelector<HTMLButtonElement>("button"),
        label: element.querySelector<HTMLElement>("[data-action-label]"),
        story:
          element.dataset.spatialScene === "island"
            ? worldStory(element)
            : undefined,
        visible: false,
        progress: 0,
        action: 0,
        x: 0,
        y: 0,
        current: {
          progress: element.dataset.spatialScene === "island" ? 0 : 0.25,
          pointerX: 0,
          pointerY: 0,
          action: 0,
          time: 0,
          elapsed: 0,
          reduced: media.matches,
        },
      },
    ];
  });
  const size = new THREE.Vector2();
  const channels = ["progress", "pointerX", "pointerY", "action"] as const;
  const setText = (element: HTMLElement | null, text: string) => {
    if (element && element.textContent !== text) element.textContent = text;
  };
  const request = () => {
    if (!frame && !document.hidden && !failed && !disposed)
      frame = requestAnimationFrame(render);
  };
  function showFallback() {
    failed = true;
    cancelAnimationFrame(frame);
    frame = 0;
    views.forEach(({ element, story, button }) => {
      story?.fallback();
      element.classList.remove("is-rendered");
      if (button) button.hidden = true;
    });
  }
  function render(now: number) {
    frame = 0;
    // Small decorative scenes do not need to consume a 120/144 Hz display's
    // full frame budget. Keep motion time-based and let the GPU rest between draws.
    if (last && now - last < 1000 / 60 - 0.5) {
      request();
      return;
    }
    const dt = Math.min((now - last) / 1000 || 1 / 60, 0.05);
    last = now;
    let unsettled = false;
    // Read every layout value first: a write to one view (button label, canvas
    // size, story status) would otherwise force a fresh layout for the next.
    for (const view of views) {
      view.rect = undefined;
      if (!view.visible) continue;
      const rect = view.canvas.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        rect.bottom <= 0 ||
        rect.top >= innerHeight
      )
        continue;
      view.rect = rect;
      view.progress =
        view.story?.progress() ??
        sceneProgress(rect.top, rect.height, innerHeight);
    }
    for (const view of views) {
      const rect = view.rect;
      if (!rect) continue;
      try {
        if (!view.model)
          view.model =
            view.name === "products"
              ? createProducts(
                  environment.texture,
                  view.element.dataset.productIds!.split(","),
                )
              : builders[view.name](environment.texture);
        const target = {
          progress: media.matches && !view.story ? 0.6 : view.progress,
          pointerX: media.matches ? 0 : view.x,
          pointerY: media.matches ? 0 : view.y,
          action: view.action,
        };
        for (const key of channels) {
          if (key === "action" && view.model.actionDuration) {
            view.current.action = view.action;
            continue;
          }
          const delta = target[key] - view.current[key];
          view.current[key] = approach(
            view.current[key],
            target[key],
            dt,
            media.matches,
          );
          if (Math.abs(delta) >= 0.0005) unsettled = true;
        }
        view.current.reduced = media.matches;
        view.current.time = now / 1000;
        const duration = view.model.actionDuration ?? 0;
        if (view.action > 0 && view.current.elapsed < duration) {
          view.current.elapsed = media.matches
            ? duration
            : Math.min(duration, view.current.elapsed + dt);
          if (view.current.elapsed < duration) unsettled = true;
        }
        view.model.update(view.current);
        // The finished island stays gently alive only while it is on screen.
        if (
          view.name === "island" &&
          !media.matches &&
          view.current.progress > 0.96
        )
          unsettled = true;
        const dpr = Math.min(
          devicePixelRatio || 1,
          coarse.matches ? 1.25 : 1.5,
        );
        const width = Math.round(rect.width * dpr),
          height = Math.round(rect.height * dpr);
        if (view.canvas.width !== width || view.canvas.height !== height) {
          view.canvas.width = width;
          view.canvas.height = height;
        }
        renderer.getSize(size);
        if (size.x !== width || size.y !== height)
          renderer.setSize(width, height, false);
        view.model.camera.aspect = rect.width / rect.height;
        // Keep each scene inside tall phone canvases, including its shadows.
        view.model.camera.zoom =
          view.name === "island"
            ? Math.min(1, view.model.camera.aspect / 1.02)
            : Math.min(1, view.model.camera.aspect / 1.05);
        view.model.camera.updateProjectionMatrix();
        renderer.render(view.model.scene, view.model.camera);
        view.context.clearRect(0, 0, width, height);
        view.context.drawImage(renderer.domElement, 0, 0);
        if (!view.element.classList.contains("is-rendered"))
          view.element.classList.add("is-rendered");
        const { button } = view;
        if (button) {
          const busy = view.action > 0 && view.current.elapsed < duration;
          if (button.hidden) button.hidden = false;
          if (button.disabled !== busy) button.disabled = busy;
          const labels = view.model.actionLabels;
          if (labels)
            setText(
              view.label,
              busy ? "Watch this…" : labels[view.action % labels.length],
            );
        }
        view.story?.update(view.current.progress);
      } catch {
        showFallback();
        break;
      }
    }
    if (unsettled) request();
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const view = views.find((view) => view.element === entry.target);
        if (view) view.visible = entry.isIntersecting;
      }
      request();
    },
    { rootMargin: "100px" },
  );
  const resize = new ResizeObserver(request);
  for (const view of views) {
    view.story?.enable();
    observer.observe(view.element);
    resize.observe(view.element);
    view.element.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse" || media.matches) return;
        const rect = view.element.getBoundingClientRect();
        view.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        view.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        request();
      },
      { signal, passive: true },
    );
    view.element.addEventListener(
      "pointerleave",
      () => {
        view.x = 0;
        view.y = 0;
        request();
      },
      { signal },
    );
    const { button } = view;
    button?.addEventListener(
      "click",
      () => {
        if (button.disabled) return;
        view.action += 1;
        view.current.elapsed = 0;
        // Lock immediately, before the next frame, so a fast double tap cannot
        // restart an encounter or confuse the completion state.
        if (view.model?.actionDuration && !media.matches) {
          button.disabled = true;
          setText(view.label, "Watch this…");
        }
        request();
      },
      { signal },
    );
  }
  addEventListener("scroll", request, { passive: true, signal });
  addEventListener("resize", request, { passive: true, signal });
  media.addEventListener("change", request, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        last = performance.now();
        request();
      }
    },
    { signal },
  );
  renderer.domElement.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      showFallback();
    },
    { signal },
  );
  addEventListener("pageshow", request, { signal });
  addEventListener(
    "pagehide",
    (event) => {
      if (event.persisted) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      disposed = true;
      events.abort();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      const resources = new Set<{ dispose: () => void }>();
      views.forEach((view) =>
        view.model?.scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          resources.add(object.geometry);
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((mat) => {
            resources.add(mat);
            Object.values(mat).forEach((value) => {
              if (
                value instanceof THREE.Texture &&
                value !== environment.texture
              )
                resources.add(value);
            });
          });
        }),
      );
      resources.forEach((resource) => resource.dispose());
      environment.dispose();
      renderer.dispose();
    },
    { signal },
  );
  request();
}
