import {
  BufferAttribute, BufferGeometry, DataTexture, DoubleSide, FloatType, InstancedBufferAttribute,
  InstancedBufferGeometry, Mesh, PerspectiveCamera, RGBAFormat, Scene, ShaderMaterial, ShapeUtils,
  Vector2, Vector3, Vector4, MathUtils,
} from "three";
import { bladeOutline } from "../engine/blades";
import { sampleFormation, type FormationName } from "../engine/formations";
import { seeded } from "../engine/random";
import { smooth, type Leg } from "../engine/timeline";
import type { SceneFactory } from "../engine/types";
import type { Palette } from "../palettes";

/** One shape the flock holds. Offsets are shares of the half window, so 0.5 is halfway to the right edge. */
export type Pose = { formation: FormationName; palette: Palette; x: number; y: number; scale: number };

export type SwarmControls = {
  poses: readonly Pose[];
  compactPoses?: readonly Pose[];
  /** The pose being left, the pose being joined, and how far along it is. */
  leg(): Leg;
};

const VERTEX = /* glsl */ `
  attribute float aTone;
  attribute float aId;
  attribute vec4 aSeed;
  uniform sampler2D uForms;
  uniform float uFrom, uTo, uMix, uTime, uSize, uIntro, uPointerOn;
  uniform vec4 uPlaceA, uPlaceB;   // x, y, scale, fold
  uniform vec2 uTilt;
  uniform vec3 uPointer;
  uniform vec4 uBurst;             // x, y, age, on
  varying float vTone, vLight, vPick;

  vec3 fold(vec3 p, float a) {
    float f = a * (0.5 + 0.5 * sin(uTime * 1.7));
    return vec3(p.x * cos(f), p.y, p.z + abs(p.x) * sin(f));
  }
  mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

  vec3 pose(float row, vec4 place) {
    vec3 p = texelFetch(uForms, ivec2(int(aId), int(row)), 0).xyz;
    p = fold(p, place.w);
    p.xz = turn(uTilt.x) * p.xz;
    p.yz = turn(uTilt.y) * p.yz;
    return vec3(place.xy, 0.0) + p * place.z;
  }

  void main() {
    // Every butterfly leaves in its own time, so a shape dissolves rather than slides.
    float late = aSeed.x * 0.5;
    float t = smoothstep(late, late + 0.5, uMix);
    float air = sin(t * 3.14159);
    vec3 at = mix(pose(uFrom, uPlaceA), pose(uTo, uPlaceB), t);
    float a = aSeed.y * 6.2832;
    at += air * vec3(cos(a + t * 5.0) * 0.55, sin(a * 1.7 + t * 6.0) * 0.6, (aSeed.z - 0.35) * 2.6);

    // The first arrival: in from beyond the right edge.
    float come = smoothstep(aSeed.x * 0.55, aSeed.x * 0.55 + 0.45, uIntro);
    at += (1.0 - come) * vec3(2.2 + aSeed.z * 3.0, (aSeed.y - 0.5) * 6.0, aSeed.w * 2.5);
    at += come * (1.0 - come) * 4.0 * vec3(0.0, sin(a + come * 9.0) * 0.5, 0.4);
    air = max(air, 1.0 - come);

    at += 0.014 * vec3(sin(uTime * 1.3 + a), cos(uTime * 1.1 + a * 2.0), 0.0);

    // They part around the pointer...
    vec2 away = at.xy - uPointer.xy;
    float near = uPointerOn * exp(-dot(away, away) / 0.34);
    vec2 dir = normalize(away + vec2(0.0001, 0.0));
    at.xy += dir * near * (0.34 + 0.2 * aSeed.z);
    at.z += near * (0.5 + aSeed.w);
    // ...and scatter from a tap, then drift home.
    vec2 blast = at.xy - uBurst.xy;
    float reach = length(blast);
    float hit = uBurst.w * smoothstep(0.0, 0.18, uBurst.z - reach * 0.09) * exp(-max(uBurst.z - reach * 0.09, 0.0) * 1.5);
    at.xy += normalize(blast + 0.0001) * hit * (0.6 + 1.3 * aSeed.z) + hit * 0.5 * vec2(sin(a + uTime * 3.0), cos(a * 1.3 + uTime * 2.6));
    at.z += hit * aSeed.w * 2.2;

    float stir = clamp(air + near * 1.4 + hit * 1.5, 0.0, 1.0);
    float side = sign(position.x);
    float beat = mix(0.32 + 0.28 * sin(uTime * (1.4 + aSeed.w) + a), sin(uTime * (13.0 + aSeed.w * 7.0) + a) * 1.05, stir);
    vec3 wing = vec3(position.x * cos(beat), position.y, abs(position.x) * sin(beat));
    vec3 normal2 = vec3(-side * sin(beat), 0.0, cos(beat));
    float roll = (aSeed.z - 0.5) * 1.5 + stir * sin(a + uTime * 1.5) * 1.2;
    float pitch = -0.35 - stir * 0.5;
    wing.yz = turn(pitch) * wing.yz;  normal2.yz = turn(pitch) * normal2.yz;
    wing.xy = turn(roll) * wing.xy;   normal2.xy = turn(roll) * normal2.xy;

    vLight = 0.8 + 0.28 * dot(normal2, normalize(vec3(-0.45, 0.7, 0.65)));
    vTone = aTone;
    vPick = aSeed.w;
    float size = uSize * (0.72 + 0.56 * aSeed.z) * (1.0 + 0.35 * stir);
    gl_Position = projectionMatrix * viewMatrix * vec4(at + wing * size, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uWing, uWing2, uTip;
  varying float vTone, vLight, vPick;
  void main() {
    vec3 base = mix(uWing, uWing2, step(0.7, vPick));
    vec3 c = mix(base, uTip, smoothstep(0.55, 1.0, vTone) * 0.85);
    gl_FragColor = vec4(c * vLight, 1.0);
  }
`;

