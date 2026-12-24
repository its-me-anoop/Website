import * as T from "three";
import { build } from "./models";
import { display } from "./displays";

export function mount(canvas: HTMLCanvasElement, index: number) {
  const hero = canvas.closest(".flight");
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene();
  const cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 60);
  cam.position.z = 12;
  const source = document.createElement("canvas");
  source.width = 512;
  source.height = 384;
  const ctx = source.getContext("2d")!;
  const tex = new T.CanvasTexture(source);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = build(index, tex);
  scene.add(current);
  let startX = 0,
    startY = 0,
    spin = 0,
    tilt = 0,
    base = 0,
    baseTilt = 0,
    px = 0,
    py = 0;
  let yaw = 0,
    pitch = 0,
    held = false,
    dragged = false,
    lastFrame = -1,
    active = false;
  let frame = 0,
    visible = false,
    switchTime = 0,
    prev = 0;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const size = Math.max(5.45, (6.92 * h) / w);
    cam.top = size / 2;
    cam.bottom = -size / 2;
    cam.right = (size * w) / h / 2;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(w, h, false);
    schedule();
  }
  function paint(t = 0) {
    display(ctx, index, active, t);
    tex.needsUpdate = true;
  }
  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(update);
  }
  function update(time: number) {
    frame = 0;
    if (!visible || renderer.getContext().isContextLost()) return;
    const motion = !reduce.matches && canvas.dataset.paused !== "true";
    // Decouple the idle animation from the monitor refresh rate.
    if (motion && !held && time - prev < 1000 / 45) {
      schedule();
      return;
    }
    const scroll =
      motion && hero
        ? Math.min(1, Math.max(0, window.scrollY / hero.clientHeight))
        : 0;
    const k = motion ? 1 - Math.exp(-Math.min(time - prev, 80) * 0.014) : 1;
    prev = time;
    const t = motion ? time / 1000 : 0;
    yaw += (spin + px * 0.13 - yaw) * k;
    pitch += (tilt + py * 0.09 - pitch) * k;
    const entry =
      switchTime && motion
        ? Math.max(0, 1 - (time - switchTime) / 580) ** 3
        : 0;
    current.rotation.set(
      0.334 + pitch,
      -0.49 + yaw + entry * 1.8 + scroll * 0.7,
      -0.085 + Math.sin(t * 1.24) * 0.016,
      "ZXY",
    );
    current.position.set(-0.08, -0.12 + Math.sin(t * 1.84) * 0.063, 0);
    const fit =
      1 -
      Math.min(
        0.16,
        Math.abs(pitch) * 0.26 + Math.abs(Math.sin(yaw / 2)) * 0.08,
      );
    current.scale.setScalar(fit * (1 - entry * 0.62) * (1 - scroll * 0.16));
    const displayFrame =
      index === 3 ? Math.floor(t * 10) : Number(t % 4.5 > 4.34);
    if (lastFrame !== displayFrame) {
      lastFrame = displayFrame;
      paint(t);
    }
    renderer.render(scene, cam);
    if (!canvas.hasAttribute("data-ready"))
      canvas.setAttribute("data-ready", "");
    if (motion) schedule();
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    held = true;
    dragged = false;
    startX = e.clientX;
    startY = e.clientY;
    base = spin;
    baseTilt = tilt;
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (held) {
      const dx = e.clientX - startX,
        dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) dragged = true;
      spin = base + dx * 0.011;
      tilt = T.MathUtils.clamp(baseTilt + dy * 0.006, -0.85, 0.85);
    } else if (!reduce.matches) {
      const rect = canvas.getBoundingClientRect();
      px = (2 * (e.clientX - rect.left)) / rect.width - 1;
      py = (2 * (e.clientY - rect.top)) / rect.height - 1;
    }
    schedule();
  }
  function leave() {
    px = py = 0;
  }
  function up() {
    held = false;
  }
  function activate() {
    if (dragged) {
      dragged = false;
      return;
    }
    active = !active;
    paint();
    schedule();
  }
  function dispose(g: T.Group) {
    g.traverse((m) => {
      if (m instanceof T.Mesh) {
        m.geometry.dispose();
        m.material.dispose();
      }
    });
    scene.remove(g);
  }
  const pauseObserver = new MutationObserver(schedule);
  pauseObserver.observe(canvas, {
    attributes: true,
    attributeFilter: ["data-paused"],
  });
  const resizeObserver = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    schedule();
  });
  observer.observe(canvas);
  resizeObserver.observe(canvas);
  paint();
  resize();
  canvas.addEventListener("webglcontextrestored", schedule);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("click", activate);
  reduce.addEventListener("change", schedule);
  return {
    show(next: number) {
      if (index === next) return;
      index = next;
      dispose(current);
      current = build(index, tex);
      scene.add(current);
      switchTime = performance.now();
      yaw = pitch = spin = tilt = 0;
      active = dragged = false;
      paint();
      schedule();
    },
    key(key: string) {
      if (key === "Enter" || key === " ") {
        dragged = false;
        activate();
      } else if (key === "ArrowLeft") spin -= 0.4;
      else if (key === "ArrowRight") spin += 0.4;
      else if (key === "Home") spin = tilt = px = py = 0;
      else return;
      schedule();
    },
    destroy() {
      observer.disconnect();
      resizeObserver.disconnect();
      pauseObserver.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextrestored", schedule);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", activate);
      reduce.removeEventListener("change", schedule);
      dispose(current);
      tex.dispose();
      renderer.dispose();
    },
  };
}
