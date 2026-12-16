import { recipe } from './experience.js';
import { focusPass } from './focus.js';
import * as T from 'three';
import { u, textures, s, mix, TAU, PI, sin, cos } from './core.js';
import { makeCup } from './cup.js';
import { makeFruit } from './fruit.js';
import { makeSteam, makeDust, makeMotes } from './vapor.js';

export function world(canvas, gl) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-8, 8, 5, -5, 0.1, 65);
  camera.position.set(0, 0, 20);
  const time = u(0),
    tex = textures();
  const cup = makeCup(scene, tex, time, renderer, camera);
  const fruit = makeFruit(scene, tex, time);
  const vapor = makeSteam(scene, tex, time);
  const dust = makeDust(scene);
  const motes = makeMotes(scene, time);
  const renderLayers = focusPass(renderer, scene, camera);
  const spout = new T.Vector3(),
    v = { mouseX: 0, mouseY: 0 };
  const grip = document.querySelector('.grip'),
    hand = document.querySelector('.hand'),
    shade = document.querySelector('.contact');
  function resize(width, height, dpr) {
    const w = (v.w = (width * 10) / height);
    v.mobile = w < 9.5;
    v.pixel = (height * dpr) / 900;
    v.fit = v.mobile ? Math.min(0.643, w / 7.85) : Math.min(1.14, w / 13.85);
    v.steamSize = v.mobile ? Math.min(0.559, w / 8.16) : 0.99;
    v.heroSize = v.mobile ? Math.min(w * 0.283, 1.48) : Math.min(w * 0.193, 1.816);
    v.cupSize = v.mobile ? Math.min(w * 0.257, 1.36) : Math.min(2.07, w * 0.166);
    v.width = width;
    v.height = height;
    v.cx = (v.mobile ? 0 : 0.208) * w;
    v.fx = v.cx;
    v.fy = v.mobile ? 1.32 : 0;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(width * dpr), Math.round(height * dpr), false);
  }
  function poseCup(t, tm, intro) {
    const { w, mobile, heroSize, cupSize, cx, mouseX, mouseY } = v;
    if (t < 5) {
      grip.style.opacity = 0;
      hand.style.opacity = 0;
      shade.style.opacity = 0;
    }
    const root = cup.root;
    root.visible = t < 0.786 || t > 3.18;
    if (!root.visible) return;
    let x = 0,
      y = 0,
      rx = 0,
      ry = 0,
      rz = 0,
      size = 0,
      lift = 0,
      split = 0;
    const tall = t < 3 ? 1 : [1, 1.065, 0.872][recipe.coffee];
    if (t < 1) {
      const f = s(0.02, 0.81, t),
        move = s(0.12, 0.79, t);
      // Initial drop, followed by a separate reversible tumble along the scroll axis.
      const drop = s(-0.13, 0.934, intro);
      const settle = sin(PI * s(0.49, 1, intro));
      x = v.cx * move - 0.26 * sin(f * PI) + 0.092 * mouseX;
      y =
        mix(mobile ? 0.28 : -0.63, v.fy, move) +
        8.7 * (1 - drop) -
        settle * 0.39 +
        0.063 * sin(tm * 1.38) -
        0.65 * sin(f * PI);
      rx = 0.215 + 0.031 * mouseY + 0.03 * cos(tm * 1.15) - 0.49 * sin(f * PI) - 0.62 * (1 - drop);
      rz = 0.251 + 0.037 * sin(tm * 0.91) - 0.74 * sin(PI * f) - 0.53 * (1 - drop);
      ry = -0.03 + 0.067 * sin(tm * 0.72) + mouseX * 0.21 + TAU * (f + drop - 1);
      size = heroSize * (1 - 0.63 * s(0.24, 0.81, t)) * (1 - 0.14 * (1 - drop));
      split = s(0.315, 0.75, t);
    } else {
      const enter = s(3.21, 3.98, t),
        rise = s(4.09, 4.94, t),
        swirl = s(5.493, 5.897, t),
        land = s(5.684, 5.875, t);
      // Pause front-on for the label, then turn the signed cup into the hands.
      const closeUp = s(5.014, 5.238, t) * (1 - s(5.464, 5.724, t));
      const still = s(4.53, 5.01, t) * (1 - s(5.01, 5.213, t));
      const press = s(5.256, 5.301, t) * (1 - s(5.301, 5.396, t));
      size =
        cupSize * mix(0.858, 1, rise) * (1 + (mobile ? 0.24 : 0.138) * closeUp - 0.17 * s(5.48, 5.741, t));
      x =
        cx * (1 - 0.79 * closeUp) -
        0.28 * sin(PI * s(5.18, 5.46, t)) +
        sin(swirl * PI) * (mobile ? 0.33 : 0.79) +
        mouseX * 0.035 * still +
        0.056 * press;
      const y0 = mobile ? 0.91 : -1.06,
        y1 = mobile ? 1.33 : -0.03;
      const target = mobile ? 1.045 : 0.38;
      const sink = 0.108 * sin(PI * s(5.835, 5.974, t));
      y = mix(-9, mix(y0, y1, rise), enter) + 0.045 * sin(tm * 1.03) * still;
      y = mix(y, mobile ? 0.51 : -0.115, closeUp);
      y = mix(y, target, land) + sin(PI * s(5.504, 5.875, t)) * (mobile ? 0.83 : 1.04) - sink - 0.045 * press;
      rx = mix(0.4, 0.27, rise) - swirl * 0.11 + 0.033 * mouseY * still + 0.11 * sin(PI * swirl);
      rz = -0.17 * rise * (1 - swirl) + 0.44 * sin(swirl * PI) - 0.02 * swirl + 0.026 * still * sin(tm);
      rx -= 0.116 * closeUp;
      rz += closeUp * (0.205 - 0.07 * s(5.244, 5.49, t)) - 0.035 * press;
      ry =
        closeUp * (0.095 + 0.564 * s(5.154, 5.305, t) - 0.78 * s(5.319, 5.485, t)) +
        TAU * swirl -
        0.11 * sin(rise * PI) +
        0.128 * mouseX * still;
      lift = 6.9 * (1 - s(4.39, 4.976, t));
      const edit = recipe.open * s(4.5, 4.96, t) * (1 - s(5, 5.18, t));
      const inspect = s(4.45, 4.98, t) * (1 - s(5, 5.194, t));
      ry += Math.atan2(sin(recipe.spin), cos(recipe.spin)) * inspect;
      rx = mix(rx, 0.61, edit);
      rz = mix(rz, 0, edit);
      y = mix(y, mobile ? 2.36 : 0.045, edit);
      lift += edit * 7;
      if (mobile) size *= 1 - 0.385 * edit;
      // The support plane runs through the palm's centre, 36% across the photograph.
      const reach = 1 - s(5.54, 5.825, t);
      const hold = s(5.78, 5.98, t);
      const liftTogether = size * (0.116 + 0.028 * sin(1.43 * tm) + 0.006 * sin(2.91 * tm)) * hold;
      y += liftTogether;
      const palmY = target - 1.457 * size * tall - sink + liftTogether;
      const armWidth = size * (mobile ? 5.79 : 5.95);
      const armLeft = cx - armWidth * 0.36 + reach * armWidth * 0.82;
      const armTop = palmY + armWidth * 0.186 - reach * 1.4;
      hand.style.width = (armWidth * 10 * v.height) / 100 + 'px';
      hand.style.setProperty(
        '--extra',
        Math.max(0, w / 2 - armLeft - armWidth + size * 0.28) * v.height * 0.1 + 'px',
      );
      hand.style.transform =
        'translate3d(' +
        (0.5 + armLeft / w) * v.width +
        'px,' +
        (0.5 - armTop * 0.1) * v.height +
        'px,0) rotate(8deg)';
      hand.style.opacity = String(1 - reach);
      // The near hand closes after the base touches the supporting palm.
      const close = s(5.757, 5.967, t);
      const px = v.height * 0.1;
      const width = 3.72 * size;
      const left = cx - 0.974 * size + (1 - close) * (w * 0.5 - cx + size);
      const top = target + (0.192 + (1 - tall) * 0.83) * size - sink + liftTogether - 0.46 * (1 - close);
      grip.style.width = width * px + 'px';
      grip.style.setProperty('--extra', Math.max(0, w / 2 - left - width + size * 0.35) * px + 'px');
      grip.style.transform =
        'translate3d(' +
        (w / 2 + left) * px +
        'px,' +
        (5 - top) * px +
        'px,0) rotate(' +
        (-15 + close * 9) +
        'deg)';
      grip.style.opacity = String(s(5.757, 5.842, t));
      shade.style.opacity = String(s(5.75, 5.885, t) * 0.92);
      shade.style.width = size * 0.211 * v.height + 'px';
      shade.style.left = (0.5 + cx / w) * 100 + '%';
      shade.style.top = (0.5 - palmY / 10) * 100 + '%';
    }
    root.scale.set(size, size * tall, size);
    root.rotation.set(rx, ry, rz, 'ZXY');
    root.position.set(x, y, 0);
    const pour = s(3.58, 3.87, t) * (1 - s(4.09, 4.38, t));
    const blend = s(3.64, 4.28, t);
    cup.update(t, tm, split, lift, pour, blend, mobile);
    spout
      .set(0, (0.92 + blend * 0.17) * tall, 0)
      .applyEuler(root.rotation)
      .multiplyScalar(size)
      .add(root.position);
  }
  function render(t, tm, intro, mx, my, pointer = false) {
    v.pointer = pointer;
    time.value = tm;
    v.mouseX = mx;
    v.mouseY = my;
    v.fx = v.cx * (t < 1 ? s(0.07, 0.87, t) : 1);
    v.fy = (v.mobile ? 1.495 : 0.04) * (t < 1 ? s(0.36, 0.9, t) : 1);
    poseCup(t, tm, intro);
    // A close study of the groove, a pass through the vapour, then a rack back from the foam.
    const beat = (a, b, c) => s(a, b, t) * (1 - s(b, c, t));
    const macro = beat(2.13, 2.435, 2.91);
    const flight = (v.flight = beat(3.13, 3.456, 3.885));
    const foam = beat(4.055, 4.32, 4.86);
    const zoom = (camera.zoom = 1 + 3.45 * macro + 1.65 * flight + 1.1 * foam);
    const center = s(0.0, 0.78, macro + flight + foam);
    const cx = mix(v.fx, 0, center),
      cy = mix(v.fy, 0, center);
    camera.position.x = v.fx - cx / zoom - 0.09 * macro * v.fit + 0.17 * flight;
    camera.position.y = v.fy - cy / zoom + 0.19 * macro * v.fit + 0.27 * flight + foam * (spout.y - v.fy);
    camera.updateProjectionMatrix();
    fruit(t, tm, v);
    vapor(t, tm, v, spout);
    dust(t, tm, v, cup.root);
    motes(t, v);
    renderLayers(t, v);
  }
  return { resize, render };
}
