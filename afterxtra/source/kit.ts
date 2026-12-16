import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const { sin, cos, PI } = Math,
  V = T.Vector3;
let seed = 231;
export const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  rand = (a: number, b: number) => a + r() * (b - a);
export const world = new T.Group(),
  timers: ((t: number, d: number) => void)[] = [],
  hits: T.Mesh[] = [];
export const opt = {
  theme: 0,
  wind: 0.6,
  count: 0.75,
  auto: false,
  time: 0.5,
  q: navigator.hardwareConcurrency < 5 ? 0 : 1,
  view: 0,
  light: true,
  moon: true,
};
export const mix = [1, 0, 0, 0];
export function canvas(
  size: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  let a = document.createElement("canvas");
  a.width = a.height = size;
  draw(a.getContext("2d")!);
  let tex = new T.CanvasTexture(a);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export const glow = canvas(128, (g) => {
  let l = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [1, 0.64, 0.27, 0.11, 0.04, 0].forEach((a, i) =>
    l.addColorStop(
      [0, 0.09, 0.24, 0.43, 0.65, 1][i],
      "rgba(255,255,255," + a + ")",
    ),
  );
  g.fillStyle = l;
  g.fillRect(0, 0, 128, 128);
});
export function halo(
  x: number,
  y: number,
  z: number,
  size: number,
  color: string,
  p: T.Object3D = world,
) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      color,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  p.add(s);
  return s;
}
const grain = canvas(256, (g) => {
  for (let i = 0; i < 65536; i++) {
    let c = rand(176, 255);
    g.fillStyle = "rgb(" + [c, c, c] + ")";
    g.fillRect(i % 256, i >> 8, 1, 1);
  }
});
grain.wrapS = grain.wrapT = T.RepeatWrapping;
grain.repeat.set(3, 3);
export const mats = {
  base: new T.MeshStandardMaterial({ map: grain }),
  snow: new T.MeshStandardMaterial({ map: grain }),
  leaf: new T.MeshStandardMaterial(),
  tile: new T.MeshStandardMaterial({ map: grain, metalness: 0.18 }),
  lit: new T.MeshBasicMaterial(),
  glass: new T.MeshBasicMaterial(),
  plant: new T.MeshStandardMaterial({ side: T.DoubleSide }),
};
type Kind = keyof typeof mats;
const geos = {
  box: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 1, 0.09),
  ball: new T.SphereGeometry(0.5, 8, 5),
  rock: new T.DodecahedronGeometry(0.55),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 6),
  tip: new T.ConeGeometry(0.5, 1, 6),
  leaf: new T.IcosahedronGeometry(0.55),
};
const batches = new Map<string, { m: T.Matrix4; c: T.Color }[]>(),
  dummy = new T.Object3D();
export function shape(
  key: keyof typeof geos,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  b: number,
  k: Kind = "base",
  rx = 0,
  ry = 0,
  rz = 0,
  q?: T.Quaternion,
) {
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, b);
  dummy.rotation.set(rx, ry, rz);
  if (q) dummy.quaternion.copy(q);
  dummy.updateMatrix();
  let id = key + " " + k;
  if (!batches.has(id)) batches.set(id, []);
  batches
    .get(id)!
    .push({
      m: dummy.matrix.clone(),
      c: new T.Color(c).multiplyScalar(rand(0.82, 1.14)),
    });
}
export const box = (
  ...a: Parameters<typeof shape> extends [any, ...infer A] ? A : never
) => shape("box", ...a);
export function rod(
  c: string,
  a: T.Vector3,
  b: T.Vector3,
  w: number,
  k: Kind = "base",
  square = false,
) {
  let d = b.clone().sub(a),
    p = a.clone().lerp(b, 0.5);
  shape(
    square ? "box" : "pole",
    c,
    p.x,
    p.y,
    p.z,
    w,
    d.length() + 0.01,
    w,
    k,
    0,
    0,
    0,
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize()),
  );
}
export function batch() {
  batches.forEach((items, id) => {
    let [key, k] = id.split(" ") as [keyof typeof geos, Kind],
      m = new T.InstancedMesh(geos[key], mats[k], items.length);
    items.forEach(({ m: mat, c }, i) => {
      m.setMatrixAt(i, mat);
      m.setColorAt(i, c);
    });
    m.castShadow = !["lit", "glass", "plant"].includes(k);
    m.receiveShadow = true;
    world.add(m);
  });
  batches.clear();
}
export function hit(
  name: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  cb?: () => void,
) {
  let mesh = new T.Mesh(geos.box, new T.MeshBasicMaterial({ visible: false }));
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.name = name;
  mesh.userData.cb = cb;
  world.add(mesh);
  hits.push(mesh);
  return mesh;
}
export function lamp(x: number, y: number, z: number, s = 1, contact = false) {
  let m = new T.Mesh(geos.ball, new T.MeshBasicMaterial({ color: 0xff933d }));
  m.position.set(x, y, z);
  m.scale.set(0.32 * s, 0.44 * s, 0.32 * s);
  world.add(m);
  for (let j of [-1, 1])
    shape(
      "pole",
      "#341525",
      x,
      y + j * 0.215 * s,
      z,
      0.22 * s,
      0.066 * s,
      0.22 * s,
    );
  for (let j = -3; j <= 3; j++)
    shape(
      "pole",
      "#bf3e21",
      x,
      y + j * 0.049 * s,
      z,
      0.325 * s * Math.sqrt(1 - (j * 0.222) ** 2),
      0.009 * s,
      0.325 * s * Math.sqrt(1 - (j * 0.222) ** 2),
    );
  let a = halo(x, y, z + 0.08, 1.85 * s, "#ff6424"),
    b = halo(x, y, z + 0.17 * s, 0.64 * s, "#ffd966"),
    on = true,
    f = r() * 9;
  let l = new T.PointLight(0xff6319, 2, 2.4 * s);
  if (contact || (x > 0.5 && z > 3)) world.add(l);
  l.position.set(x, y, z);
  hit(
    contact ? "Contact" : "Lantern",
    x,
    y,
    z,
    0.48 * s,
    0.65 * s,
    0.5 * s,
    () => (on = !on),
  );
  timers.push((t) => {
    let v = on ? 0.8 + 0.08 * sin(t * 5 + f) + 0.04 * sin(t * 11 + f) : 0;
    a.material.opacity = b.material.opacity = v;
    l.intensity = v * 2;
    m.material.color.set(on ? 0xff9832 : 0x622435);
  });
}
