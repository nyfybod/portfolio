import * as T from 'three';
import { u, add, shader, TAU, PI, rand, sin, cos, mix, s } from './core.js';

// Shared topology lets each cherry contract into its own grooved seed.
function shell(W, H) {
  const positions = [],
    roast = [],
    uv = [],
    indices = [],
    marks = [];
  for (let j = 0; j <= H; j++)
    for (let i = 0; i <= W; i++) {
      const a = (i / W - 0.5) * TAU,
        b = (j / H - 0.5) * PI;
      const r = Math.max(0.001, cos(b)),
        x = sin(a) * r,
        y = sin(b),
        z = cos(a) * r;
      const bump = 1 + 0.016 * sin(x * 8 + y * 3) * cos(z * 7) + 0.025 * y;
      positions.push(
        x * 0.925 * bump,
        y * 1.07 - 0.14 * Math.pow(Math.max(0, y), 50) + 0.068 * Math.pow(Math.max(0, -y), 35),
        z * 0.918 * bump,
      );
      const groove = 0.106 * sin(y * 4 + 0.4) + 0.022 * sin(26 * y) + 0.011 * sin(70 * y);
      const off = Math.abs(x);
      const lip = 1 - Math.exp(-off * 10);
      const flat =
        z > 0 ? z * (0.286 + 0.324 * lip - 0.21 * Math.exp(-off * 40)) + 0.03 * Math.abs(x) * r : z * 0.86;
      roast.push(
        x * 0.884 + groove * Math.max(0, z),
        y * 1.29 + 0.023 * sin(3 * x) * cos(y),
        flat + 0.015 * sin(9 * y + 4 * x) * cos(13 * x) + 0.011 * sin(25 * y) * sin(x * 42),
      );
      marks.push(z > 0 ? 1 - lip : 0);
      uv.push(i / W, j / H);
      const k = j * (W + 1) + i;
      if (i < W && j < H) indices.push(k, k + 1, k + W + 1, k + W + 1, k + 1, k + W + 2);
    }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('position', new T.Float32BufferAttribute(roast, 3));
  g.computeVertexNormals();
  g.setAttribute('B', g.attributes.position);
  g.setAttribute('BN', g.attributes.normal.clone());
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('groove', new T.Float32BufferAttribute(marks, 1));
  g.computeVertexNormals();
  return g;
}
const fruitVertex = `
 attribute vec3 B,BN;
 attribute float groove;
 varying vec3 N,P;
 varying vec2 V;
 varying float fissure;
 uniform float roast;
 void main(){
  P=mix(position,B,roast);V=uv;fissure=groove;
  N=normalMatrix*mix(normal,BN,roast);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
 }`;
const fruitShader = `
 uniform sampler2D roastmap;
 uniform float roast,variant,burn,studio,heat;
 varying float fissure;
 void main(){
  vec3 n=normalize(N);
  vec2 tex=vec2(.5)+(V-.5)*vec2(1.72,.87)+.09*variant;
  tex=abs(mod(tex+1.,2.)-1.);
  vec3 pore=texture2D(roastmap,tex).rgb;
  float grain=dot(pore,vec3(.5,.4,.1));
  float flecks=hash(floor(P.xy*87.));
  if(burn>0. && burn*.98>P.y*.34+.32+grain*.50+flecks*.22)discard;
  float rim=pow(1.-sat(n.z),2.75);
  vec3 hard=normalize(vec3(.77,.59,-.76));
  vec3 n1=normalize(n+vec3(dFdx(grain),dFdy(grain),0.)*(.4+roast*1.65));
  float l=dot(n1,key);
  float spot=spec(n1,key,56.);
  float back=spec(n1,hard,28.);
  vec3 c=vec3(0.);
  if(roast<1.){
   float glow=pow(sat(.254+.737*l),1.19);
   float mottling=noise(V*vec2(13.,6.)+variant*17.)*.11;
   vec3 ruby=mix(vec3(.081,.007,.023),vec3(.691,.051,.04),glow);
   ruby.g+=variant*.097*glow;
   ruby.r+=mottling-.095+grain*.21;
   ruby+=vec3(.056,.009,.007)*sat((.3-n.y)*1.5);
   ruby+=vec3(.32,.072,.02)*rim;
   float stem=1.-smoothstep(.074,.131,length(P.xz)*(.96+.15*grain));
   ruby*=.79+.15*smoothstep(.035,.22,length(P.xz));
   ruby=mix(ruby, vec3(.24,.094,.048)*(.65+.9*grain),stem);
   ruby+=vec3(1.,.823,.615)*(spot*.25+spec(n1,key,196.)*.55+back*.67+.12*rim);
   ruby+=vec3(.16,.14,.10)*spec(n,normalize(vec3(-.84,.22,-.25)),12.);
   ruby+=vec3(.155,.056,.017)*spec(n,normalize(vec3(.994,.11,-.29)),9.);
   c=ruby;
  }
  if(roast>0.){
   float bright=mix(.72,1.08,variant);
   vec3 bean=pore*vec3(1.08,.88,.8)*bright*(.43+.75*sat(l));
   bean+=vec3(.03,.012,.007);
   bean*=1.-fissure*.76;
   bean+=vec3(.87,.52,.17)*smoothstep(.72,.93,fissure)*smoothstep(.2,.48,grain)*(.4+.56*variant);
   float sparkle=spec(n1,key,23.)*.36+spec(n1,key,93.)*.45;
   bean+=vec3(1.,.89,.78)*sparkle*(1.-fissure)*(.32+grain);
   bean+=vec3(1.,.618,.293)*(.68*back+.83*rim*max(n.y+.55*n.x,0.))*(1.-fissure);
   bean+=vec3(.235,.141,.088)*rim;
   bean*=mix(.96,1.24,studio);
   // Sweeping incandescent line in the seed crease as the sugars caramelise.
   float ember=smoothstep(.35,.76,fissure)*(.56+.44*noise(27.*P.xy+time*.86));
   bean+=vec3(.34,.235,.085)*heat;
   bean+=vec3(1.,.326,.024)*heat*(ember*1.9+rim*.78);
   c=mix(c,bean,roast);
  }
  gl_FragColor=vec4(c,1.);
 }`;
