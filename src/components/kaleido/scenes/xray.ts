import { BoxGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Vector2 } from "three";
import type { SceneFactory } from "../engine/types";
import { damp, litScene, painted } from "./kit";

export type XRayControls = { active: number | null; hover?(index: number | null): void };

const W = 3.1;
const H = 2.05;
const INK = "#17104d";

type Paint = (ctx: CanvasRenderingContext2D) => void;
const bar = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = h / 2) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};
const line = (ctx: CanvasRenderingContext2D, points: [number, number][], width = 22) => {
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const circle = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, filled = true) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (filled) ctx.fill();
  else ctx.stroke();
};

/** What each area of the report looks at, front sheet first, in the order of `auditChecks`. */
const SHEETS: readonly { colour: string; paint: Paint }[] = [
  { colour: "#ffe14d", paint: (c) => { c.lineWidth = 20; circle(c, 384, 256, 150, false); circle(c, 384, 172, 24); line(c, [[300, 224], [384, 240], [468, 224]]); line(c, [[384, 240], [384, 292]], 36); line(c, [[336, 362], [384, 290], [432, 362]]); } },
  { colour: "#ffae66", paint: (c) => { c.lineWidth = 34; c.lineCap = "round"; c.beginPath(); c.arc(384, 330, 190, Math.PI, Math.PI * 2); c.stroke(); line(c, [[384, 330], [478, 222]], 24); circle(c, 384, 330, 30); } },
  { colour: "#a3dcff", paint: (c) => { c.lineWidth = 14; c.beginPath(); c.roundRect(110, 120, 548, 92, 46); c.stroke(); circle(c, 164, 166, 18, false); bar(c, 210, 156, 240, 20); bar(c, 110, 262, 380, 30); bar(c, 110, 312, 500, 16); bar(c, 110, 366, 300, 30); bar(c, 110, 416, 460, 16); } },
  { colour: "#ffb8d6", paint: (c) => { bar(c, 110, 90, 420, 62, 14); bar(c, 110, 186, 548, 18); bar(c, 110, 222, 500, 18); bar(c, 110, 258, 530, 18); bar(c, 110, 330, 200, 76, 38); c.lineWidth = 12; c.beginPath(); c.roundRect(340, 330, 200, 76, 38); c.stroke(); } },
  { colour: "#a9e6a4", paint: (c) => { c.lineWidth = 20; c.beginPath(); c.roundRect(282, 62, 204, 388, 38); c.stroke(); bar(c, 318, 112, 132, 100, 14); bar(c, 318, 236, 132, 18); bar(c, 318, 270, 96, 18); bar(c, 318, 350, 132, 50); } },
  { colour: "#d2c6ff", paint: (c) => { bar(c, 254, 232, 260, 204, 34); c.lineWidth = 34; c.beginPath(); c.arc(384, 226, 82, Math.PI, Math.PI * 2); c.stroke(); c.fillStyle = "#d2c6ff"; circle(c, 384, 318, 26); bar(c, 374, 326, 20, 56); } },
  { colour: "#ffffff", paint: (c) => { c.beginPath(); c.arc(384, 208, 124, Math.PI * 0.86, Math.PI * 2.14); c.lineTo(384, 440); c.closePath(); c.fill(); c.fillStyle = "#ffffff"; circle(c, 384, 208, 48); } },
];

/** A web page pulled apart into the seven areas the audit scores. Pointing at a sheet, or its name, lifts it out. */
export const createXRay: SceneFactory<XRayControls> = ({ renderer }, controls) => {
  const lit = litScene(renderer);
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.z = 11;
  const stack = new Group();
  lit.scene.add(stack);
  const box = new BoxGeometry(W, H, 0.07);
  const face = new PlaneGeometry(W, H);

  const sheets = SHEETS.map(({ colour, paint }, i) => {
    const sheet = new Group();
    const body = new Mesh(box, new MeshStandardMaterial({ color: colour, roughness: 0.4, transparent: true }));
    const map = painted(768, 512, (ctx) => {
      ctx.fillStyle = colour;
      ctx.fillRect(0, 0, 768, 512);
      ctx.fillStyle = ctx.strokeStyle = INK;
      paint(ctx);
    });
    const print = new Mesh(face, new MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
    print.position.z = 0.037;
    sheet.add(body, print);
    sheet.userData.index = i;
    stack.add(sheet);
    return { sheet, body, print, lift: 0 };
  });

  // The reader: a sheet of light that passes down through the stack.
  /* The scanner is a hoop of light that passes over the whole stack. */
  const beam = new Group();
  const light = new MeshBasicMaterial({ color: "#5cc8ff" });
  const [reach, depth] = [W * 1.08, 4.9];
  for (const side of [-1, 1]) {
    const long = new Mesh(new BoxGeometry(0.028, 0.028, depth), light);
    long.position.x = (side * reach) / 2;
    const short = new Mesh(new BoxGeometry(reach, 0.028, 0.028), light);
    short.position.z = (side * depth) / 2;
    beam.add(long, short);
  }
  stack.add(beam);

  const ray = new Raycaster();
  const at = new Vector2();
  const spin = { x: 0.5, y: -0.86 };
  let gap = 0.05;
  let told: number | null = null;

  return {
    scene: lit.scene,
    camera,
    resize({ width, height }) {
      camera.aspect = width / height;
      camera.position.z = 9.8 * Math.max(1, 1.14 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    update({ time, delta, pointer, still }) {
      gap = damp(gap, 0.7, still ? 60 : 1.6, delta);
      if (pointer.down) {
        spin.y += pointer.dragX * 0.006;
        spin.x += pointer.dragY * 0.005;
      } else {
        spin.y = damp(spin.y, -0.86 + (pointer.over && !still ? pointer.x * 0.35 : Math.sin(time * 0.4) * (still ? 0 : 0.12)), 3, delta);
        spin.x = damp(spin.x, 0.5 - (pointer.over && !still ? pointer.y * 0.2 : 0), 3, delta);
      }
      stack.rotation.set(spin.x, spin.y, 0.06);

      let found: number | null = null;
      if (pointer.over && !pointer.down) {
        ray.setFromCamera(at.set(pointer.x, pointer.y), camera);
        const hit = ray.intersectObjects(sheets.map((s) => s.body))[0];
        found = (hit?.object.parent?.userData.index as number | undefined) ?? null;
      }
      if (found !== told) {
        told = found;
        controls.hover?.(found);
      }
      const active = controls.active ?? found;

      sheets.forEach((s, i) => {
        s.lift = damp(s.lift, active === i ? 1 : 0, 8, delta);
        s.sheet.position.set(s.lift * 0.35, s.lift * 1.05 + (still ? 0 : Math.sin(time * 1.1 + i * 0.6) * 0.03), (3 - i) * gap);
        const opacity = active === null || active === i ? 1 : 0.5;
        for (const mesh of [s.body, s.print]) mesh.material.opacity = damp(mesh.material.opacity, opacity, 8, delta);
      });
      beam.visible = !still;
      beam.position.y = MathUtils.lerp(H * 0.62, -H * 0.62, 0.5 - 0.5 * Math.cos(time * 0.9));
    },
    dispose: lit.dispose,
  };
};
