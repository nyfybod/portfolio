import * as T from "three";
import {
  canvas,
  glow,
  mix,
  opt,
  r,
  rand,
  sin,
  timers,
  V,
  world,
  mats,
} from "./kit";
function cloudy(g: CanvasRenderingContext2D, N: number) {
  for (let j = 4; j <= 256; j *= 2) {
    let a = document.createElement("canvas");
    a.width = a.height = j;
    let b = a.getContext("2d")!;
    for (let i = 0; i < j * j; i++) {
      b.fillStyle = r() < 0.5 ? "white" : "black";
      b.fillRect(i % j, (i / j) | 0, 1, 1);
    }
    g.globalAlpha = 0.16;
    g.drawImage(a, 0, 0, N, N);
  }
  g.globalAlpha = 1;
}
export function sky(scene: T.Scene, cam: T.OrthographicCamera) {
  let tex = canvas(1024, (g) => {
    g.fillStyle = "#777";
    g.fillRect(0, 0, 1024, 1024);
    cloudy(g, 1024);
    for (let i = 0; i < 2400; i++) {
      let x = r() * 1024,
        y = r() * 1024;
      g.fillStyle = "rgba(255,255,255," + rand(0.2, 1) + ")";
      g.beginPath();
      g.arc(x, y, rand(0.22, 0.96), 0, 7);
      g.fill();
    }
  });
  let bg = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: {
        tex: { value: tex },
        color: { value: new T.Color() },
        aspect: { value: 1 },
        night: { value: 1 },
      },
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,.9999,1.);}",
      fragmentShader: `varying vec2 v;uniform sampler2D tex;uniform vec3 color;uniform float aspect,night;
 void main(){vec2 p=(v-.5)*vec2(aspect,1.);float n=texture2D(tex,v).r;
 float a=exp(-dot(p,p*vec2(3.1,5.)))*(.52+1.11*n);
 gl_FragColor=vec4((vec3(.018,.015,.037)+color*a+max(n-.58,0.)*vec3(1.,.79,.93))*night,1.);}`,
      depthWrite: false,
    }),
  );
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg, cam);
  const stars = canvas(1024, (g) => {
    let state = 743,
      r = () => (state = (state * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 560; i++) {
      let x = r() * 1024,
        y = r() * 1024,
        b = r() ** 5;
      g.fillStyle = "rgba(255,208,238," + (0.24 + b * 0.7) + ")";
      g.beginPath();
      g.arc(x, y, 0.44 + b * 0.77, 0, 7);
      g.fill();
      if (b > 0.87) {
        g.fillStyle = "#ffacca94";
        g.fillRect(x - 2.8, y - 0.32, 5.6, 0.64);
        g.fillRect(x - 0.24, y - 4, 0.48, 8);
      }
    }
  });
  let dust = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: stars,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  cam.add(dust);
  dust.position.z = -52;
  let moonMap = canvas(512, (g) => {
    g.beginPath();
    g.arc(256, 256, 255, 0, 7);
    g.clip();
    g.fillStyle = "#fff9e2";
    g.fillRect(0, 0, 512, 512);
    cloudy(g, 512);
    let l = g.createLinearGradient(0, 0, 0, 512);
    l.addColorStop(0, "#fffff3cf");
    l.addColorStop(1, "#ffbaceaf");
    g.fillStyle = l;
    g.fillRect(0, 0, 512, 512);
  });
  const moon = new T.Sprite(
    new T.SpriteMaterial({ map: moonMap, depthWrite: false }),
  );
  moon.scale.setScalar(3.66);
  cam.add(moon);
  const auraMap = canvas(256, (g) => {
    let l = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    l.addColorStop(0, "white");
    l.addColorStop(0.31, "#ffffffaa");
    l.addColorStop(0.42, "#ffffff55");
    l.addColorStop(0.62, "#ffffff19");
    l.addColorStop(1, "#ffffff00");
    g.fillStyle = l;
    g.fillRect(0, 0, 256, 256);
  });
  const aura = new T.Sprite(
    new T.SpriteMaterial({
      map: auraMap,
      color: "#ff8cad",
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  aura.scale.setScalar(10);
  cam.add(aura);
  let sun = new T.DirectionalLight("#ffe3f1", 2),
    rim = new T.DirectionalLight("#ff8cbc", 3),
    amb = new T.HemisphereLight("#cfdeff", "#ad7eae", 1.45);
  scene.add(sun, rim, amb);
  sun.castShadow = true;
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -0.0003;
  Object.assign(sun.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -8,
    far: 40,
  });
  rim.position.set(-4, 6, -6);
  let colors = [
    [0.265, 0.105, 0.27],
    [0.066, 0.13, 0.29],
    [0.15, 0.22, 0.33],
    [0.22, 0.28, 0.44],
  ].map((a) => new T.Color(...a));
  scene.fog = new T.FogExp2("#926eae", 0.007);
  timers.push((t, d) => {
    let c = bg.material.uniforms.color.value.setRGB(0, 0, 0);
    colors.forEach((v, i) => c.add(v.clone().multiplyScalar(mix[i])));
    c.r *= 0.5 + opt.time;
    c.b *= 1.24 - 0.48 * opt.time;
    bg.material.uniforms.aspect.value = cam.right / cam.top;
    bg.material.uniforms.night.value = 0.64 + opt.time * 0.72;
    dust.scale.set((2 * cam.right) / cam.zoom, (2 * cam.top) / cam.zoom, 1);
    dust.material.opacity = 0.67 + 0.16 * sin(0.77 * t);
    moon.position.set(3.38 / cam.zoom, 3.66 / cam.zoom, -48);
    aura.position.copy(moon.position);
    aura.position.z -= 0.1;
    moon.scale.setScalar(3.66 / cam.zoom);
    aura.scale.setScalar(10 / cam.zoom);
    aura.material.opacity = T.MathUtils.lerp(
      aura.material.opacity,
      opt.moon ? 0.81 + 0.06 * sin(t * 0.4) : 0.05,
      d * 3,
    );
    moon.material.color.setScalar(aura.material.opacity * 2.1);
    sun.position.set(5 + sin(t * 0.15), 10, 4);
    sun.intensity =
      (1.1 + opt.time * 2.6) *
      (1 - mix[1] * 0.5 - mix[2] * 0.45) *
      (0.55 + aura.material.opacity * 0.58);
    sun.color.set("#ffdeed").lerp(new T.Color("#83bcff"), 1 - mix[0]);
    amb.intensity = 0.69 + opt.time * 1.46 - mix[1] * 0.48;
    rim.intensity = 1.2 + mix[0] * 2.2;
    rim.color.set("#ff91bb").lerp(new T.Color("#90cbff"), 1 - mix[0]);
    (scene.fog as T.FogExp2).density = 0.005 + 0.014 * mix[2] + 0.006 * mix[3];
    mats.base.roughness = 0.91 - 0.72 * mix[2];
    mats.tile.roughness = 0.55 - 0.43 * mix[2];
  });
  return { moon, sun };
}
