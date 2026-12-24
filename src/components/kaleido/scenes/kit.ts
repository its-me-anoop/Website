import {
  AmbientLight, BufferAttribute, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh,
  MeshStandardMaterial, PMREMGenerator, Scene, Shape, SRGBColorSpace, type Object3D, type Texture, type WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { bladeOutline } from "../engine/blades";

export const damp = MathUtils.damp;

/** A scene lit the same way everywhere: soft room, one key light from the upper left. */
export function litScene(renderer: WebGLRenderer, strength = 0.35): { scene: Scene; dispose(): void } {
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = target.texture;
  scene.environmentIntensity = strength;
  const key = new DirectionalLight("#ffffff", 1.7);
  key.position.set(-3, 5, 6);
  scene.add(key, new AmbientLight("#ffffff", 1.1));
  return {
    scene,
    dispose() {
      disposeTree(scene);
      target.dispose();
      pmrem.dispose();
    },
  };
}

export function disposeTree(root: Object3D) {
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) {
      (material as MeshStandardMaterial).map?.dispose();
      material.dispose();
    }
  });
}

/** A blade of the mark, cut from sheet with a soft edge and shaded from body to tip like the logo. */
export function bladeGeometry(index: 0 | 1 | 2, side: -1 | 1, inner: string, outer: string): ExtrudeGeometry {
  const outline = bladeOutline(index, side, 14);
  const shape = new Shape();
  outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const geometry = new ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 3 });
  const at = geometry.getAttribute("position");
  const colours = new Float32Array(at.count * 3);
  const [a, b, c] = [new Color(inner), new Color(outer), new Color()];
  for (let i = 0; i < at.count; i++) {
    c.copy(a).lerp(b, MathUtils.smoothstep(Math.abs(at.getX(i)), 0.25, 1));
    c.toArray(colours, i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colours, 3));
  return geometry;
}

export type Butterfly = { root: Group; flap(angle: number): void };

export function makeButterfly(inner = "#ffb52e", outer = "#d8301a"): Butterfly {
  const root = new Group();
  const wings = ([-1, 1] as const).map((side) => {
    const wing = new Group();
    for (const i of [0, 1, 2] as const) {
      wing.add(new Mesh(bladeGeometry(i, side, inner, outer), new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })));
    }
    root.add(wing);
    return wing;
  });
  return {
    root,
    flap(angle) {
      wings[0].rotation.y = angle;
      wings[1].rotation.y = -angle;
    },
  };
}

/** Paint a texture with the 2D canvas. */
export function painted(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  return finish(new CanvasTexture(canvas));
}

export function finish<T extends Texture>(texture: T): T {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
