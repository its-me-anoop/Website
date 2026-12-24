import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SceneFactory } from "./engine/types";
import { StageCanvas } from "./StageCanvas";

const engine = vi.hoisted(() => ({ able: true, made: [] as { controls: object; dispose: () => void; invalidate: () => void }[] }));
vi.mock("./engine/stage", () => ({
  canDraw3D: () => engine.able,
  Stage: class {
    dispose = vi.fn();
    invalidate = vi.fn();
    constructor(_: HTMLElement, __: unknown, public controls: object, options: { onReady(): void }) {
      engine.made.push(this);
      options.onReady();
    }
  },
}));

let arrive: () => Promise<void>;
beforeEach(() => {
  engine.able = true;
  engine.made.length = 0;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => Promise<void>) {
        arrive = () => act(async () => callback([{ isIntersecting: true }]));
      }
      observe() {}
      disconnect() {}
    }
  );
});
afterEach(() => vi.unstubAllGlobals());

const load = vi.fn(async () => (() => ({})) as unknown as SceneFactory<{ value: number }>);
const stage = (value: number) => <StageCanvas load={load} controls={{ value }} fallback={<p>Still picture</p>} />;
const host = () => document.querySelector("[data-scene]")!;

describe("StageCanvas", () => {
  beforeEach(() => load.mockClear());

  it("fetches nothing until it is near the window", async () => {
    render(stage(1));
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByText("Still picture")).toBeInTheDocument();
    await arrive();
    expect(load).toHaveBeenCalledOnce();
    expect(host()).toHaveAttribute("data-ready");
  });

  it("keeps the fallback when the browser cannot draw 3D", async () => {
    engine.able = false;
    render(stage(1));
    await arrive();
    expect(load).not.toHaveBeenCalled();
    expect(host()).not.toHaveAttribute("data-ready");
    expect(screen.getByText("Still picture")).toBeInTheDocument();
  });

  it("hands new values to the running scene without rebuilding it", async () => {
    const { rerender } = render(stage(1));
    await arrive();
    rerender(stage(2));
    expect(engine.made).toHaveLength(1);
    expect(engine.made[0].controls).toEqual({ value: 2 });
    expect(engine.made[0].invalidate).toHaveBeenCalled();
  });

  it("releases the scene when it leaves the page", async () => {
    const { unmount } = render(stage(1));
    await arrive();
    unmount();
    expect(engine.made[0].dispose).toHaveBeenCalledOnce();
  });
});
