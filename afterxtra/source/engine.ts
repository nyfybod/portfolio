import { reflections } from "./reflections";
import { lightweight } from "./lightweight";
import { life } from "./life";
import * as T from "three";
import { world, V, batch, opt, timers, mix, hits, sin, cos } from "./kit";
import { house } from "./house";
import { garden } from "./garden";
import { sky } from "./sky";
import { water } from "./water";
export const mouse = new V();
export function engine(el: HTMLCanvasElement, select: (s: string) => void) {
  let renderer = new T.WebGLRenderer({
    canvas: el,
    antialias: true,
    alpha: false,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.type = T.PCFShadowMap;
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (
    info &&
    /SwiftShader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  )
    opt.q = 0;
  let fence: WebGLSync | null = null;
  let scene = new T.Scene(),
    cam = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 80);
  scene.add(world);
  let { moon, sun } = sky(scene, cam);
  garden();
  house();
  water();
  batch();
  reflections(scene);
  lightweight();
  life(cam, mouse);
  const prop = import.meta.env.VITE_WORLD_PROP;
  if (prop)
    import("./prop")
      .then(({ loadProp }) => loadProp(renderer, prop))
      .then((asset) => {
        world.add(asset);
        renderer.shadowMap.needsUpdate = true;
      })
      .catch(console.error);
  let az = 0.53,
    tilt = 0.34,
    zoom = 1,
    target = new V(0, 1.73, 0),
    a = az,
    e = tilt,
    p = target.clone(),
    size = 1;
  function focus(n: number) {
    let [x, y, z, theta, angle, scale] = [
      [0, 1.73, 0, 0.53, 0.34, 1],
      [-0.62, 2.4, -1, 0.27, 0.19, 1.55],
      [-0.6, 3.54, 0.1, -0.38, 0.22, 2.15],
      [-2.65, 1.76, 0.6, 0.81, 0.31, 1.65],
      [-2.67, 1, 3.15, -0.43, 0.2, 2.45],
      [2, 0.45, 2, 0.81, 0.45, 1.85],
    ][n];
    target.set(x, y, z);
    az = theta;
    tilt = angle;
    zoom = scale;
    a -= Math.round((a - az) / 6.283) * 6.283;
  }
  let q = -1;
  function resize() {
    let w = el.clientWidth,
      h = el.clientHeight,
      span = Math.max(15.45, (15.4 * h) / w);
    cam.top = span / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, [1, 1.55, 2][opt.q]) * size,
    );
    renderer.setSize(w, h, false);
    cam.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  let ray = new T.Raycaster(),
    pointers = new Map<number, T.Vector2>(),
    drag = 0;
  function pick(ev: PointerEvent) {
    let v = new T.Vector2(
      (ev.clientX / el.clientWidth) * 2 - 1,
      1 - (ev.clientY / el.clientHeight) * 2,
    );
    mouse.set(v.x, v.y, 0);
    ray.setFromCamera(v, cam);
    return ray.intersectObjects([...hits, moon], false)[0];
  }
  el.onpointerdown = (ev) => {
    drag = 0;
    el.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, new T.Vector2(ev.clientX, ev.clientY));
  };
  el.onpointermove = (ev) => {
    let u = pointers.get(ev.pointerId);
    if (!u) {
      el.style.cursor = pick(ev) ? "pointer" : "grab";
      return;
    }
    let v = new T.Vector2(ev.clientX, ev.clientY);
    drag += u.distanceTo(v);
    if (pointers.size > 1) {
      let other = [...pointers.values()].find((i) => i !== u)!;
      zoom = T.MathUtils.clamp(
        (zoom * v.distanceTo(other)) / Math.max(1, u.distanceTo(other)),
        0.74,
        2.75,
      );
      drag = 20;
    } else {
      az -= (v.x - u.x) * 0.007;
      tilt = T.MathUtils.clamp(tilt + (v.y - u.y) * 0.005, 0.08, 1.21);
    }
    u.copy(v);
  };
  el.onpointercancel = (ev) => pointers.delete(ev.pointerId);
  el.onpointerup = (ev) => {
    pointers.delete(ev.pointerId);
    if (drag > 5 || pointers.size) return;
    let h = pick(ev);
    if (!h) return;

    if (h.object === moon) opt.moon = !opt.moon;
    else {
      h.object.userData.cb?.(h.point);
      if (["Work", "About", "Experiments", "Contact"].includes(h.object.name))
        select(h.object.name);
    }
  };
  el.onwheel = (ev) => {
    ev.preventDefault();
    zoom = T.MathUtils.clamp(zoom * Math.exp(-ev.deltaY * 0.001), 0.74, 2.75);
  };
  let last = performance.now(),
    t = 0,
    frames = 0,
    total = 0;
  function loop(now: number) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    if (fence) {
      if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return;
      gl.deleteSync(fence);
      el.classList.add("ready");
    }
    let dt = (now - last) / 1000;
    last = now;
    if (!fence && t > 0) el.classList.add("ready");
    if (q !== opt.q) {
      q = opt.q;
      size = 1;
      resize();
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.shadowMap.enabled = q > 0;
      sun.shadow.mapSize.setScalar(q === 2 ? 2048 : 1024);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    if (++frames > 70) {
      if (total > 3.1 && size > 0.75) {
        size -= 0.12;
        resize();
      }
      frames = total = 0;
    }
    total += dt;
    let d = Math.min(dt, 0.18),
      k = 1 - Math.exp(-4 * Math.min(dt, 0.6));
    t += d;
    mix.forEach(
      (v, i) => (mix[i] += ((i === opt.theme ? 1 : 0) - v) * k * 0.44),
    );
    if (opt.auto && !pointers.size) az += d * 0.12;
    a += (az - a) * k;
    e += (tilt - e) * k;
    p.lerp(target, k);
    cam.zoom += (zoom - cam.zoom) * k;
    cam.position
      .set(sin(a) * cos(e), sin(e), cos(a) * cos(e))
      .multiplyScalar(23)
      .add(p);
    cam.lookAt(p);
    cam.updateProjectionMatrix();
    world.position.y = sin(0.73 * t) * 0.068;
    timers.forEach((fn) => fn(t, d));
    renderer.render(scene, cam);
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  }
  requestAnimationFrame(loop);
  return focus;
}
