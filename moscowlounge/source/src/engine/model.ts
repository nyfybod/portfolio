import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { texture, rand } from "./materials";
import { Item, Project, layout, onWall } from "./floorplan";
import { schemes, catalog } from "../content";
const pi = Math.PI;
const mats = new Map<string, T.MeshStandardMaterial>();
const geo = new Map<string, T.BufferGeometry>();
function material(color: string) {
  if (!mats.has(color)) {
    const [hex, map] = color.split(":");
    const mat = new T.MeshStandardMaterial({
      color: hex,
      map: map ? texture(map) : null,
      roughness: 0.78,
      side: T.DoubleSide,
    });
    mat.name = color;
    if (hex === "#bdd5dc") {
      mat.transparent = true;
      mat.opacity = 0.14;
      mat.depthWrite = false;
    }
    if (hex === "#fff5b3") {
      mat.emissive.set(0xffcc66);
      mat.emissiveIntensity = 1.3;
    }
    mats.set(color, mat);
  }
  return mats.get(color)!;
}
function cached(key: string, fn: () => T.BufferGeometry) {
  if (!geo.has(key)) geo.set(key, fn());
  return geo.get(key)!;
}
const blk = "#25221e",
  white = "#fffcf4",
  stone = "#e2d9cb",
  brass = "#ae7843",
  glass = "#bdd5dc",
  oat = "#f6ead6:cloth",
  snow = "#fffef9:cloth",
  light = "#fff5b3";
