import {
  box,
  shape,
  rod,
  V,
  lamp,
  hit,
  halo,
  timers,
  mats,
  opt,
  sin,
  world,
} from "./kit";
import * as T from "three";
const wood = "#702e31",
  dark = "#351628",
  red = "#bc4432",
  gold = "#ec9950",
  tile = "#394471",
  X = -0.62,
  Z = -1.24;
function roof(y: number, w: number, d: number, h: number, top: boolean) {
  for (let side of [-1, 1])
    for (let end of [true, false]) {
      let width = end ? w : d,
        depth = end ? d : w,
        ridge = end ? (top ? w * 0.64 : w * 0.71) : top ? 0 : d * 0.6;
      function pt(a: number, t: number) {
        let u = a * (width + (ridge - width) * t),
          v = side * depth * (1 - t * (top ? 1 : end ? 0.4 : 0.29));
        return new V(
          X + (end ? u : v),
          y +
            h * (0.45 * t + 0.55 * t * t) +
            Math.pow(a, 6) * (0.32 - 0.16 * t),
          Z + (end ? v : u),
        );
      }
      let n = Math.ceil(width * 12);
      for (let i = 0; i <= n; i++) {
        let a = (i * 2) / n - 1,
          p = pt(a, 0);
        for (let j = 0; j < 7; j++) {
          let q = pt(a, (j + 1) / 7);
          rod(
            i % 2 ? tile : "#485586",
            p,
            q,
            0.205 * (1 - ((1 - ridge / width) * j) / 7),
            "tile",
          );
          if (i == 0 || i == n) rod("#60739d", p, q, 0.235, "tile");
          p = q;
        }
        p = pt(a, 0);
        shape("ball", "#7282a3", p.x, p.y, p.z, 0.148, 0.148, 0.148, "tile");
        for (let j = 0; j < 4; j++) {
          let q = pt(a, 0),
            b = pt(a + 2 / n, 0);
          q.y -= 0.1 + j * 0.077;
          b.y -= 0.1 + j * 0.077;
          if (i < n)
            rod(
              [dark, red, gold, wood][j],
              q,
              b,
              j == 2 ? 0.038 : 0.098,
              "base",
              true,
            );
        }
        if (i % 2 == 0) {
          p.y -= 0.37;
          shape("round", gold, p.x, p.y, p.z, 0.085, 0.08, 0.085);
        }
      }
    }
  if (top) {
    for (let j = -15; j <= 15; j++) {
      let a = j / 15,
        x = X + a * w * 0.71,
        u = y + h + 0.14 + 0.18 * a ** 6;
      box(tile, x, u, Z, 0.14, 0.33, 0.32, "tile");
      shape(
        "pole",
        "#64759b",
        x,
        u + 0.19,
        Z,
        0.24,
        0.14,
        0.24,
        "tile",
        0,
        0,
        1.57,
      );
      if (Math.abs(j) == 15) {
        shape("ball", gold, x, u + 0.17, Z, 0.19, 0.19, 0.19);
        shape("tip", tile, x, u + 0.38, Z, 0.24, 0.45, 0.24, "tile");
      }
    }
  }
}
function floor(y: number, w: number, d: number, h: number, upper: boolean) {
  box(dark, X, y, Z, w * 2 + 0.64, 0.21, d * 2 + 0.86);
  for (
    let i = -Math.floor((w + 0.32) * 10);
    i <= Math.floor((w + 0.32) * 10);
    i++
  )
    box(wood, X + i * 0.1, y + 0.12, Z, 0.097, 0.06, d * 2 + 0.84);
  for (let s of [-1, 1])
    for (let front of [true, false]) {
      let a = front ? w : d,
        b = front ? d : w;
      function beam(
        c: string,
        l: number,
        u: number,
        v: number,
        L: number,
        H: number,
        D: number,
        k: "base" | "glass" = "base",
      ) {
        box(
          c,
          X + (front ? l : v * s),
          y + u,
          Z + (front ? v * s : l),
          front ? L : D,
          H,
          front ? D : L,
          k,
        );
      }
      let n = front ? 4 : 3;
      for (let i = 0; i < n; i++) {
        let l = a * ((2 * i + 1) / n - 1);
        beam(
          i % 2 ? "#ffaf55" : "#ffce77",
          l,
          h / 2,
          b - 0.1,
          (2 * a) / n,
          h,
          0.045,
          "glass",
        );
        for (let j = 0; j < 5; j++)
          beam(wood, l + (a / n) * (j * 0.4 - 0.8), h / 2, b, 0.029, h, 0.045);
        for (let v of [0.17, 0.52, 0.79, 0.87, 0.94])
          beam(wood, l, h * v, b, (2 * a) / n, 0.034, 0.054);
        beam(red, l, h - 0.08, b + 0.09, 0.38, 0.17, 0.24);
        beam(gold, l, h - 0.18, b + 0.08, 0.25, 0.04, 0.16);
      }
      for (let i = 0; i <= n; i++)
        beam(dark, a * ((i * 2) / n - 1), h / 2, b, 0.135, h, 0.155);
      for (let u of [0.15, h - 0.37, h])
        beam(wood, 0, u, b, 2 * a + 0.38, 0.12, 0.19);
      for (let i = -10; i <= 10; i++)
        beam(red, (i * a) / 10, h + 0.09, b + 0.2, 0.08, 0.17, 0.62);
      if (upper || !front || s == -1) {
        for (let i = -8; i <= 8; i++)
          beam(
            i % 4 ? wood : red,
            (i * (a + 0.29)) / 8,
            0.41,
            b + 0.32,
            i % 4 ? 0.04 : 0.096,
            0.55,
            0.08,
          );
        for (let v of [0.28, 0.65])
          beam(red, 0, v, b + 0.32, 2 * a + 0.88, 0.07, 0.092);
        beam(gold, 0, 0.7, b + 0.32, 2 * a + 0.88, 0.023, 0.09);
      }
    }
  for (let s of [-1, 1])
    for (let j of [-1, 1]) {
      let x = X + s * (w + 0.15),
        z = Z + j * (d + 0.19);
      box(wood, x, y + h * 0.5, z, 0.14, h, 0.14);
      box(gold, x, y + 0.25, z, 0.17, 0.08, 0.17);
      lamp(x, y + h - 0.63, z + 0.19 * j, upper ? 0.83 : 1);
    }
  let g = halo(X, y + h * 0.51, Z + d + 0.13, 4, "#ff7622");
  timers.push((t) => {
    g.material.opacity = opt.light ? 0.28 : 0.03;
    mats.glass.color.setScalar(
      opt.light ? 0.91 + 0.08 * sin(0.57 * t) * sin(0.29 * t) : 0.095,
    );
  });
}
export function house() {
  box("#43334a", X, 0.28, Z, 4, 0.65, 3.15);
  floor(0.57, 1.84, 1.32, 1.73, false);
  roof(2.54, 2.69, 2.03, 0.82, false);
  floor(3.2, 1.42, 1.09, 1.46, true);
  roof(4.94, 2.22, 1.73, 1.27, true);
  box("#524058", X - 1.42, 5.62, Z - 0.48, 0.41, 1.45, 0.42);
  box(dark, X - 1.42, 6.35, Z - 0.48, 0.5, 0.13, 0.51);
  for (let j = 0; j < 5; j++)
    box(wood, X, 0.63 - j * 0.14, 0.63 + j * 0.234, 1.55, 0.18, 0.25);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      box(
        red,
        X + s * 0.8,
        0.79 - i * 0.14,
        0.63 + i * 0.234,
        0.091,
        0.66,
        0.095,
      );
    box(red, X + s * 0.8, 0.86, 1.1, 0.12, 0.09, 1.37, "base", 0.54);
  }
  let light = new T.PointLight(0xff8234, 5, 3);
  light.position.set(X, 1.38, 0.49);
  world.add(light);
  timers.push(() => (light.intensity = opt.light ? 5 : 0));
  hit("Work", X, 1.52, Z, 4, 2.68, 2.75, () => (opt.light = !opt.light));
  hit("About", X, 3.6, Z, 3.65, 1, 3);
  hit("Work", X, 5, Z, 4, 1.8, 2.7, () => (opt.light = !opt.light));
}
