import type { Camera, Scene, WebGLRenderer } from "three";

export type Size = { width: number; height: number };

/** Where the visitor's pointer is, over one stage. x and y run -1..1, y up. */
export type Pointer = {
  x: number;
  y: number;
  over: boolean;
  down: boolean;
  /** Pixels dragged since the last frame. */
  dragX: number;
  dragY: number;
};

export type Frame = {
  /** Seconds since the stage began. */
  time: number;
  /** Seconds since the last frame; very large when still, so springs land at once. */
  delta: number;
  pointer: Pointer;
  /** Reduced motion: draw the finished state, with nothing left moving. */
  still: boolean;
};

export type StageEnv = {
  renderer: WebGLRenderer;
  /** A small or touch screen: draw less. Says nothing about the layout. */
  compact: boolean;
  /** Words above the scene rather than beside it. Can change when a window is resized or a phone unfolded. */
  stacked(): boolean;
  /** Ask for a fresh frame, for something that finished loading. */
  invalidate(): void;
};

/** One 3D scene. The stage owns the renderer, clock and pointer; a scene only draws itself. */
export interface StageScene {
  readonly scene: Scene;
  readonly camera: Camera;
  resize(size: Size): void;
  update(frame: Frame): void;
  /** A click or tap that was not a drag. */
  press?(pointer: Pointer): void;
  dispose(): void;
}

/** `controls` is a plain object React writes and the scene reads each frame. */
export type SceneFactory<C> = (env: StageEnv, controls: C) => StageScene;
