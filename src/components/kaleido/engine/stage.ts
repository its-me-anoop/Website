import { WebGLRenderer } from "three";
import { STACKED } from "./layout";
import type { Pointer, SceneFactory, StageScene } from "./types";

export type StageOptions = { still: boolean; onReady?: () => void; pointerTarget?: HTMLElement };

/**
 * Runs one scene in one element: renderer, clock, pointer, resizing and
 * clean-up. It draws only while the element is on screen and the tab is
 * visible, and lowers its own resolution if the device cannot keep up.
 */
export class Stage<C> {
  private readonly renderer: WebGLRenderer;
  private readonly view: StageScene;
  private readonly listeners = new AbortController();
  private readonly resizer: ResizeObserver;
  private readonly watcher: IntersectionObserver;
  private readonly pointer: Pointer = { x: 0, y: 0, over: false, down: false, dragX: 0, dragY: 0 };
  private handle = 0;
  private visible = false;
  private last = 0;
  private time = 0;
  private travelled = 0;
  private slow = 0;
  private ratio: number;
  private ready = false;

  constructor(private readonly host: HTMLElement, factory: SceneFactory<C>, controls: C, private readonly options: StageOptions) {
    const compact = window.matchMedia("(max-width: 839px), (pointer: coarse)").matches;
    this.ratio = Math.min(window.devicePixelRatio || 1, compact ? 1.6 : 1.75);
    this.renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.domElement.className = "stage-canvas";
    host.appendChild(this.renderer.domElement);
    this.view = factory({ renderer: this.renderer, compact, stacked: () => window.matchMedia(STACKED).matches, invalidate: this.invalidate }, controls);
    this.listen(options.pointerTarget ?? host);
    this.resizer = new ResizeObserver(this.resize);
    this.resizer.observe(host);
    this.watcher = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.invalidate();
    });
    this.watcher.observe(host);
    this.resize();
  }

  readonly invalidate = () => {
    if (this.handle || !this.visible || document.hidden) return;
    this.last = 0;
    this.handle = requestAnimationFrame(this.tick);
  };

  dispose() {
    cancelAnimationFrame(this.handle);
    this.handle = -1;
    this.listeners.abort();
    this.resizer.disconnect();
    this.watcher.disconnect();
    this.view.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private readonly tick = (now: number) => {
    this.handle = 0;
    if (!this.visible || document.hidden) return;
    const { still } = this.options;
    const delta = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0.016;
    if (this.last) this.watchSpeed(now - this.last);
    this.last = now;
    if (!still) this.time += delta;
    this.view.update({ time: still ? 4 : this.time, delta: still ? 60 : delta, pointer: this.pointer, still });
    this.pointer.dragX = 0;
    this.pointer.dragY = 0;
    this.renderer.render(this.view.scene, this.view.camera);
    if (!this.ready) {
      this.ready = true;
      this.options.onReady?.();
    }
    if (!still) this.handle = requestAnimationFrame(this.tick);
  };

  /** Forty slow frames in a row, and the picture gets a little softer rather than the motion rougher. */
  private watchSpeed(ms: number) {
    this.slow = ms > 26 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 40 || this.ratio <= 0.8) return;
    this.slow = 0;
    this.ratio = Math.max(0.8, this.ratio * 0.8);
    this.renderer.setPixelRatio(this.ratio);
    this.resize();
  }

  private readonly resize = () => {
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.view.resize({ width, height });
    this.invalidate();
  };

  private listen(target: HTMLElement) {
    const { signal } = this.listeners;
    const p = this.pointer;
    const place = (e: PointerEvent) => {
      const box = this.host.getBoundingClientRect();
      p.x = ((e.clientX - box.left) / box.width) * 2 - 1;
      p.y = 1 - ((e.clientY - box.top) / box.height) * 2;
      p.over = Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
    };
    const wake = () => this.options.still && this.invalidate();
    target.addEventListener("pointermove", (e) => {
      place(e);
      if (p.down) {
        p.dragX += e.movementX;
        p.dragY += e.movementY;
        this.travelled += Math.abs(e.movementX) + Math.abs(e.movementY);
      }
      wake();
    }, { signal });
    target.addEventListener("pointerdown", (e) => {
      place(e);
      p.down = true;
      this.travelled = 0;
    }, { signal });
    window.addEventListener("pointerup", (e) => {
      if (p.down && this.travelled < 8 && !(e.target as Element | null)?.closest?.("a, button, input, textarea, label")) {
        this.view.press?.(p);
        this.invalidate();
      }
      p.down = false;
      if (e.pointerType !== "mouse") p.over = false;
    }, { signal });
    window.addEventListener("pointercancel", () => { p.down = false; p.over = false; }, { signal });
    target.addEventListener("pointerleave", () => { p.over = false; wake(); }, { signal });
    document.addEventListener("visibilitychange", this.invalidate, { signal });
  }
}

/** Whether this browser can draw at all; asked once, before anything heavy is fetched. */
export function canDraw3D(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}
