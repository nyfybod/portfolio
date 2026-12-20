import * as T from "three";
import { angle, elevation, framing, model } from "./model";
import { Project, initial, layout, Item, place } from "./floorplan";
import { catalog } from "../content";
const base = JSON.stringify(initial());
const vec = (a: number, b: number) =>
  new T.Vector3(
    Math.sin(a) * Math.cos(b),
    Math.sin(b),
    Math.cos(a) * Math.cos(b),
  );
const clamp = T.MathUtils.clamp;
type Pose = {
  a: number;
  b: number;
  zoom: number;
  x: number;
  z: number;
  walk: number;
};
function initialPose(p: Project, mode = 0): Pose {
  const { cx, cz } = framing(p);
  return {
    a: mode === 2 ? 0 : mode === 1 ? 0.4 : angle,
    b: mode === 2 ? Math.PI / 2 - 0.0001 : mode === 1 ? 0.17 : elevation,
    zoom: 1,
    x: mode === 1 ? cx + 0.12 : cx,
    z: mode === 1 ? cz * 1.86 : cz,
    walk: mode === 1 ? 1 : 0,
  };
}
function ambient(p: Project) {
  const group = new T.Group();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 7, 64, 64, 64);
  g.addColorStop(0, "rgba(39,20,5,.59)");
  g.addColorStop(0.58, "rgba(40,20,5,.26)");
  g.addColorStop(1, "rgba(40,20,5,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  });
  const plane = new T.PlaneGeometry();
  for (const i of p.items) {
    if (i.k === 9 || i.k === 8 || i.k >= 21) continue;
    const m = new T.Mesh(plane, mat),
      c = catalog[i.k];
    m.rotation.order = "YXZ";
    m.rotation.x = -Math.PI / 2;
    m.rotation.y = (-i.r * Math.PI) / 180;
    m.scale.set(c.w * 1.55 + 0.28, c.d * 1.55 + 0.28, 1);
    m.position.set(i.x, 0.031, i.z);
    group.add(m);
  }
  return {
    group,
    dispose: () => {
      mat.map?.dispose();
      mat.dispose();
      plane.dispose();
    },
  };
}
export class Studio {
  private canvas: HTMLCanvasElement;
  private render?: T.WebGLRenderer;
  private scene = new T.Scene();
  private ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 200);
  private perspective = new T.PerspectiveCamera(65, 1, 0.02, 300);
  private camera: T.Camera = this.ortho;
  private sun = new T.DirectionalLight(0xffe6c6, 3);
  private sky = new T.HemisphereLight(0xfff8ec, 0xffe3ce, 2.1);
  private building?: T.Group;
  private ao?: ReturnType<typeof ambient>;
  private box?: T.BoxHelper;
  private project: Project;
  private mode = 0;
  private dest: Pose;
  private pose: Pose;
  private selected = 0;
  private frame = 0;
  private dirty = true;
  private moved = false;
  private start?: number[];
  private drag?: { i: Item; origin: T.Vector3; next?: Item };
  snap = true;
  edit?: (i: Item, end: boolean) => void;
  private exporting = false;
  private resize: ResizeObserver;
  private keys = new Set<string>();
  private reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private idle = 0;
  private then = 0;
  private software = false;
  private shadowHour = -1;
  private pick: (id: number) => void;
  private fallback: HTMLImageElement;
  private fail: () => void;
  constructor(
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    p: Project,
    pick: (id: number) => void,
    fail: () => void,
  ) {
    this.canvas = canvas;
    this.fallback = image;
    this.project = p;
    this.pick = pick;
    this.fail = fail;
    this.pose = initialPose(p);
    this.dest = { ...this.pose };
    this.scene.add(this.sky, this.sun, this.sun.target);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, {
      left: -8,
      right: 8,
      top: 8,
      bottom: -8,
      near: 0.1,
      far: 41,
    });
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.normalBias = 0.014;
    this.sun.shadow.bias = -0.00016;
    this.resize = new ResizeObserver(this.schedule);
    this.resize.observe(canvas);
    canvas.addEventListener("pointerdown", this.down);
    canvas.addEventListener("pointermove", this.move);
    canvas.addEventListener("pointerup", this.up);
    canvas.addEventListener("pointercancel", this.up);
    canvas.addEventListener("wheel", this.wheel, { passive: false });
    window.addEventListener("keydown", this.key);
    window.addEventListener("keyup", this.key);
    window.addEventListener("blur", this.blur);
    this.schedule();
  }
  private blur = () => this.keys.clear();
  private key = (e: KeyboardEvent) => {
    if (
      document.querySelector(".shade") ||
      this.mode !== 1 ||
      !this.canvas.clientWidth ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target instanceof HTMLInputElement
    )
      return;
    if (
      [
        "KeyW",
        "KeyS",
        "KeyA",
        "KeyD",
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
      ].includes(e.code)
    ) {
      e.preventDefault();
      if (e.type === "keydown") this.keys.add(e.code);
      else this.keys.delete(e.code);
      this.schedule();
    }
  };
  private ray(x: number, y: number) {
    const { left, top, width, height } = this.canvas.getBoundingClientRect();
    this.view(width, height);
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2),
      this.camera,
    );
    return ray;
  }
  floorPoint(x: number, y: number) {
    return this.ray(x, y).ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0)),
      new T.Vector3(),
    );
  }
  private hit(x: number, y: number) {
    this.prepare();
    return (
      this.ray(x, y).intersectObject(this.building!)[0]?.object.parent?.userData
        .id || 0
    );
  }
  private down = (e: PointerEvent) => {
    this.canvas.setPointerCapture(e.pointerId);
    this.start = [e.clientX, e.clientY, this.dest.a, this.dest.b];
    this.drag = undefined;
    if (
      this.selected &&
      this.mode !== 1 &&
      this.hit(e.clientX, e.clientY) === this.selected
    ) {
      const i = this.project.items.find((o) => o.id === this.selected),
        origin = this.floorPoint(e.clientX, e.clientY);
      if (i && origin) this.drag = { i, origin };
    }
  };
  private move = (e: PointerEvent) => {
    if (!this.start || !this.canvas.hasPointerCapture(e.pointerId)) return;
    const [x, y, a, b] = this.start,
      dx = e.clientX - x,
      dy = e.clientY - y;
    if (Math.hypot(dx, dy) < 4) return;
    if (this.drag) {
      const { i, origin } = this.drag,
        v = this.floorPoint(e.clientX, e.clientY);
      if (v) {
        const next = place(
          this.project,
          { ...i, x: i.x + v.x - origin.x, z: i.z + v.z - origin.z },
          this.snap,
        );
        if (next) {
          this.drag.next = next;
          this.edit?.(next, false);
        }
      }
      return;
    }
    const dir = this.mode === 1 ? 1 : -1;
    this.dest.a = a + dir * dx * 0.007;
    this.dest.b = clamp(
      b - dir * dy * 0.007,
      this.mode === 1 ? -1 : 0.05,
      1.5707,
    );
    this.moved = true;
    this.schedule();
  };
  private up = (e: PointerEvent) => {
    if (!this.start) return;
    const [x, y] = this.start;
    this.start = undefined;
    const next = this.drag?.next;
    this.drag = undefined;
    if (next) {
      this.edit?.(next, true);
      return;
    }
    if (Math.hypot(e.clientX - x, e.clientY - y) <= 5)
      this.pick(this.hit(x, y));
  };
  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    this.zoom(e.deltaY < 0 ? 1.115 : 1 / 1.115);
  };
  zoom(mult: number) {
    if (this.mode === 1) {
      this.walk(mult > 1 ? 0.28 : -0.28, 0);
      return;
    }
    this.dest.zoom = clamp(this.dest.zoom * mult, 0.48, 3.8);
    this.moved = true;
    this.schedule();
  }
  orbit() {
    this.dest.a += 0.36;
    this.moved = true;
    this.schedule();
  }
  walk(f: number, side: number) {
    const { w, d, x, z } = layout(this.project),
      a = this.dest.a;
    let px = clamp(
      this.dest.x - Math.sin(a) * f + Math.cos(a) * side,
      0.22,
      w - 0.22,
    );
    let pz = clamp(
      this.dest.z - Math.cos(a) * f - Math.sin(a) * side,
      0.22,
      d - 0.22,
    );
    const through = (r: number, t: number) =>
      this.project.items.some(
        (i) =>
          i.k === 21 &&
          i.r === r &&
          (r ? i.x === x : i.z === z) &&
          Math.abs((r ? i.z : i.x) - t) < 0.45,
      );
    if (z && Math.abs(px - x) < 0.15 && !through(90, pz)) px = this.dest.x;
    if (z && px > x && Math.abs(pz - z) < 0.15 && !through(0, px))
      pz = this.dest.z;
    this.dest.x = px;
    this.dest.z = pz;
    this.schedule();
  }
  setView(mode: number) {
    if ((mode === 1) !== (this.mode === 1)) this.dirty = true;
    this.mode = mode;
    this.keys.clear();
    this.dest = initialPose(this.project, mode);
    this.moved = false;
    this.schedule();
  }
  update(p: Project, id: number) {
    const prev = this.project;
    this.project = p;
    if (p.preset !== prev.preset) this.setView(this.mode);
    if (
      p.items !== prev.items ||
      p.floor !== prev.floor ||
      p.wall !== prev.wall
    )
      this.dirty = true;
    if (id !== this.selected) {
      this.selected = id;
      this.highlight();
    }
    this.schedule();
  }
  private highlight() {
    if (this.box) {
      this.scene.remove(this.box);
      this.box.dispose();
      this.box = undefined;
    }
    const item = this.building?.children.find(
      (o) => o.userData.id === this.selected,
    );
    if (item) {
      this.box = new T.BoxHelper(item, 0xc17b2c);
      this.scene.add(this.box);
    }
  }
  private prepare() {
    const p = this.project;
    if (this.dirty) {
      if (this.building) this.scene.remove(this.building);
      if (this.ao) {
        this.scene.remove(this.ao.group);
        this.ao.dispose();
      }
      this.building = model(p, this.mode === 1);
      this.ao = ambient(p);
      this.scene.add(this.building, this.ao.group);
      this.building.updateMatrixWorld();
      this.shadowHour = -1;
      this.dirty = false;
      this.highlight();
    }
    const { cx, cz } = framing(p);
    const a = ((p.hour - 13.5) * Math.PI) / 14,
      h = Math.max(0.06, Math.cos(a)),
      sun = this.sun;
    sun.position.set(
      cx - 14 * Math.cos(a * 1.14),
      0.88 + 10 * h,
      cz - 13 * Math.sin(a) - 4,
    );
    sun.target.position.set(cx, 0, cz);
    sun.intensity = 1.3 + 2.35 * h;
    sun.color.set(0xffad6b).lerp(new T.Color(0xffebcf), h);
    this.sky.intensity = 1.12 + h * 1.08;
    this.sky.color.set(0xffdabf).lerp(new T.Color(0xfffcf7), h);
  }
  private view(w: number, h: number) {
    const f = framing(this.project),
      ar = w / h;
    const compact = matchMedia("(max-width:900px)").matches;
    const scale =
      Math.max(
        (f.width * 1.004) / (ar * (compact ? 0.94 : 0.9)),
        (f.height * 1.004) / (compact ? 0.76 : 0.804),
      ) / this.pose.zoom;
    const { a, b, x, z, walk } = this.pose;
    const dir = vec(a, b);
    if (walk < 0.0005) {
      const c = this.ortho;
      Object.assign(c, {
        left: (-ar * scale) / 2,
        right: (ar * scale) / 2,
        top: scale / 2,
        bottom: -scale / 2,
      });
      c.position
        .set(
          x,
          f.cy -
            scale * (matchMedia("(max-width:900px)").matches ? 0.01 : 0.008),
          z,
        )
        .addScaledVector(dir, 30);
      c.updateProjectionMatrix();
      this.camera = c;
    } else {
      const c = this.perspective;
      c.aspect = ar;
      c.fov = (ar < 1 ? 79 : 66) * Math.max(walk, 0.04);
      const dist =
        ((1 - walk) * scale) / (2 * Math.tan((c.fov * Math.PI) / 360));
      c.position
        .set(x, f.cy + (1.59 - f.cy) * walk, z)
        .addScaledVector(dir, dist);
      c.updateProjectionMatrix();
      this.camera = c;
    }
    this.camera.lookAt(this.camera.position.clone().sub(dir));
    this.camera.updateMatrixWorld();
  }
  private draw(w: number, h: number, ratio: number) {
    if (!this.render) {
      const context = this.canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      if (!context) {
        this.fail();
        return false;
      }
      const ext = context.getExtension("WEBGL_debug_renderer_info");
      this.software =
        !!ext &&
        /swiftshader|llvmpipe|software/i.test(
          context.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        );
      if (this.software) this.sun.shadow.mapSize.set(1024, 1024);
      const r = (this.render = new T.WebGLRenderer({
        canvas: this.canvas,
        context,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      }));
      r.shadowMap.enabled = true;
      r.shadowMap.autoUpdate = false;
      r.shadowMap.type = T.PCFSoftShadowMap;
    }
    const r = this.render;
    if (this.dirty || this.shadowHour !== this.project.hour) {
      r.shadowMap.needsUpdate = true;
      this.shadowHour = this.project.hour;
    }
    if (this.software && !this.exporting) ratio = ratio === 1 ? 0.46 : 1;
    this.prepare();
    this.view(w, h);
    if (
      this.canvas.width !== Math.floor(w * ratio) ||
      this.canvas.height !== Math.floor(h * ratio)
    )
      r.setSize(w * ratio, h * ratio, false);
    if (this.box) this.box.visible = !this.exporting;
    r.render(this.scene, this.camera);
    this.shadowHour = this.project.hour;
    return true;
  }
  private schedule = () => {
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  };
  private tick = () => {
    this.frame = 0;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    if (this.keys.size) {
      const k = this.keys,
        axis = (a: string, b: string) =>
          Number(k.has("Key" + a) || k.has("Arrow" + b));
      const now = performance.now(),
        dt = clamp((now - this.idle) * 0.002, 0.03, 0.13);
      this.idle = now;
      this.walk(
        (axis("W", "Up") - axis("S", "Down")) * dt,
        (axis("D", "Right") - axis("A", "Left")) * dt,
      );
    }
    const now = performance.now(),
      dt = now - this.then;
    this.then = now;
    const ease = this.software
      ? 0.74
      : dt > 200
        ? 0.28
        : 1 - Math.exp(-dt / 69);
    let moving = false;
    for (const key of Object.keys(this.pose) as (keyof Pose)[]) {
      const diff = this.dest[key] - this.pose[key];
      if (this.reduce || Math.abs(diff) < (this.software ? 0.045 : 0.001))
        this.pose[key] = this.dest[key];
      else {
        this.pose[key] += diff * ease;
        moving = true;
      }
    }
    if (moving) this.schedule();
    const cached =
      !moving &&
      !this.mode &&
      !this.moved &&
      !this.selected &&
      JSON.stringify(this.project) === base;
    if (
      !cached &&
      !this.draw(
        w,
        h,
        moving ? 1 : Math.min(2, Math.max(1.35, devicePixelRatio)),
      )
    )
      return;
    this.fallback.hidden = !cached;
    this.canvas.style.opacity = cached ? "0" : "1";
  };
  png() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const width = w || 1100,
      height = h || 820,
      ratio = 2600 / Math.max(width, height);
    this.exporting = true;
    try {
      if (!this.draw(width, height, ratio)) return;
    } finally {
      this.exporting = false;
    }
    const c = document.createElement("canvas");
    c.width = this.canvas.width;
    c.height = this.canvas.height;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#f3efe7";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(this.canvas, 0, 0);
    this.schedule();
    return c.toDataURL("image/png");
  }
  destroy() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    this.canvas.removeEventListener("pointerdown", this.down);
    this.canvas.removeEventListener("pointermove", this.move);
    this.canvas.removeEventListener("pointerup", this.up);
    this.canvas.removeEventListener("pointercancel", this.up);
    this.canvas.removeEventListener("wheel", this.wheel);
    window.removeEventListener("keydown", this.key);
    window.removeEventListener("keyup", this.key);
    window.removeEventListener("blur", this.blur);
    this.ao?.dispose();
    this.box?.dispose();
    this.render?.dispose();
  }
}
