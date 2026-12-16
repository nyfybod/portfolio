import * as T from "three";
import {
  world,
  V,
  r,
  rand,
  halo,
  timers,
  mix,
  opt,
  sin,
  cos,
  hit,
} from "./kit";
export function life(cam: T.Camera, mouse: T.Vector3) {
  for (let i = 0; i < 14; i++) {
    let h = halo(-2, 6.4, -1.72, 0.8, "#deb9df"),
      f = r();
    timers.push((t) => {
      let a = (f + t * 0.135) % 1;
      h.position.y = 6.4 + a * 1.95;
      h.position.x = -2 - a * opt.wind + sin(t * 1.4 - a * 6) * 0.12;
      h.scale.setScalar(0.38 + a);
      h.material.opacity = 0.135 * (1 - a);
    });
  }
  for (let i = 0; i < 45; i++) {
    let x = rand(-6, 6),
      y = rand(0.3, 3.8),
      z = rand(-3, 6),
      s = halo(x, y, z, 0.32, "#ffb629"),
      o = halo(x, y, z, 0.098, "#fffbbb");
    timers.push((t) => {
      let v =
        (0.51 + 0.48 * sin(t * 1.7 + x * 67)) *
        (1 - mix[2] - mix[3]) *
        opt.count;
      s.position.set(
        x + sin(t * 0.72 + y),
        y + 0.36 * sin(t * 1.3 + x),
        z + sin(x + t * 0.6),
      );
      o.position.copy(s.position);
      s.material.opacity = v;
      o.material.opacity = v * 1.6;
    });
  }
  for (let type = 0; type < 3; type++) {
    let n = [255, 1500, 680][type],
      m = new T.InstancedMesh(
        new T.CircleGeometry(1, 7),
        new T.MeshBasicMaterial({
          color: ["#ff94bc", "#c4dfff", "#ffffff"][type],
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
        }),
        n,
      );
    world.add(m);
    m.frustumCulled = false;
    let particles = Array.from({ length: n }, () => ({
      x: rand(-13, 13),
      z: rand(-9, 9),
      u: r(),
      f: rand(0.72, 1.3),
      b: r(),
      push: 0,
    }));
    let o = new T.Object3D(),
      v = new V();
    timers.push((t, d) => {
      m.material.opacity = [mix[0] + mix[1] * 0.24, mix[2] * 0.38, mix[3]][
        type
      ];
      m.visible = m.material.opacity > 0.006;
      if (!m.visible) return;
      m.count = Math.floor(n * opt.count * [0.52, 0.83, 1][opt.q]);
      for (let i = 0; i < m.count; i++) {
        let a = particles[i],
          j = i + t * a.f;
        a.u = (a.u + d * [0.04, 0.81, 0.062][type] * a.f) % 1;
        let y = 10 - a.u * 17,
          x = a.x + (a.u * 3 + sin(j)) * opt.wind;
        o.position.set(x, y, a.z);
        if (type === 0) {
          v.copy(o.position).project(cam);
          let dx = v.x - mouse.x;
          a.push +=
            (Math.sign(dx) *
              Math.max(0, 0.15 - Math.hypot(dx, v.y - mouse.y)) *
              4 -
              a.push) *
            d *
            4;
          o.position.x += a.push;
        }
        o.rotation.set(
          type ? 0 : j,
          0,
          type === 1 ? -0.13 * opt.wind : j * 1.35,
        );
        let w = 0.013 + a.b ** 4 * 0.048;
        o.scale.set(type === 1 ? 0.006 : w, type === 1 ? 0.19 : w * 1.87, 1);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    });
  }
  for (let i = 0; i < 4; i++) {
    let group = new T.Group();
    world.add(group);
    for (let s of [-1, 1]) {
      let wing = new T.Mesh(
        new T.CircleGeometry(0.066, 9),
        new T.MeshBasicMaterial({
          color: i % 2 ? "#ffcd68" : "#9ceaff",
          side: T.DoubleSide,
        }),
      );
      wing.geometry.scale(0.7, 1, 1);
      wing.geometry.translate(0.043 * s, 0, 0);
      group.add(wing);
      timers.push((t) => (wing.rotation.y = s * sin(t * 20 + i) * 1.24));
    }
    timers.push((t) => {
      let a = t * 0.72 + i * 3;
      group.position.set(
        (i - 1.6) * 1.64 + cos(a),
        1.27 + 0.38 * sin(a * 2.7),
        2.42 + sin(a),
      );
      group.rotation.y = -a;
    });
  }
  cat();
}
function cat() {
  let group = new T.Group(),
    head = new T.Group();
  world.add(group);
  group.add(head);
  function part(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    c = "#ffdfb6",
    ear = false,
  ) {
    let m = new T.Mesh(
      ear ? new T.ConeGeometry(0.5, 1, 5) : new T.SphereGeometry(0.5, 12, 10),
      new T.MeshStandardMaterial({ color: c }),
    );
    m.position.set(x, y, z);
    m.scale.set(w, h, l);
    p.add(m);
    return m;
  }
  part(group, 0, 0.2, 0, 0.34, 0.43, 0.34);
  head.position.set(0, 0.446, 0.09);
  part(head, 0, 0, 0, 0.427, 0.349, 0.34);
  for (let s of [-1, 1]) {
    part(head, s * 0.13, 0.154, 0, 0.165, 0.22, 0.15, "#cb7642", true);
    part(head, s * 0.089, 0, 0.155, 0.04, 0.055, 0.024, "#271424");
    part(group, s * 0.098, 0.077, 0.112, 0.12, 0.17, 0.147);
  }
  part(head, 0, -0.041, 0.175, 0.038, 0.023, 0.02, "#9b4a40");
  let tail = part(group, 0.23, 0.09, -0.04, 0.37, 0.09, 0.094, "#ce753f"),
    jump = 0;
  hit("Cat", -0.78, 0.46, 3.68, 0.78, 0.85, 0.77, () => (jump = 1));
  timers.push((t, d) => {
    jump = Math.max(0, jump - d * 1.3);
    group.position.set(-0.78, 0.114 + 0.44 * sin(jump * 3.14), 3.68);
    head.rotation.y = 0.46 + 0.64 * sin(t * 0.99) * cos(t * 0.42);
    head.rotation.z = 0.14 * sin(t) + jump * 0.49;
    tail.rotation.z = 0.42 * sin(t * 2.21);
    group.rotation.y = 0.26;
  });
}
