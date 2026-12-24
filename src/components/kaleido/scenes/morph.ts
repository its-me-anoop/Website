import {
  CatmullRomCurve3, DoubleSide, Group, LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, PerspectiveCamera, Shape, ShapeGeometry,
  SphereGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from "three";
import { smooth } from "../engine/timeline";
import type { SceneFactory } from "../engine/types";
import { damp, litScene, makeButterfly } from "./kit";

/** 0 egg, 1 caterpillar, 2 chrysalis, 3 butterfly, and everything between. */
export type MorphControls = { stage: number };

const matt = (color: string, roughness = 0.6) => new MeshStandardMaterial({ color, roughness });

function curledLeaf(length: number, width: number): BufferGeometry {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(length * 0.25, width, length * 0.7, width * 0.85, length, 0);
  shape.bezierCurveTo(length * 0.7, -width * 0.85, length * 0.25, -width, 0, 0);
  const geometry = new ShapeGeometry(shape, 24);
  const at = geometry.getAttribute("position");
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i) / length;
    at.setZ(i, Math.abs(at.getY(i)) * 0.35 - x * x * 0.35);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** An egg with the raised ribs a real one has. */
function ribbedEgg(): BufferGeometry {
  const geometry = new SphereGeometry(0.5, 72, 40);
  const at = geometry.getAttribute("position");
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
    const rib = 1 + 0.05 * Math.cos(Math.atan2(z, x) * 14) * (1 - Math.abs(y) * 1.6);
    at.setXYZ(i, x * rib, y * 1.3, z * rib);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export const createMorph: SceneFactory<MorphControls> = ({ renderer }, controls) => {
  const lit = litScene(renderer);
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const world = new Group();
  lit.scene.add(world);

  // The twig everything happens on.
  const twigPath = new CatmullRomCurve3([[-11, 1.1, -1.4], [-4.2, 1.5, -0.6], [-2, 1.28, -0.2], [0, 1.45, 0], [2.1, 1.75, -0.3], [4.4, 2.05, -0.8], [11, 2.3, -1.6]].map((p) => new Vector3(...p)));
  world.add(new Mesh(new TubeGeometry(twigPath, 120, 0.085, 10), matt("#5a3a2e", 0.85)));
  const leafMaterial = matt("#1f8a4c", 0.5);
  leafMaterial.side = DoubleSide;
  const paleLeaf = matt("#46b866", 0.5);
  paleLeaf.side = DoubleSide;
  const addLeaf = (x: number, y: number, z: number, turn: number, size: number, tone = leafMaterial) => {
    const leaf = new Mesh(curledLeaf(1.7 * size, 0.42 * size), tone);
    leaf.position.set(x, y, z);
    leaf.rotation.set(-0.7, 0.2, turn);
    world.add(leaf);
    return leaf;
  };
  addLeaf(-2.1, 1.3, -0.2, 0.9, 0.9, paleLeaf);
  addLeaf(2, 1.75, -0.3, 0.75, 1, leafMaterial);
  addLeaf(1.5, 1.6, -0.4, -0.7, 0.8, paleLeaf);
  addLeaf(-3, 1.35, -0.4, 2.4, 0.8);
  addLeaf(4.6, 2.05, -0.8, -0.5, 1.1, paleLeaf);
  addLeaf(-5.2, 1.45, -0.7, 0.6, 1.2);
  addLeaf(6, 2.12, -0.9, 0.35, 1);
  addLeaf(-6.4, 1.4, -0.9, 2.6, 1.1, paleLeaf);

  // The big leaf below, where the egg is laid and the caterpillar walks.
  const stage = new Mesh(curledLeaf(5.4, 1.15), leafMaterial);
  stage.position.set(-2.55, -0.92, 0);
  stage.rotation.set(-0.92, 0, 0.03);
  world.add(stage);
  const vein = new Mesh(new TubeGeometry(new CatmullRomCurve3([0.35, 1.4, 2.6, 3.8, 4.7].map((x) => new Vector3(x, 0, 0.015 - (x / 5.4) ** 2 * 0.35))), 30, 0.022, 6), matt("#a9e6a4"));
  stage.add(vein);

  const egg = new Group();
  const shell = new Mesh(ribbedEgg(), matt("#fff3c4", 0.35));
  shell.position.y = 0.55;
  egg.add(shell);
  egg.position.set(0, -0.92, 0.25);

  const caterpillar = new Group();
  const segments = Array.from({ length: 11 }, (_, i) => {
    const head = i === 10;
    const body = new Mesh(new SphereGeometry(head ? 0.3 : 0.27 - Math.abs(i - 5) * 0.012, 28, 20), matt(head ? "#17104d" : i % 2 ? "#ffd91f" : "#17104d", 0.45));
    if (!head) body.scale.x = 0.72;
    if (!head && i > 0) {
      for (const z of [-0.13, 0.13]) {
        const foot = new Mesh(new SphereGeometry(0.055, 10, 8), matt("#e5341c"));
        foot.position.set(0, -0.25, z);
        body.add(foot);
      }
    }
    caterpillar.add(body);
    return body;
  });
  const head = segments[10];
  for (const z of [-0.12, 0.14]) {
    const eye = new Mesh(new SphereGeometry(0.085, 16, 12), matt("#ffffff", 0.2));
    eye.position.set(0.2, 0.06, z + 0.1);
    const pupil = new Mesh(new SphereGeometry(0.04, 12, 10), matt("#17104d", 0.1));
    pupil.position.set(0.05, 0.01, 0.045);
    eye.add(pupil);
    const feeler = new Mesh(new TubeGeometry(new CatmullRomCurve3([[0, 0.24, z], [0.06, 0.44, z * 1.4], [0.2, 0.56, z * 1.8]].map((p) => new Vector3(...p))), 12, 0.018, 6), matt("#e5341c"));
    head.add(eye, feeler);
  }

  const chrysalis = new Group();
  const profile = [[0, 0], [0.05, -0.04], [0.13, -0.16], [0.3, -0.36], [0.4, -0.62], [0.42, -0.9], [0.36, -1.2], [0.24, -1.5], [0.1, -1.72], [0, -1.82]];
  const casing = new Mesh(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 9), new MeshStandardMaterial({ color: "#7ccf6e", roughness: 0.25, metalness: 0.05, flatShading: true }));
  casing.position.y = -0.12;
  chrysalis.add(casing, new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0, -0.14, 0)]), 2, 0.03, 6), matt("#fff3c4")));
  for (let i = 0; i < 9; i++) {
    const stud = new Mesh(new SphereGeometry(0.032, 10, 8), new MeshStandardMaterial({ color: "#ffd91f", metalness: 0.7, roughness: 0.2 }));
    const a = (i / 9) * Math.PI * 2;
    stud.position.set(Math.cos(a) * 0.4, -0.72, Math.sin(a) * 0.4);
    chrysalis.add(stud);
  }
  chrysalis.position.set(0, 1.42, 0.05);

  const butterfly = makeButterfly();
  world.add(egg, caterpillar, chrysalis, butterfly.root);

  let shownStage = controls.stage;
  let swing = 0;
  let swingSpeed = 0;
  const presence = (index: number) => smooth(1 - Math.abs(shownStage - index) * 1.5 + 0.25);

  return {
    scene: lit.scene,
    camera,
    resize({ width, height }) {
      camera.aspect = width / height;
      camera.position.set(0, 0.3, 8.6 * Math.max(1, 1.2 / camera.aspect));
      camera.lookAt(0, 0.2, 0);
      camera.updateProjectionMatrix();
    },
    update({ time, delta, pointer, still }) {
      shownStage = damp(shownStage, controls.stage, 4.5, delta);
      const px = pointer.over && !still ? pointer.x : 0;
      const py = pointer.over && !still ? pointer.y : 0;
      world.rotation.y = damp(world.rotation.y, px * 0.22, 3, delta);
      world.rotation.x = damp(world.rotation.x, -py * 0.08, 3, delta);

      const size = (group: Group, index: number) => {
        const s = presence(index);
        group.visible = s > 0.01;
        group.scale.setScalar(Math.max(s, 0.001));
        return s;
      };

      size(egg, 0);
      const hatch = MathUtils.clamp(shownStage * 2, 0, 1);
      egg.rotation.z = still ? 0 : Math.sin(time * 22) * 0.05 * hatch + Math.sin(time * 2) * 0.02;

      size(caterpillar, 1);
      segments.forEach((segment, i) => {
        const wave = Math.max(0, Math.sin(time * 3.2 - i * 0.62));
        segment.position.set((i - 5) * 0.3 + Math.sin(time * 3.2 - i * 0.62) * 0.03, wave * 0.16 + (i === 10 ? 0.16 : 0), 0);
      });
      caterpillar.position.set(0, -0.58, 0.3);
      head.rotation.y = damp(head.rotation.y, -0.5 - px * 0.5, 5, delta);
      head.rotation.z = damp(head.rotation.z, py * 0.4, 5, delta);

      size(chrysalis, 2);
      // Moving the pointer past sets it swinging.
      if (!still) {
        swingSpeed += (-swing * 14 - swingSpeed * 1.1 + pointer.dragX * 0.2 + Math.sin(time * 0.9) * 0.18) * delta;
        swing += swingSpeed * delta;
      }
      chrysalis.rotation.z = swing + (shownStage > 2.05 && !still ? Math.sin(time * 26) * 0.05 : 0);
      chrysalis.rotation.y = time * 0.15;

      const out = size(butterfly.root, 3);
      butterfly.root.scale.multiplyScalar(1.55);
      butterfly.root.position.set(px * 0.5, 0.2 + (1 - out) * 0.5 + (still ? 0 : Math.sin(time * 1.4) * 0.14) + py * 0.25, 1.1 * out);
      butterfly.root.rotation.set(-0.3, px * 0.35, still ? 0 : Math.sin(time * 0.8) * 0.08);
      butterfly.flap(still ? 0.3 : 0.38 + Math.sin(time * 4.2) * 0.42);
    },
    press() {
      swingSpeed += 4;
    },
    dispose: lit.dispose,
  };
};