function tools(g: T.Group) {
  function mesh(
    shape: T.BufferGeometry,
    col: string,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(shape, material(col));
    m.position.set(x, y, z);
    m.castShadow = col !== glass;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    const m = mesh(
      r
        ? cached(
            [w, h, d, r].join(),
            () => new RoundedBoxGeometry(w, h, d, r > 0.05 ? 3 : 1, r),
          )
        : cached("box", () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
    );
    if (!r) m.scale.set(w, h, d);
    return m;
  }
  function cyl(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    base = r,
    n = 32,
  ) {
    const m = mesh(
      cached(
        "c" + [r / base, n],
        () => new T.CylinderGeometry(r / base, 1, 1, n),
      ),
      c,
      x,
      y,
      z,
    );
    m.scale.set(base, h, base);
    return m;
  }
  function ball(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const m = mesh(
      cached("ball", () => new T.SphereGeometry(1, 16, 10)),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    return m;
  }
  function rod(
    c: string,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    f: number,
    r = 0.014,
  ) {
    const v = new T.Vector3(a - x, b - y, f - z),
      m = cyl(c, (a + x) / 2, (b + y) / 2, (f + z) / 2, r, v.length(), r, 8);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  }
  return { box, cyl, ball, rod };
}
export function furniture(i: Item, finish = 0) {
  const g = new T.Group(),
    { box, cyl, ball, rod } = tools(g),
    rng = rand(23);
  g.position.set(i.x, 0, i.z);
  g.rotation.y = (-i.r * pi) / 180;
  g.userData.id = i.id;
  const wood = schemes[finish].wood + ":wood",
    wal = "#967254:wood",
    linen = "#bb9e7e:cloth",
    dark = "#705849:cloth";
  const { w, d, h } = catalog[i.k];
  const sides = [-1, 1];
  function books(x: number, y: number, z: number, s = 1) {
    for (let j = 0; j < 3; j++)
      box(
        [blk, white, "#ae7757"][j],
        x,
        y + s * (0.02 + j * 0.042),
        z,
        0.34 * s,
        0.041 * s,
        0.26 * s,
        0.004,
      ).rotation.y = j * 0.13;
  }
  function plant(x: number, y: number, z: number, s = 1, pot = stone) {
    cyl(pot, x, y + 0.215 * s, z, 0.244 * s, 0.43 * s, 0.19 * s);
    cyl("#34271c", x, y + 0.433 * s, z, 0.226 * s, 0.01 * s);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.39,
        l = (1.61 - j * 0.151) * s,
        dx = Math.sin(a) * 0.27 * s,
        dz = Math.cos(a) * 0.27 * s;
      rod(
        "#5e4428",
        x,
        y + 0.39 * s,
        z,
        x + dx,
        y + 0.41 * s + l,
        z + dz,
        0.016 * s,
      );
      for (let q = 0; q < 10; q++) {
        const u = q / 16 + 0.44,
          b = q * 2.4 + j,
          ax = x + dx * u,
          ay = y + 0.4 * s + l * u,
          az = z + dz * u;
        const length = (0.105 + rng() * 0.065) * s;
        const leaf = ball(
          ["#51652e", "#344925", "#839442", "#425821", "#627535"][
            Math.floor(rng() * 5)
          ],
          ax + Math.sin(b) * length * 0.76,
          ay,
          az + Math.cos(b) * length * 0.76,
          length * 0.56,
          length * 0.095,
          length,
        );
        leaf.rotation.order = "YXZ";
        leaf.rotation.set(rng() * 1.4 - 0.7, b, rng() - 0.5);
      }
    }
  }
  function vase(x: number, y: number, z: number, s: number, c = white) {
    ball(c, x, y + s * 0.42, z, s * 0.36, s * 0.43, s * 0.36);
    cyl(c, x, y + s * 0.81, z, s * 0.14, s * 0.39, s * 0.18);
  }
  function legs(a: number, b: number, height: number, r = 0.029, c = wood) {
    for (const x of sides)
      for (const z of sides)
        cyl(c, x * a, height / 2, z * b, r, height, r * 0.68, 12);
  }
  function pillow(
    x: number,
    y: number,
    z: number,
    s: number,
    c: string,
    a = 0,
  ) {
    const p = box(c, x, y, z, s, s * 0.92, s * 0.4, s * 0.18);
    p.rotation.set(-0.22, a, a * 0.36);
    return p;
  }
  switch (i.k) {
    case 0:
      legs(1.37, 0.35, 0.17, 0.055, blk);
      box(oat, 0, 0.224, -0.255, 3.04, 0.26, 1, 0.08);
      box(oat, 1, 0.227, 0.332, 0.99, 0.27, 0.87, 0.065);
      box(oat, 0, 0.54, -0.635, 3.06, 0.61, 0.26, 0.095);
      for (const x of sides)
        box(oat, x * 1.417, 0.444, -0.22, 0.265, 0.53, 1.08, 0.085);
      for (let j = -1; j <= 1; j++) {
        box(
          snow,
          j * 0.854,
          0.406,
          j === 1 ? 0.146 : -0.134,
          0.863,
          0.215,
          j === 1 ? 1.27 : 0.735,
          0.086,
        );
        box(oat, j * 0.86, 0.663, -0.413, 0.864, 0.45, 0.239, 0.11).rotation.x =
          -0.19;
      }
      pillow(-1, 0.71, -0.18, 0.5, linen, 0.4);
      pillow(-0.7, 0.67, -0.08, 0.4, snow, 0.24);
      pillow(1.07, 0.7, -0.11, 0.48, dark, -0.5);
      pillow(0.78, 0.68, -0.08, 0.42, oat, -0.2);
      box("#ba8157:cloth", 1.014, 0.528, 0.494, 0.88, 0.038, 0.36, 0.016);
      for (let j = 0; j < 19; j++)
        box("#d4a47b", 0.59 + j * 0.047, 0.53, 0.694, 0.012, 0.014, 0.06);
      break;
    case 1:
      for (const a of sides) {
        rod(wal, a * 0.367, 0.035, 0.308, a * 0.367, 0.568, 0.22, 0.038);
        rod(wal, a * 0.367, 0.03, -0.35, a * 0.367, 0.55, 0.18, 0.04);
        box(
          wal,
          a * 0.367,
          0.56,
          -0.012,
          0.084,
          0.067,
          0.78,
          0.023,
        ).rotation.x = 0.045;
        rod(wal, a * 0.367, 0.18, -0.25, a * 0.367, 0.69, -0.334, 0.032);
      }
      box(wal, 0, 0.27, 0, 0.74, 0.1, 0.69, 0.03);
      box("#bf7944:cloth", 0, 0.383, 0.082, 0.685, 0.193, 0.67, 0.085);
      box(
        "#c37f4a:cloth",
        0,
        0.584,
        -0.241,
        0.677,
        0.565,
        0.215,
        0.1,
      ).rotation.x = -0.29;
      pillow(0.032, 0.53, -0.043, 0.33, oat, 0.15);
      break;
    case 2:
      cyl(wood, 0, 0.19, 0, 0.284, 0.34, 0.32);
      for (let j = 0; j < 36; j++)
        cyl(
          wal,
          Math.cos((j * pi) / 18) * 0.301,
          0.19,
          Math.sin((j * pi) / 18) * 0.301,
          0.016,
          0.32,
          0.021,
          8,
        );
      cyl(wood, 0, 0.36, 0, 0.53, 0.059, 0.513, 64);
      books(0.143, 0.39, 0.033, 0.88);
      vase(-0.196, 0.386, 0.033, 0.237, stone);
      cyl(blk, -0.11, 0.424, -0.18, 0.077, 0.07, 0.07);
      break;
    case 3:
      legs(0.78, 0.34, 0.71, 0.065, wal);
      box(wal, 0, 0.722, 0, w, 0.078, d, 0.039);
      vase(0, 0.761, 0, 0.28, white);
      plant(0.32, 0.76, 0, 0.17);
      break;
    case 4:
      legs(0.19, 0.19, 0.45, 0.025, wal);
      box(wal, 0, 0.428, 0, 0.49, 0.068, 0.47, 0.03);
      box(oat, 0, 0.473, 0, 0.454, 0.058, 0.436, 0.027);
      for (let j = -3; j <= 3; j++)
        rod(wal, j * 0.071, 0.428, -0.193, j * 0.077, 0.778, -0.239, 0.014);
      box(wal, 0, 0.77, -0.24, 0.51, 0.096, 0.061, 0.03);
      break;
    case 5:
      box(wood, 0, 0.192, 0, 1.89, 0.346, 2.1, 0.048);
      box(linen, 0, 0.576, -1.035, 2.1, 1, 0.16, 0.075);
      box(snow, 0, 0.446, 0.013, 1.96, 0.29, 2.1, 0.128);
      box(snow, 0, 0.565, 0.345, 2.035, 0.199, 1.586, 0.097);
      for (const a of sides) {
        pillow(a * 0.494, 0.794, -0.786, 0.69, snow, a * 0.06).scale.x = 1.34;
        box(
          oat,
          a * 0.457,
          0.716,
          -0.528,
          0.883,
          0.21,
          0.492,
          0.101,
        ).rotation.x = 0.26;
        pillow(a * 0.29, 0.812, -0.4, 0.422, linen, a * 0.11);
      }
      box("#a58a69:cloth", 0, 0.689, 0.748, 2.05, 0.076, 0.652, 0.036);
      for (let j = 0; j < 6; j++)
        box(
          "#baa184:cloth",
          0,
          0.727,
          0.5 + j * 0.06,
          2.035,
          0.029,
          0.03,
          0.013,
        );
      for (const a of sides)
        box(
          "#a58a69:cloth",
          a * 1.009,
          0.489,
          0.748,
          0.064,
          0.441,
          0.656,
          0.03,
        );
      break;
    case 6:
    case 10:
    case 13:
      legs(w * 0.4, d * 0.37, 0.12, 0.04, blk);
      box(wood, 0, h / 2 + 0.03, 0, w, h - 0.138, d - 0.04, 0.012);
      for (let j = 0; j < 4; j++)
        box(
          wal,
          (w * (j - 1.5)) / 4,
          h / 2 + 0.036,
          d / 2 - 0.022,
          w / 4 - 0.009,
          h - 0.17,
          0.04,
          0.005,
        );
      box(i.k === 10 ? stone : wood, 0, h - 0.031, 0, w, 0.062, d, 0.008);
      if (i.k === 6 && i.x < 5) {
        books(0.72, h, 0);
        vase(-0.795, h, 0, 0.32);
        vase(-0.54, h, 0.055, 0.216, blk);
      }
      if (i.k === 10) {
        box(blk, 0.42, h, 0, 0.64, 0.018, 0.49);
        plant(-0.6, h, 0, 0.24);
      }
      break;
    case 7:
      plant(0, 0, 0);
      break;
    case 8:
      box("#efe5d2:rug", 0, 0.014, 0, w, 0.023, d, 0.01);
      break;
    case 9:
      cyl(blk, 0, 1.83, 0, 0.079, 0.263, 0.27);
      cyl(light, 0, 1.695, 0, 0.25, 0.01);
      cyl(brass, 0, 1.985, 0, 0.04, 0.117);
      cyl(blk, 0, 2.415, 0, 0.009, 0.831);
      cyl(blk, 0, 2.816, 0, 0.093, 0.052);
      break;
    case 11:
      legs(0.64, 0.28, 0.72, 0.035);
      box(wal, 0, 0.72, 0, w, 0.08, d, 0.018);
      books(0.437, 0.763, 0.064);
      box(blk, -0.095, 0.963, -0.15, 0.59, 0.381, 0.036, 0.012);
      box("#797269", -0.095, 0.772, 0.154, 0.43, 0.018, 0.16);
      break;
    case 12:
      for (const a of sides) box(wood, a * 0.628, 1.05, 0, 0.043, 2.1, 0.38);
      for (let j = 0; j < 6; j++) {
        const y = 0.08 + j * 0.4;
        box(wal, 0, y, 0, 1.28, 0.042, 0.38);
        if (j < 5) {
          for (let q = 0; q < 8; q++) {
            const h = 0.16 + rng() * 0.192;
            box(
              [white, blk, stone, wal][q % 4],
              (j % 2 ? -0.53 : 0.15) + q * 0.048,
              y + h / 2,
              0,
              0.045,
              h,
              0.235,
            );
          }
          vase(j % 2 ? 0.34 : -0.34, y + 0.02, 0, 0.29, j % 2 ? white : blk);
        }
      }
      break;
    case 14:
      box(wal, 0, 0.285, 0, w, 0.39, d, 0.018);
      legs(0.19, 0.164, 0.15);
      cyl(brass, 0, 0.64, 0, 0.018, 0.32);
      cyl(white, 0, 0.78, 0, 0.114, 0.216, 0.167);
      break;
    case 15:
      cyl(linen, 0, 0.232, 0, 0.325, 0.396);
      cyl(wood, 0, 0.045, 0, 0.304, 0.09);
      ball(linen, 0, 0.421, 0, 0.321, 0.035, 0.321);
      break;
    case 16:
      cyl(blk, 0, 0.02, 0, 0.2, 0.04);
      cyl(brass, 0, 0.8, 0, 0.016, 1.6);
      cyl(oat, 0, 1.514, 0, 0.181, 0.35, 0.22);
      break;
    case 17:
      box(wood, 0, 0.463, 0, 3.58, 0.88, 0.639);
      for (let j = 0; j < 6; j++)
        box(wal, -1.5 + j * 0.6, 0.49, 0.315, 0.59, 0.779, 0.043, 0.005);
      box(stone, 0, 0.91, 0, 3.6, 0.069, 0.68);
      box("#eee4d7", 0, 1.402, -0.302, 3.6, 0.96, 0.04);
      for (let j = 0; j < 6; j++)
        if (j !== 2 && j !== 3)
          box(wal, -1.5 + j * 0.6, 2.235, -0.119, 0.593, 0.93, 0.411, 0.006);
      box(wood, 0, 2.235, -0.298, 1.2, 0.93, 0.048);
      for (const y of [1.804, 2.232, 2.678])
        box(wal, 0, y, -0.119, 1.2, 0.044, 0.41);
      for (const a of [-0.42, -0.22, -0.02])
        cyl(stone, a, 1.93, -0.083, 0.076, 0.212);
      vase(0.29, 1.822, -0.1, 0.328);
      vase(0.49, 1.822, -0.07, 0.197, blk);
      for (let j = 0; j < 4; j++)
        cyl(white, -0.286, 2.29 + j * 0.055, -0.092, 0.153, 0.08, 0.105);
      plant(0.225, 2.251, -0.137, 0.202);
      box(light, 0, 1.765, -0.072, 3.568, 0.019, 0.027);
      box(wood, -1.443, 1.357, 0, 0.702, 2.7, 0.68, 0.007);
      for (let j = 0; j < 2; j++)
        box(
          wal,
          -1.443,
          1.086 + j * 1.336,
          0.337,
          0.688,
          j ? 0.55 : 2.08,
          0.035,
        );
      box(blk, 1.16, 0.95, 0.011, 0.694, 0.018, 0.48);
      box(blk, 1.2, 0.51, 0.34, 0.57, 0.53, 0.033);
      box("#726a61", 1.2, 0.69, 0.371, 0.48, 0.024, 0.03);
      box("#4f4944", -0.37, 0.948, 0, 0.605, 0.017, 0.378, 0.02);
      rod(blk, -0.37, 0.95, -0.238, -0.37, 1.269, -0.238, 0.023);
      rod(blk, -0.37, 1.25, -0.238, -0.37, 1.25, 0, 0.019);
      plant(0.316, 0.94, 0, 0.22);
      vase(0.615, 0.94, 0, 0.264, white);
      break;
    case 18:
      box(wal, 0, 0.527, 0, w, 0.565, d);
      box(white, 0, 0.843, 0, w, 0.073, d);
      ball(white, 0, 0.888, 0, 0.35, 0.109, 0.183);
      cyl(blk, 0, 0.978, -0.223, 0.022, 0.27);
      box("#b0aca5", 0, 1.618, -0.272, 0.977, 0.914, 0.025);
      break;
    case 19:
      box(stone, 0, 0.061, 0, w, 0.119, d);
      box(glass, 0, 1.14, 0.636, w, 2.1, 0.018);
      box(glass, 0.54, 1.14, 0, 0.018, 2.1, d);
      rod(blk, 0, 0.97, -0.6, 0, 2.17, -0.6);
      rod(blk, 0, 2.16, -0.6, 0, 2.16, -0.21);
      cyl(blk, 0, 2.14, -0.2, 0.136, 0.04);
      break;
    case 20:
      ball(white, 0, 0.279, 0.067, 0.221, 0.243, 0.291);
      box(white, 0, 0.425, -0.243, 0.42, 0.728, 0.173, 0.042);
      cyl(white, 0, 0.17, 0, 0.18, 0.34);
      break;
    case 21:
      for (const a of sides)
        box(wood, a * (w / 2 - 0.035), h / 2, 0, 0.07, h, 0.2);
      box(wood, 0, h - 0.035, 0, w, 0.07, 0.2);
      if (i.r === 0) {
        box(wal, 0, h / 2, 0, w - 0.11, h - 0.09, 0.06);
        cyl(blk, 0.31, 1, 0.05, 0.041, 0.09).rotation.x = pi / 2;
      }
      break;
    case 22:
    case 23: {
      const y = i.k === 22 ? 0.126 : 0.98;
      box(glass, 0, y + h / 2, 0, w, h, 0.02);
      for (let j = 0; j <= (i.k === 22 ? 3 : 2); j++)
        box(
          blk,
          -w / 2 + (w * j) / (i.k === 22 ? 3 : 2),
          y + h / 2,
          0,
          0.045,
          h,
          0.082,
        );
      for (const a of [0, 0.79, 1]) box(blk, 0, y + h * a, 0, w, 0.042, 0.08);
      if (i.k === 22 && i.x === 0)
        for (const a of sides)
          for (let j = 0; j < 9; j++) {
            const x = (1.515 - j * 0.047) * a;
            box(
              j % 2 ? "#e4d7bf:cloth" : "#fff6e6:cloth",
              0,
              0,
              0,
              0.068,
              2.758,
              0.085,
              0.029,
            );
            g.children
              .at(-1)!
              .position.set(x, 1.383, -0.162 + Math.sin(j * 2) * 0.048);
          }
      break;
    }
  }
  return g;
}
export function architecture(p: Project, full = false) {
  const group = new T.Group(),
    { box } = tools(group),
    { w, d, x, z, walls } = layout(p);
  const wall = schemes[p.wall].wall,
    wood = schemes[p.floor].wood + ":wood";
  if (full) {
    const ceiling = box(wall, w / 2, 2.88, d / 2, w, 0.06, d);
    ceiling.material = material(wall);
    ceiling.castShadow = false;
  }
  box("#a19483", w / 2, -0.164, d / 2, w + 0.22, 0.264, d + 0.22, 0.012);
  box("#fffcfa:floor" + p.floor, w / 2, -0.016, d / 2, w, 0.034, d);
  if (z) {
    box("#e4dfd5", x + (w - x) / 2, 0.008, z / 2, w - x, 0.016, z);
    for (let j = 0; j < 4; j++)
      box("#bcb7b0", x + (w - x) / 2, 0.018, (z * j) / 4, w - x, 0.004, 0.009);
    for (let j = 0; j < 5; j++)
      box("#bcb7b0", x + ((w - x) * j) / 5, 0.018, z / 2, 0.009, 0.004, z);
  }
  for (const a of [0, w])
    for (const b of [0, d]) {
      const height = full || a * b === 0 ? 2.85 : 0.17;
      box(wall, a, height / 2, b, 0.2059, height + 0.001, 0.2059);
    }
  if (z) {
    for (let j = 0; j < 5; j++)
      for (let q = 0; q < 5; q++)
        box(
          "#bcb1a0",
          x + ((j + 0.5) * (w - x)) / 5,
          q * 0.552 + 0.279,
          0.126,
          (w - x) / 5 - 0.009,
          0.545,
          0.04,
        );
    box("#736352", x + 0.695, 1.447, 0.158, 0.037, 1.476, 0.052);
    box("#766857", x + 0.695, 2.146, 0.372, 0.042, 0.041, 0.453);
    box("#736352", x + 0.695, 2.146, 0.589, 0.274, 0.037, 0.254);
    box("#a39076", w - 0.8, 1.56, 0.166, 0.942, 0.536, 0.034);
    for (let q = 0; q < 3; q++)
      box(oat, w - 0.8, 1.495 + q * 0.087, 0.225, 0.694, 0.099, 0.156, 0.044);
  }
  walls.forEach(([a, b, l, r], j) => {
    const openings = p.items
      .filter((i) => onWall(i, [a, b, l, r]))
      .sort((u, v) => (r ? u.z - v.z : u.x - v.x));
    const high = full || j < 2 || j >= 4;
    const h = high ? (j === 4 ? 2.849 : 2.85) : 0.17,
      t = j >= 4 ? 0.137 : 0.206;
    function segment(from: number, to: number, y: number, height: number) {
      if (to <= from || height <= 0) return;
      const x = a + (r ? 0 : (to + from) / 2),
        z = b + (r ? (to + from) / 2 : 0);
      box(
        wall,
        x,
        y + height / 2,
        z,
        r ? t : to - from,
        height,
        r ? to - from : t,
      );
      if (!y && height > 0.12)
        box(
          "#e4dccf",
          x,
          0.062,
          z,
          r ? t + 0.03 : to - from,
          0.124,
          r ? to - from : t + 0.03,
        );
    }
    let last = 0;
    for (const i of openings) {
      const info = catalog[i.k],
        u = (r ? i.z - b : i.x - a) - info.w / 2,
        v = u + info.w;
      segment(last, u, 0, h);
      last = v;
      const y = i.k === 22 ? 0.126 : i.k === 23 ? 0.98 : 0;
      segment(u, v, 0, Math.min(y, h));
      segment(u, v, y + info.h, h - y - info.h);
      if (high) group.add(furniture(i, p.floor));
      else if (y < h) segment(u, v, y, 0.05);
    }
    if (j === 4 && !full) {
      segment(last, z + 1.84, 0, h - 0.001);
      segment(z + 1.84, l, 0, 0.173);
      for (let n = 0; n < 11; n++)
        box(wood, a, 1.26, z + 1.88 + n * 0.089, 0.134, 2.52, 0.045);
    } else segment(last, l, 0, h);
  });
  if (z) {
    const mid = (w + x) / 2;
    box(wood, mid, 1.38, z + 0.084, w - x - 0.07, 2.76, 0.045);
    for (let j = 0; j < 32; j++)
      box(
        "#ac7752:wood",
        x + 0.08 + (j * (w - x - 0.16)) / 31,
        1.38,
        z + 0.116,
        0.089,
        2.75,
        0.035,
      );
    box(wall, mid, 1.4, z + 0.142, 1.89, 2.77, 0.04);
    box(wood, mid, 1.84, z + 0.169, 1.088, 1.188, 0.044);
    box("#ffffff:art", mid, 1.84, z + 0.196, 1.029, 1.129, 0.018);
  }
  return group;
}
export function model(p: Project, full = false) {
  const g = architecture(p, full);
  for (const i of p.items) if (i.k < 21) g.add(furniture(i, p.floor));
  return g;
}
export const angle = 0.49,
  elevation = 0.593;
export function framing(p: Project) {
  const { w, d } = layout(p),
    u = Math.sin(angle),
    v = Math.cos(angle);
  return {
    width: (w + 0.22) * v + (d + 0.22) * u,
    height:
      ((w + 0.22) * u + (d + 0.22) * v) * Math.sin(elevation) +
      3.15 * Math.cos(elevation),
    cx: w / 2,
    cy: 1.277,
    cz: d / 2,
  };
}
