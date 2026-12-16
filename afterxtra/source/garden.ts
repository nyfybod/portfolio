import * as T from "three";
import {
  world,
  V,
  r,
  rand,
  shape,
  box,
  rod,
  sin,
  cos,
  hit,
  lamp,
  mats,
  opt,
  timers,
  mix,
  halo,
} from "./kit";
export const river = (z: number) => 2.36 + 0.44 * sin(z * 1.25);
function tree(x: number, z: number, h: number, dir: number) {
  const bark = "#492137";
  function limb(p: T.Vector3, H: number, a: number, w: number, n: number) {
    let q = p
      .clone()
      .add(new V(H * dir * sin(a), H * cos(a), H * rand(-0.48, 0.48)));
    rod(bark, p, q, w);
    shape("rock", bark, q.x, q.y, q.z, w, w, w);
    if (n > 0) {
      limb(q, H * 0.78, a * 0.56 + rand(-0.6, 0.18), w * 0.71, n - 1);
      limb(q, H * 0.77, a * 0.6 + rand(0.4, 1.14), w * 0.59, n - 1);
      if (n == 2) limb(q, H * 0.77, -0.98, w * 0.56, n - 1);
    } else {
      for (let j = 0; j < 5; j++) {
        let b = q
          .clone()
          .add(
            new V(
              rand(-0.56, 0.56),
              rand(-0.19, 0.39),
              rand(-0.57, 0.57),
            ).multiplyScalar(h / 4),
          );
        rod(bark, q, b, 0.049);
        let rad = (rand(0.36, 0.79) * h) / 4;
        for (let i = 0; i < 43; i++) {
          let u = r() * 6.28,
            v = rand(-1, 1),
            d = rad * Math.sqrt(1 - v * v) * Math.sqrt(r()),
            size = (rand(0.15, 0.36) * h) / 4;
          let color = ["#9c255b", "#d83673", "#ff5e91", "#ff89ab", "#ffb3cb"][
            Math.floor((v + 1) * 2.49)
          ];
          shape(
            "leaf",
            color,
            b.x + cos(u) * d,
            b.y + v * rad * 0.61,
            b.z + sin(u) * d,
            size,
            size * 0.84,
            size,
            "leaf",
            r(),
            r(),
            r(),
          );
        }
      }
    }
  }
  limb(new V(x, 0, z), h * 0.345, 0.28, 0.39, 3);
  for (let i = 0; i < 7; i++)
    rod(
      bark,
      new V(x, 0.45, z),
      new V(x + 0.65 * cos(i), 0, z + 0.64 * sin(i)),
      0.19,
    );
}
export function garden() {
  shape("round", "#302139", 0, -0.96, 0, 8.94, 1.45, 8.94);
  shape("round", "#404562", 0, -0.45, 0, 9, 0.55, 9);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 23; j++) {
      let a = j * 0.391 - 4.3,
        b = i < 2 ? 4.25 : -4.25,
        x = i % 2 ? a : b,
        z = i % 2 ? b : a;
      let gap = i % 2 && Math.abs(x - river(z)) < 0.96;
      for (let k = gap ? 1 : 0; k < 4; k++) {
        let w = rand(0.46, 1.08);
        shape(
          "rock",
          ["#554055", "#42374e", "#312742", "#211a35"][k],
          x * (1 - k * 0.018),
          -0.48 - k * 0.41 + rand(-0.16, 0.16),
          z * (1 - k * 0.018),
          w,
          rand(0.65, 1.16),
          w,
          "base",
          r(),
          r(),
          r(),
        );
      }
      if (gap) continue;
      for (let k = 0; k < 3; k++)
        shape(
          "rock",
          k ? "#587345" : "#284339",
          x + rand(-0.21, 0.21),
          -0.18 + rand(-0.14, 0.12),
          z + rand(-0.19, 0.19),
          0.79,
          0.58,
          0.72,
          "snow",
          0.1,
          r(),
        );
      let l = rand(0.2, 1.65);
      for (let j = 0; j < l * 13; j++)
        shape(
          "leaf",
          j % 3 ? "#3e623d" : "#7a8a43",
          x * 1.078 + rand(-0.065, 0.065),
          -0.12 - j * 0.072,
          z * 1.078 + rand(-0.05, 0.05),
          0.19 - j * 0.005,
          0.19,
          0.15,
          "plant",
          r(),
          r(),
          r(),
        );
    }
  for (let i = 0; i < 46; i++) {
    let z = i * 0.193 - 4.34,
      x = river(z);
    for (let s of [-1, 1]) {
      let a = x + s * rand(0.67, 0.92),
        b = s * 4.44;
      box(
        "#436143",
        (a + b) / 2,
        -0.18,
        z,
        Math.abs(b - a),
        0.4,
        0.225,
        "snow",
      );
      shape(
        "rock",
        "#575672",
        a,
        0.03,
        z,
        rand(0.27, 0.58),
        rand(0.17, 0.48),
        0.43,
        "base",
        r(),
        r(),
      );
    }
  }
  for (let j = 0; j < 19; j++) {
    let x = -0.6 + 0.53 * sin(j * 0.39),
      z = 1.69 + j * 0.15;
    for (let i = -1; i <= 1; i++)
      shape(
        "rock",
        "#a89ba0",
        x + i * 0.41,
        0.05,
        z,
        rand(0.38, 0.56),
        0.115,
        0.38,
        "base",
        0,
        r(),
      );
  }
  for (let i = 0; i < 280; i++) {
    let x = rand(-4.37, 4.37),
      z = rand(-4.4, 4.4);
    if (
      Math.abs(x - river(z)) < 0.92 ||
      (z < 0.68 && Math.abs(x + 0.6) < 2.13) ||
      (z > 0 && Math.abs(x + 0.6 - 0.53 * sin((z - 1.69) * 2.6)) < 1) ||
      (Math.abs(z - 1.92) < 0.68 && x > 0)
    )
      continue;
    let w = rand(0.25, 0.93),
      c = ["#245349", "#53833e", "#809132", "#316558", "#ba305d"][i % 5];
    if (i % 4 == 0)
      shape("rock", "#646080", x, 0.13, z, w, w * 0.81, w, "base", r(), r());
    else
      for (let j = 0; j < 15; j++) {
        let a = r() * 6.28,
          d = r() * 0.48;
        shape(
          "leaf",
          c,
          x + w * cos(a) * d,
          w * (0.5 - d * 0.69) * r(),
          z + w * sin(a) * d,
          w * 0.34,
          w * 0.35,
          w * 0.32,
          "snow",
          r(),
          r(),
        );
      }
    for (let j = 0; j < 15; j++) {
      let X = x + rand(-0.52, 0.52),
        Z = z + rand(-0.51, 0.51),
        h = rand(0.13, 0.41);
      shape(
        "tip",
        j % 2 ? "#91a645" : "#458659",
        X,
        h * 0.43,
        Z,
        0.07,
        h,
        0.07,
        "plant",
        r() - 0.5,
        r(),
        r() - 0.5,
      );
      if (j % 6 == 0)
        shape(
          "ball",
          ["#ffd16a", "#ff5fa6", "#ffaed8"][i % 3],
          X,
          h * 0.84,
          Z,
          0.085,
          0.062,
          0.083,
          "lit",
        );
    }
  }
  tree(-3.29, 0.2, 4.12, -1);
  tree(3.47, -2.61, 3.54, 1);
  tree(-2.87, -3.39, 3.24, 1);
  hit("Experiments", -3.6, 2, 0.4, 2.1, 4, 2);
  for (let i = 0; i <= 22; i++) {
    let t = i / 11 - 1,
      x = 2.36 + t * 1.75,
      y = 0.16 + 0.39 * (1 - t * t);
    box("#ad382a", x, y, 1.92, 0.154, 0.105, 1.02, "base", 0, 0, -0.43 * t);
    for (let s of [-1, 1]) {
      let z = 1.92 + s * 0.5;
      if (i % 3 == 0 || i == 22) {
        box("#d63e27", x, y + 0.25, z, 0.086, 0.63, 0.086);
        shape("ball", "#ffbb50", x, y + 0.59, z, 0.112, 0.129, 0.112);
      }
      for (let j of [0.22, 0.49])
        box(
          "#ed4b31",
          x,
          y + j,
          z,
          0.176,
          0.065,
          0.068,
          "base",
          0,
          0,
          -0.43 * t,
        );
    }
  }
  for (let [x, z] of [
    [-2.67, 3.15],
    [3.83, 3.37],
    [0.61, 3.28],
    [-2.65, 1.26],
    [3.75, 0.48],
  ]) {
    box("#492138", x, 0.49, z, 0.124, 1, 0.124);
    box("#5a2833", x, 1.14, z, 0.62, 0.094, 0.59);
    shape("tip", "#333665", x, 1.29, z, 0.75, 0.32, 0.75, "tile");
    lamp(x, 0.86, z, 1, x === -2.67 && z > 3);
  }
  const wind = { value: 0 },
    snow = { value: 0 };
  for (let k of ["plant", "leaf", "snow", "tile"] as const) {
    let m = mats[k];
    m.customProgramCacheKey = () => k;
    m.onBeforeCompile = (s) => {
      s.uniforms.breeze = wind;
      s.uniforms.frost = snow;
      s.vertexShader =
        "uniform float breeze; uniform float frost;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
 vec3 pos=instanceMatrix[3].xyz;
 transformed.x+=${k === "leaf" ? ".28" : k === "plant" ? "1.3" : "0.0"}*breeze*sin(pos.z+pos.x*.8)*max(position.y+.5,.0);
 vColor.xyz=mix(vColor.xyz,vec3(.86,.91,1.),frost*${k === "tile" ? "1.0" : "smoothstep(-.7,.3,normal.y)"});`,
        );
    };
  }
  timers.push((t) => {
    wind.value = opt.wind * (sin(t * 1.4) + 0.48 * sin(t * 2.35));
    snow.value = mix[3];
  });
}
