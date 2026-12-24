import { Color, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Raycaster, Vector2 } from "three";
import type { SceneFactory } from "../engine/types";
import { bladeGeometry, damp, litScene } from "./kit";

/** The six blades in order: upper left, upper right, middle left, middle right, tail left, tail right. */
export type BriefControls = {
  /** One colour per blade. */
  colours: readonly string[];
  /** Which blades are fitted. */
  filled: readonly boolean[];
  /** Goes up by one each time the butterfly should take off. */
  launches: number;
  toggle(index: number): void;
};

/** The mark, assembled blade by blade from what the visitor asks for. */
export const createBrief: SceneFactory<BriefControls> = ({ renderer }, controls) => {
  const lit = litScene(renderer);
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const root = new Group();
  lit.scene.add(root);
  const wings = [new Group(), new Group()];
  root.add(...wings);

  const blades = controls.colours.map((colour, i) => {
    const side = i % 2 ? 1 : -1;
    const index = Math.floor(i / 2) as 0 | 1 | 2;
    const deep = `#${new Color(colour).multiplyScalar(0.45).getHexString()}`;
    const geometry = bladeGeometry(index, side, colour, deep);
    const solid = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
    const ghost = new Mesh(geometry, new MeshStandardMaterial({ color: "#17104d", transparent: true, opacity: 0.13, depthWrite: false }));
    solid.userData.index = ghost.userData.index = i;
    wings[i % 2].add(solid, ghost);
    return { solid, ghost, side, index, here: 0, speed: 0 };
  });

  const ray = new Raycaster();
  const at = new Vector2();
  const under = (x: number, y: number) => {
    ray.setFromCamera(at.set(x, y), camera);
    return (ray.intersectObjects(wings, true)[0]?.object.userData.index as number | undefined) ?? null;
  };
  let spin = 0;
  let launched = controls.launches;
  let since = 99;

  return {
    scene: lit.scene,
    camera,
    resize({ width, height }) {
      camera.aspect = width / height;
      camera.position.z = 4.5 * Math.max(1, 1.05 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    update({ time, delta, pointer, still }) {
      if (controls.launches !== launched) {
        launched = controls.launches;
        since = 0;
      }
      since += delta;
      const over = pointer.over && !pointer.down ? under(pointer.x, pointer.y) : null;
      renderer.domElement.style.cursor = over !== null ? "pointer" : "grab";

      const count = controls.filled.filter(Boolean).length;
      const eager = count / controls.filled.length;
      blades.forEach((b, i) => {
        const goal = controls.filled[i] ? 1 : 0;
        if (still) b.here = goal;
        else {
          // A stiff spring, so a blade snaps in and rings a little.
          b.speed += ((goal - b.here) * 120 - b.speed * 13) * delta;
          b.here += b.speed * delta;
        }
        const away = 1 - b.here;
        b.solid.visible = b.here > 0.02;
        b.solid.position.set(b.side * away * 1.1, (1 - b.index) * away * 0.7, away * 1.6);
        b.solid.scale.setScalar(Math.max(0.001, 0.4 + b.here * 0.6));
        b.solid.rotation.z = b.side * away * -1.4;
        b.ghost.material.opacity = damp(b.ghost.material.opacity, over === i && !goal ? 0.34 : 0.13 * Math.max(0, 1 - b.here), 10, delta);
      });

      if (pointer.down) spin += pointer.dragX * 0.01;
      else spin = damp(spin, pointer.over && !still ? pointer.x * 0.35 : 0, 3, delta);

      // Take off, loop out of sight, come back in from below.
      const flight = still ? 9 : since;
      const rise = flight < 1.5 ? flight * flight * 3.4 : 0;
      const back = flight >= 1.5 && flight < 2.8 ? (2.8 - flight) ** 2 * -2.4 : 0;
      const flying = flight < 2.8 ? 1 : 0;
      root.position.set(flying ? Math.sin(flight * 3) * 0.5 : 0, rise + back + (still ? 0 : Math.sin(time * 1.3) * 0.05), 0);
      root.rotation.set(-0.2 - (flying ? 0.35 : 0), spin, flying ? Math.sin(flight * 4) * 0.25 : 0);
      const angle = still ? 0.22 : 0.24 + Math.sin(time * (flying ? 17 : 1.4 + eager * 2.6)) * (flying ? 0.75 : 0.08 + eager * 0.2);
      wings[0].rotation.y = angle;
      wings[1].rotation.y = -angle;
    },
    press(pointer) {
      const index = under(pointer.x, pointer.y);
      if (index !== null) controls.toggle(index);
    },
    dispose: lit.dispose,
  };
};