function leafGeo() {
  const g = new T.PlaneGeometry(1, 1, 24, 44),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = g.attributes.uv.getY(i),
      f = g.attributes.uv.getX(i) * 2 - 1;
    const w = Math.pow(sin(PI * t), 0.83);
    p.setXYZ(
      i,
      f * w * 0.46 * (1 + 0.029 * cos(t * 43)),
      t * 2.02,
      0.18 * Math.abs(f) * w + 0.24 * sin(t * 4.5) + 0.028 * f * f * sin(t * 42),
    );
  }
  g.computeVertexNormals();
  return g;
}
const green = `
 void main(){
  float x=abs(V.x*2.-1.);
  float v=abs(fract(V.y*8.-.98*x+.16*x*x)-.5);
  float vein=smoothstep(.44,.5,v)*(.74-.56*x);
  vec3 n=normalize(N);
  float l=.52+.47*dot(n,key);
  vec3 c=mix(vec3(.026,.05,.025),vec3(.214,.297,.09),l);
  c+=vec3(.234,.185,.054)*(vein*.45+exp(-x*88.));
  c+=vec3(.199,.164,.088)*spec(n,key,13.)+.025*noise(V*82.);
  gl_FragColor=vec4(c,1.);
 }`;
// x,y,depth,radius,roll,pitch,yaw. Coefficients in a local portrait per chapter.
const cherries = [
  [-0.58, 0.04, 1.12, 1.035, -0.44, -0.38, -0.16],
  [0.96, 0.74, 0.36, 0.91, 0.61, 0.58, 0.11],
  [-1.56, 1.38, 0.05, 0.79, 0.51, 0.15, -0.3],
  [0.35, -1.34, 0.04, 0.96, -0.48, 0.33, -0.18],
  [-1.15, -1.19, -0.64, 0.72, 0.24, -0.34, 0.44],
  [1.71, -0.75, -0.4, 0.74, 0.94, -0.67, -0.23],
  [-0.12, 1.53, -0.42, 0.84, 0.16, -0.48, 0.15],
  [-2.57, -1.51, 0.83, 0.39, 0.61, 0.12, 0.24],
  [2.26, 2.1, -0.63, 0.43, -0.7, 0.45, 0.5],
  [1.79, -2.43, 0.87, 0.49, -0.3, 0.44, 0.53],
  [-0.91, -2.83, -0.44, 0.32, 0.5, 0.56, 0.14],
  [-2.98, 0.24, -0.1, 0.35, -0.65, 0.18, -0.4],
];
const roasted = [
  [-0.12, 0.08, 1.32, 1.85, -0.68, 0.22, -0.21],
  [2.27, 2.27, 0.05, 0.66, 0.82, -0.26, 0.52],
  [-1.95, 2.52, -0.72, 0.49, 0.59, 1.31, -0.42],
  [0.97, -2.53, -0.15, 0.66, -1.35, 0.76, -1.19],
  [-2.38, -1.94, 0.04, 0.47, -0.68, 0.37, 0.38],
  [2.27, -1.05, -0.51, 0.48, 0.88, -0.53, 0.61],
  [0.21, 3.8, -0.81, 0.32, -0.12, 0.44, 0.15],
  [-2.78, 0.74, -0.3, 0.31, 1.97, -0.74, 0.78],
  [3.55, 3.15, -0.14, 0.38, 2.18, 0.44, 0.49],
  [3.52, -3.02, 1.14, 0.68, 0.58, 0.23, 1.87],
  [-1.54, -3.52, -0.06, 0.595, -0.97, 0.41, 2.24],
  [-3.15, -3.21, -0.5, 0.18, 0.51, -1.51, -0.37],
];
const foliage = [
  [-0.06, 0.76, -0.88, 1.56, -0.56, 0.14, 0.15],
  [-0.78, 0.7, -0.85, 1.45, 0.76, 0.44, 0.25],
  [0.7, -0.41, -0.89, 1.3, -1.73, 0.27, 0.11],
  [-0.53, -0.5, -0.74, 1.5, 2.46, 0.36, -0.37],
  [1.87, 1.04, -0.2, 0.72, -0.83, 0.38, -0.55],
  [-1.85, -2.43, 0.07, 0.63, 2.0, 0.38, -0.31],
  [1.47, -2.11, -0.21, 0.62, 3.3, 0.23, 0.15],
  [-2.57, 2.4, 0.13, 0.55, -1.2, 0.18, 0.49],
];
export function makeFruit(scene, tex, time) {
  const detail = shell(106, 62),
    medium = shell(62, 34),
    small = shell(38, 24);
  const leaf = leafGeo(),
    leafMat = shader({ time }, green);
  const group = add(scene),
    opening = add(scene);
  function item(parent, i) {
    const values = {
      ...tex,
      time,
      variant: u((i * 0.371 + 0.21) % 1),
      roast: u(1),
      burn: u(0),
      studio: u(1),
      heat: u(0),
    };
    const mat = shader(values, fruitShader, fruitVertex, { side: T.FrontSide });
    const obj = add(parent, i < 2 ? detail : i < 7 ? medium : small, mat);
    return { obj, values, phase: rand() * TAU };
  }
  const fruits = cherries.map((coords, i) => {
    const unit = item(group, i);
    const twig = add(
      unit.obj,
      new T.CylinderGeometry(0.026, 0.054, 0.32, 9),
      new T.MeshBasicMaterial({ color: 0x62471f }),
    );
    twig.position.set(-0.04, 1.063, 0.01);
    twig.rotation.z = 0.24;
    return { ...unit, twig };
  });
  const leaves = foliage.map(() => add(group, leaf, leafMat));
  const hero = Array.from({ length: 6 }, (_, i) => item(opening, i + 4));
  const heroWide = [
    [0.012, 0.43, 0.61, 0.78, -0.44, 0.67],
    [0.273, 0.536, 0.35, -0.73, 0.28, -0.45],
    [0.361, 0.775, 0.245, 0.92, 0.3, 1.13],
    [0.736, 0.485, 0.261, 1.07, 0.26, -0.28],
    [0.68, 0.718, 0.432, 0.67, -0.38, 0.17],
    [0.987, 0.18, 0.54, -0.94, 0.67, -1.53],
  ];
  const heroNarrow = [
    [0.01, 0.34, 0.37, 0.58, 0.1, 1.1],
    [0.14, 0.59, 0.19, -0.82, 0.21, 0.24],
    [0.24, 0.77, 0.13, 0.82, 0.16, 1.24],
    [0.858, 0.32, 0.15, 1.09, 0.22, 0.33],
    [0.899, 0.545, 0.23, 0.65, -0.29, 0.21],
    [1.01, 0.821, 0.35, -0.21, 0.42, 1.24],
  ];
  function deflect(obj, v, amount) {
    if (!v.pointer || amount <= 0) return;
    const dx =
      obj.position.x +
      obj.parent.position.x / obj.parent.scale.x -
      (v.mouseX * v.w * 0.5) / obj.parent.scale.x;
    const dy =
      obj.position.y + obj.parent.position.y / obj.parent.scale.y - (v.mouseY * 5) / obj.parent.scale.y;
    const d = Math.hypot(dx, dy),
      push = (amount * (1 - s(0.05, 1.65, d))) / Math.max(0.18, d);
    obj.position.x += dx * push;
    obj.position.y += dy * push;
  }
  return function update(t, tm, v) {
    const { w, mobile, fx, fy, fit, mouseX, mouseY } = v;
    opening.visible = t < 0.71;
    if (opening.visible)
      hero.forEach(({ obj, phase, values }, i) => {
        const [x, y, size, angle, pitch, yaw] = (mobile ? heroNarrow : heroWide)[i];
        const k = s(0, 0.71, t);
        obj.position.set(
          (x - 0.5) * w * (1 + k * 0.5) + 0.066 * cos(tm + phase) + 0.17 * mouseX,
          (0.5 - y) * 10 + 0.09 * sin(tm * 1.13 + phase) + k * (i % 2 ? 3 : -3) + 0.095 * mouseY,
          i % 2 ? 1.12 : -0.9,
        );
        obj.scale.setScalar(size * (1 - k) * (mobile ? Math.min(1.2, w / 4.55) : Math.min(1, w / 14)));
        obj.rotation.set(
          pitch + sin(tm * 0.74 + phase) * 0.13,
          yaw + cos(tm * 0.67 + phase) * 0.21 + t * 3,
          angle + 0.15 * sin(tm * 0.8 + phase) + t * 2.2,
          'ZXY',
        );
        obj.layers.set(i === 0 || i === 5 ? 1 : 0);
        deflect(obj, v, (1 - k) * 0.63);
        values.studio.value = 1;
      });
    group.visible = t > 0.21 && t < 3.03;
    if (!group.visible) return;

    const open = s(0.24, 0.99, t);
    group.position.set(fx, fy, 0);
    group.scale.setScalar(fit);
    group.rotation.set(
      mouseY * 0.06 + sin(tm * 0.49) * 0.026,
      mouseX * 0.105 + sin(tm * 0.53) * 0.047,
      0.017 * cos(tm * 0.55),
      'YXZ',
    );
    fruits.forEach(({ obj, values, twig, phase }, i) => {
      const a = cherries[i],
        b = roasted[i],
        birth = s(0.305 + 0.012 * i, 0.82 + 0.012 * i, t);
      const roast = s(1.12 + 0.011 * i, 1.79 + 0.01 * i, t);
      const burn = s(2.11 + 0.007 * i, 2.94 - 0.008 * i, t);
      const curve = sin(PI * roast);
      const spin = (1 - open) * 3.58 + curve * 0.39;
      const radius = mix(a[3], b[3], roast) * birth * (1 - burn * 0.92);
      obj.visible = radius > 0.004 && burn < 0.985;
      if (!obj.visible) return;
      const px = mix(a[0], b[0], roast) * (1 + curve * 0.32);
      const py = mix(a[1], b[1], roast) * (1 + curve * 0.25);
      obj.position.set(
        (cos(spin) * px - sin(spin) * py) * (0.42 + 0.58 * open) * (1 - burn * 0.8),
        (cos(spin) * py + sin(spin) * px) * (0.58 + 0.42 * open) + 0.075 * sin(tm + phase) + burn * 0.91,
        mix(a[2], b[2], roast) + 0.23 * sin(phase) * curve,
      );
      obj.rotation.set(
        mix(a[5], b[5], roast) + 0.065 * cos(tm + phase) + burn * 1.5,
        mix(a[6], b[6], roast) + 0.088 * sin(phase + tm * 0.63) + TAU * roast + spin,
        mix(a[4], b[4], roast) + 0.071 * cos(tm * 0.64 + phase) + spin + burn * 1.67,
        'ZXY',
      );
      obj.layers.set((i === 9 || i === 10 || i === 8) && t >= 1.6 && t < 2.91 ? 1 : 0);
      values.heat.value = s(1.34, 1.7, t) * (1 - s(1.73, 2.1, t));
      deflect(obj, v, (i === 0 ? 0.14 : 0.74) * s(1.3, 1.92, t) * (1 - s(2.07, 2.29, t)));
      obj.scale.setScalar(radius);
      values.roast.value = roast;
      values.burn.value = burn;
      values.studio.value = 0;
      twig.visible = roast < 0.62;
      twig.scale.setScalar(1 - s(0, 0.62, roast));
    });
    leaves.forEach((obj, i) => {
      const [x, y, z, sz, roll, tilt, twist] = foliage[i];
      const m = s(0.41, 0.89, t) * (1 - s(1.13, 1.72, t));
      obj.visible = m > 0;
      obj.scale.setScalar(sz * m);
      obj.position.set(x * m, y * m, z - 1.16);
      obj.rotation.set(
        tilt + 0.17 * cos(tm * 0.58 + i),
        twist + sin(tm + i) * 0.15,
        roll + (1 - m) * 1.12 + 0.053 * sin(tm * 0.82 + i),
        'ZXY',
      );
    });
  };
}
