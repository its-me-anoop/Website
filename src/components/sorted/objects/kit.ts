import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const lilac = 0xb79aff,
  lavender = 0x9875f4,
  plum = 0x6042af,
  ink = 0x231947,
  ivory = 0xfff6ed,
  orange = 0xff752e,
  lemon = 0xffd43b,
  mint = 0x64edb1;
export type Point = [number, number, number];

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}

// One plastic shader and one draw call per rigid assembly. Colours are in display space.
function plastic() {
  return new T.ShaderMaterial({
    vertexColors: true,
    vertexShader: `
    varying vec3 norm, tint, pos;
    void main(){
      norm = normalMatrix * normal;
      tint = color;
      pos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 norm,tint,pos;
    void main(){
      vec3 n=normalize(norm);
      vec3 key=normalize(vec3(-.62,.86,.62));
      float d=dot(n,key);
      float sheen=pow(max(0.,dot(n,normalize(key+vec3(0,0,1)))),16.);
      float edge=pow(1.-abs(n.z),3.);
      float bounce=pow(max(0.,dot(n,normalize(vec3(.8,.4,.13)))),8.);
      vec3 col=tint*(vec3(.66,.59,.79)+.44*max(d,0.)+.085*n.y);
      col+=vec3(.23,.22,.26)*sheen+vec3(.25,.23,.4)*bounce+.21*edge;
      col+=.085*max(0.,-n.y)*vec3(1.,.72,.93);
      col+=.03*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
      gl_FragColor=vec4(col,1.);
    }`,
  });
}

const raw: T.Material = new T.MeshBasicMaterial();
function mesh(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  color: number,
  x: number,
  y: number,
  z: number,
) {
  const m = new T.Mesh<T.BufferGeometry, T.Material>(geo, raw);
  const rgb = new T.Color(color).convertLinearToSRGB();
  const colors = new Float32Array(3 * geo.attributes.position.count);
  const shade = geo.getAttribute("shade");
  for (let i = 0; i < colors.length; i += 3) {
    const a = shade?.getX(i / 3) ?? 1;
    colors[i] = rgb.r * a;
    colors[i + 1] = rgb.g * a;
    colors[i + 2] = rgb.b * a;
  }
  geo.setAttribute("color", new T.BufferAttribute(colors, 3));
  geo.deleteAttribute("shade");
  geo.deleteAttribute("uv");
  parent.add(m);
  m.position.set(x, y, z);
  return m;
}

export function batch(root: T.Group) {
  const geometries: T.BufferGeometry[] = [];
  const parts: T.Mesh[] = [];
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((m) => {
    if (!(m instanceof T.Mesh) || m.material !== raw) return;
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    geometries.push(
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)),
    );
    parts.push(m);
  });
  for (const m of parts) m.removeFromParent();
  root.add(new T.Mesh(mergeGeometries(geometries), plastic()));
}

export function box(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0.025,
) {
  return mesh(
    p,
    new RoundedBoxGeometry(w, h, d, r > 0.07 ? 4 : 1, r),
    c,
    x,
    y,
    z,
  );
}
export function disc(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  r: number,
  d: number,
) {
  return mesh(
    p,
    new T.CylinderGeometry(r, r, d, 48).rotateX(Math.PI / 2),
    c,
    x,
    y,
    z,
  );
}
export function cable(p: T.Object3D, c: number, r: number, ...points: Point[]) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a))),
      points.length * 10,
      r,
      12,
    ),
    c,
    0,
    0,
    0,
  );
}

// Sweep a rounded rectangle from the back to the front. Each ring gives
// an inset, depth and occlusion factor, allowing recessed bezels and curved glass.
type Ring = [number, number, number?];
export function shell(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  r: number,
  rings: Ring[],
) {
  const verts: number[] = [],
    shades: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const steps = 12,
    count = 4 * (steps + 1);
  for (const [i, [inset, depth, shade]] of rings.entries()) {
    const rad = Math.max(
      0.001,
      Math.min(r - inset * 0.55, w / 2 - inset, h / 2 - inset),
    );
    for (let j = 0; j < count; j++) {
      const side = Math.floor(j / (steps + 1));
      const theta = ((side + (j % (steps + 1)) / steps) * Math.PI) / 2;
      const a =
        (side === 0 || side === 3 ? 1 : -1) * (w / 2 - inset - rad) +
        Math.cos(theta) * rad;
      const b =
        (side < 2 ? 1 : -1) * (h / 2 - inset - rad) + Math.sin(theta) * rad;
      verts.push(a, b, depth);
      shades.push(shade ?? 1);
      uv.push(a / w + 0.5, b / h + 0.5);
      const k = i * count + j,
        l = i * count + ((j + 1) % count);
      if (i) idx.push(k - count, l - count, k, k, l - count, l);
    }
  }
  const end = (rings.length - 1) * count;
  for (let j = 1; j < count - 1; j++)
    idx.push(0, j + 1, j, end, end + j, end + j + 1);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  g.setAttribute("shade", new T.Float32BufferAttribute(shades, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = mesh(p, g, c, x, y, z);
  return { m, uv };
}

export function panel(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r: number,
  b = Math.min(0.05, d * 0.45),
) {
  return shell(p, c, x, y, z, w, h, r, [
    [b, -d / 2],
    [0.28 * b, -d / 2 + 0.28 * b],
    [0, -d / 2 + b],
    [0, d / 2 - b],
    [0.28 * b, d / 2 - 0.28 * b],
    [b, d / 2],
    [b + 0.008, d / 2],
  ]).m;
}

export function button(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  r: number,
) {
  disc(p, ink, x, y, z, r + 0.028, 0.035);
  panel(p, c, x, y, z + 0.064, r * 2, r * 2, 0.105, r, 0.026);
}

export function screen(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  r: number,
  src: T.CanvasTexture,
) {
  const { m, uv } = shell(p, ink, x, y, z, w, h, r, [
    [0, 0],
    [0.02, 0.04],
    [0.08, 0.075],
    [0.21, 0.1],
    [0.36, 0.108],
  ]);
  m.geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  m.material = new T.ShaderMaterial({
    uniforms: { display: { value: src } },
    vertexShader: `
      varying vec2 v; varying vec3 n;
      void main(){
        v=uv; n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D display;
      varying vec2 v; varying vec3 n;
      void main(){
        vec2 l=2.*v-1.;
        vec3 N=normalize(n+vec3(l*.28,0.));
        vec3 glass=mix(vec3(.052,.036,.115),vec3(.144,.115,.235),v.y);
        float reflection=smoothstep(.83,.89,dot(N,normalize(vec3(-.48,.72,.52))));
        glass+=vec3(.16,.15,.19)*reflection+.10*pow(1.-abs(N.z),2.);
        vec4 led=texture2D(display,v); vec3 pixel=led.rgb*led.a;
        gl_FragColor=vec4(glass+pixel*(.95+.05*cos(v.y*460.)),1.);
      }`,
  });
}