const rgb = (hex: string) => new Vector3(...([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]));

/** The mark itself, cut flat from very few triangles: thousands of these are drawn. */
function butterflyGeometry(): BufferGeometry {
  const position: number[] = [];
  const tone: number[] = [];
  for (const side of [-1, 1] as const) {
    for (const blade of [0, 1, 2] as const) {
      const outline = bladeOutline(blade, side, 3).map(([x, y]) => new Vector2(x, y));
      for (const face of ShapeUtils.triangulateShape(outline, [])) {
        for (const i of face) {
          const { x, y } = outline[i];
          position.push(x, y, 0);
          tone.push(Math.min(1, Math.abs(x)));
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("aTone", new BufferAttribute(new Float32Array(tone), 1));
  return geometry;
}

const withColours = (poses: readonly Pose[]) =>
  poses.map((pose) => ({ ...pose, wing: rgb(pose.palette.wing), wing2: rgb(pose.palette.wing2), tip: rgb(pose.palette.tip) }));

export const createSwarm: SceneFactory<SwarmControls> = ({ compact, stacked }, controls) => {
  const count = compact ? 2600 : 5200;
  const beside = withColours(controls.poses);
  const below = withColours(controls.compactPoses ?? controls.poses);
  let column = stacked();
  const names = [...new Set([...beside, ...below].map((p) => p.formation))];

  const rows = new Float32Array(count * 4 * names.length);
  names.forEach((name, row) => rows.set(sampleFormation(name, count, 11 + row), row * count * 4));
  const forms = new DataTexture(rows, count, names.length, RGBAFormat, FloatType);
  forms.needsUpdate = true;

  const source = butterflyGeometry();
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", source.getAttribute("position"));
  geometry.setAttribute("aTone", source.getAttribute("aTone"));
  geometry.instanceCount = count;
  const next = seeded(3);
  geometry.setAttribute("aId", new InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => i), 1));
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, next), 4));

  const uniforms = {
    uForms: { value: forms },
    uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 },
    uTime: { value: 0 }, uSize: { value: 0.05 }, uIntro: { value: 0 }, uPointerOn: { value: 0 },
    uPlaceA: { value: new Vector4() }, uPlaceB: { value: new Vector4() },
    uTilt: { value: new Vector2() },
    uPointer: { value: new Vector3(9, 9, 0) },
    uBurst: { value: new Vector4(0, 0, 0, 0) },
    uWing: { value: new Vector3() }, uWing2: { value: new Vector3() }, uTip: { value: new Vector3() },
  };
  const material = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, side: DoubleSide });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);

  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.z = 8;
  const halfHeight = Math.tan(MathUtils.degToRad(16)) * 8;
  let halfWidth = halfHeight;

  let mix = 0;
  let from = -1;
  let burstAt = -9;
  let now = 0;

  // A shape is sized to whichever way the window is tighter.
  const unit = () => Math.min(halfHeight, halfWidth * (column ? 1.05 : 0.62));
  const place = (out: Vector4, pose: Pose) => {
    out.set(pose.x * halfWidth, pose.y * halfHeight, pose.scale * unit(), pose.formation === "butterfly" ? 0.75 : 0.16);
  };

  return {
    scene,
    camera,
    resize({ width, height }) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      halfWidth = halfHeight * camera.aspect;
      column = stacked();
      uniforms.uSize.value = unit() * (compact ? 0.03 : 0.0235);
    },
    update({ time, delta, pointer, still }) {
      now = time;
      const leg = controls.leg();
      if (leg.from !== from) {
        // Crossing a chapter: carry on from the same picture, seen from the other side.
        mix = leg.from > from ? 0 : 1;
        if (from === -1) mix = leg.mix;
        from = leg.from;
      }
      mix = still ? Math.round(leg.mix) : MathUtils.damp(mix, leg.mix, 7, delta);
      const poses = column ? below : beside;
      const a = poses[leg.from];
      const b = poses[leg.to];
      uniforms.uFrom.value = names.indexOf(a.formation);
      uniforms.uTo.value = names.indexOf(b.formation);
      uniforms.uMix.value = mix;
      place(uniforms.uPlaceA.value, a);
      place(uniforms.uPlaceB.value, b);
      const k = smooth(mix);
      uniforms.uWing.value.copy(a.wing).lerp(b.wing, k);
      uniforms.uWing2.value.copy(a.wing2).lerp(b.wing2, k);
      uniforms.uTip.value.copy(a.tip).lerp(b.tip, k);

      uniforms.uTime.value = time;
      uniforms.uIntro.value = still ? 1 : Math.min(1, time / 2.4);
      const on = pointer.over && !still ? 1 : 0;
      uniforms.uPointerOn.value = MathUtils.damp(uniforms.uPointerOn.value, on, 6, delta);
      if (on) {
        const at = uniforms.uPointer.value;
        at.x = MathUtils.damp(at.x, pointer.x * halfWidth, 11, delta);
        at.y = MathUtils.damp(at.y, pointer.y * halfHeight, 11, delta);
        const tilt = uniforms.uTilt.value;
        tilt.x = MathUtils.damp(tilt.x, pointer.x * 0.28, 3, delta);
        tilt.y = MathUtils.damp(tilt.y, pointer.y * 0.2, 3, delta);
      }
      uniforms.uBurst.value.z = time - burstAt;
    },
    press(pointer) {
      burstAt = now;
      uniforms.uBurst.value.set(pointer.x * halfWidth, pointer.y * halfHeight, 0, 1);
    },
    dispose() {
      source.dispose();
      geometry.dispose();
      material.dispose();
      forms.dispose();
    },
  };
};
