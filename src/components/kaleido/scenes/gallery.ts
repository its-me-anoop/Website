import {
  BufferAttribute, DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, Raycaster, Shape, ShapeGeometry, Vector2, type Object3D, type Texture,
} from "three";
import type { SceneFactory } from "../engine/types";
import { damp, litScene, painted } from "./kit";

export type GalleryItem = { key: string; src: string; aspect: number; back: string };

export type GalleryControls = {
  items: readonly GalleryItem[];
  /** Keys in view, in order; the rest fly off. */
  shown: readonly string[];
  active: string;
  pick(key: string): void;
};

/** Half a screen, hinged on x = 0, with the outer corners rounded like the site's own frames. */
function leaf(width: number, height: number, side: -1 | 1, inset = 0): ShapeGeometry {
  const w = width / 2 - inset;
  const h = height / 2 - inset;
  const r = Math.min(width, height) * 0.05;
  const shape = new Shape();
  shape.moveTo(0, -h);
  shape.lineTo(side * (w - r), -h);
  shape.quadraticCurveTo(side * w, -h, side * w, -h + r);
  shape.lineTo(side * w, h - r);
  shape.quadraticCurveTo(side * w, h, side * (w - r), h);
  shape.lineTo(0, h);
  const geometry = new ShapeGeometry(shape, 8);
  const at = geometry.getAttribute("position");
  const uv = new Float32Array(at.count * 2);
  for (let i = 0; i < at.count; i++) {
    uv[i * 2] = at.getX(i) / width + 0.5;
    uv[i * 2 + 1] = at.getY(i) / height + 0.5;
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  return geometry;
}

/** Painted onto its backing first: SVGs then come in at a readable size, and cut-outs keep a ground. */
function loadTexture({ src, aspect, back }: GalleryItem, done: (texture: Texture) => void) {
  const image = new Image();
  image.onload = () => {
    const width = src.endsWith(".svg") ? 768 : Math.min(1280, image.naturalWidth);
    done(
      painted(width, Math.round(width / aspect), (ctx) => {
        ctx.fillStyle = back;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height);
      })
    );
  };
  image.src = src;
}

type Card = { item: GalleryItem; root: Group; halves: Group[]; open: number; seed: number; fit: number };

/**
 * Every project is a screen hinged down the middle, so it beats like a
 * pair of wings. The chosen one flies forward and opens flat to be
 * read; the others keep fluttering behind it and can be picked.
 */
export const createGallery: SceneFactory<GalleryControls> = ({ renderer, invalidate }, controls) => {
  const lit = litScene(renderer);
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.z = 9;
  const flock = new Group();
  lit.scene.add(flock);
  let bounds = { w: 4, h: 3 };
  const spin = { x: 0, y: 0 };

  const cards: Card[] = controls.items.map((item, index) => {
    const height = Math.min(1, 1.35 / item.aspect);
    const width = height * item.aspect;
    const root = new Group();
    const front = new MeshBasicMaterial({ color: item.back, toneMapped: false });
    const back = new MeshStandardMaterial({ color: item.back, roughness: 0.55, side: DoubleSide });
    const halves = ([-1, 1] as const).map((side) => {
      const half = new Group();
      const face = new Mesh(leaf(width, height, side, height * 0.018), front);
      face.position.z = 0.012;
      half.add(face, new Mesh(leaf(width, height, side), back));
      root.add(half);
      return half;
    });
    root.userData.key = item.key;
    root.position.set((index % 2 ? 1 : -1) * 6, 3, -6);
    flock.add(root);
    loadTexture(item, (texture) => {
      front.map = texture;
      front.color.set("#ffffff");
      front.needsUpdate = true;
      invalidate();
    });
    return { item, root, halves, open: 1.2, seed: index * 1.7, fit: 1 / width };
  });

  const ray = new Raycaster();
  const at = new Vector2();
  const under = (x: number, y: number) => {
    ray.setFromCamera(at.set(x, y), camera);
    let node: Object3D | null = ray.intersectObject(flock, true)[0]?.object ?? null;
    while (node && !node.userData.key) node = node.parent;
    return (node?.userData.key as string | undefined) ?? null;
  };

  return {
    scene: lit.scene,
    camera,
    resize({ width, height }) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const h = Math.tan(MathUtils.degToRad(17)) * 9 * 2;
      bounds = { w: h * camera.aspect, h };
    },
    update({ time, delta, pointer, still }) {
      const { shown, active } = controls;
      const others = shown.filter((key) => key !== active);
      const hover = pointer.over && !pointer.down ? under(pointer.x, pointer.y) : null;
      renderer.domElement.style.cursor = hover && hover !== active ? "pointer" : pointer.down ? "grabbing" : "grab";
      if (pointer.down) {
        spin.y += pointer.dragX * 0.008;
        spin.x += pointer.dragY * 0.005;
      } else {
        spin.y = damp(spin.y, pointer.over && !still ? pointer.x * 0.22 : -0.12, 3, delta);
        spin.x = damp(spin.x, pointer.over && !still ? -pointer.y * 0.12 : 0.04, 3, delta);
      }

      for (const card of cards) {
        const { root, item, halves, seed } = card;
        const isActive = item.key === active;
        const place = others.indexOf(item.key);
        const hidden = !isActive && place < 0;
        let [x, y, z, scale, open, tilt] = [0, 0, 0, 0, 0, 0];
        if (isActive) {
          const byWidth = Math.min(bounds.w * 0.7, 5.6) * card.fit;
          scale = Math.min(byWidth, bounds.h * 0.62);
          y = -bounds.h * 0.07 + Math.sin(time * 0.9) * 0.05;
          open = 0.1 + Math.sin(time * 1.6) * 0.07;
        } else if (hidden) {
          x = Math.sin(seed * 9) * bounds.w;
          y = bounds.h * 1.2;
          z = -5;
          open = 1.2;
        } else {
          const angle = (place / Math.max(1, others.length)) * Math.PI * 2 + (still ? 0.4 : time * 0.07);
          x = Math.cos(angle) * bounds.w * 0.43;
          y = Math.sin(angle) * bounds.h * 0.5 + bounds.h * 0.06;
          z = -3 - Math.sin(angle) * 1.1;
          scale = Math.min(bounds.w * 0.24, 1.2) * Math.min(1, card.fit * 1.2) * (hover === item.key ? 1.25 : 1);
          open = hover === item.key ? 0.25 : still ? 0.6 : 0.68 + Math.sin(time * 5.2 + seed) * 0.42;
          tilt = Math.sin(seed * 3) * 0.35;
        }
        const speed = isActive ? 4.2 : 2.6;
        root.position.set(damp(root.position.x, x, speed, delta), damp(root.position.y, y, speed, delta), damp(root.position.z, z, speed, delta));
        root.scale.setScalar(damp(root.scale.x, Math.max(scale, 0.0001), speed, delta));
        root.rotation.y = isActive ? damp(root.rotation.y, spin.y, 9, delta) : damp(root.rotation.y, tilt, 3, delta);
        root.rotation.x = damp(root.rotation.x, isActive ? spin.x : 0.15, 6, delta);
        root.rotation.z = damp(root.rotation.z, isActive ? 0 : tilt, 4, delta);
        card.open = damp(card.open, open, isActive ? 5 : 14, delta);
        halves[0].rotation.y = card.open;
        halves[1].rotation.y = -card.open;
      }
    },
    press(pointer) {
      const key = under(pointer.x, pointer.y);
      if (key && key !== controls.active) controls.pick(key);
    },
    dispose: lit.dispose,
  };
};
