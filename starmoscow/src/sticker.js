import * as T from 'three';
import { add, clamp, mix, PI, s, shader, sin, u } from './core.js';

// Shared artwork for the moving paper and the non-WebGL version.
export function labelStock(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const g = canvas.getContext('2d');
  const paper = g.createLinearGradient(0, 0, 45, 320);
  paper.addColorStop(0, '#fff5de');
  paper.addColorStop(1, '#ffdfb4');
  g.beginPath();
  g.roundRect(2, 2, 1020, 316, 61);
  g.fillStyle = paper;
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = '#ffedcd';
  g.stroke();
  g.beginPath();
  g.roundRect(22, 22, 980, 276, 43);
  g.lineWidth = 5;
  g.strokeStyle = '#bf7c42';
  g.stroke();
  const text = name || 'Для вас';
  g.font = '600 240px Caveat, Inter, sans-serif';
  const m = g.measureText(text);
  const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const sx = Math.min(1, 872 / Math.max(1, width));
  const sy = Math.min(1, 221 / Math.max(1, height), 0.48 + sx);
  g.translate(512, 158);
  g.scale(sx, sy);
  g.fillStyle = '#421f12';
  g.fillText(
    text,
    (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
    (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
  );
  return canvas;
}

// Angular width, centre height and paper height in cup coordinates.
const arc = 2.03,
  middle = 0.606,
  height = 0.565,
  tilt = 0.056;
export const labelShadow = `
uniform float pressure, contact;
float shadowOnCup(float theta,float h){
  float x=theta/${arc};
  vec2 p=vec2(1.9*x,h-${middle}-x*${tilt}+.021);
  vec2 q=abs(p)-vec2(.848,${height / 2 - 0.102});
  float edge=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-.102;
  float fold=smoothstep(.04,.44,pressure);
  float sweep=smoothstep(0.,1.,pressure);
  float released=max(max(-.18-.32*fold-x,x+.18-.68*sweep),0.);
  float blur=.018+released*.24+(1.-contact)*.15;
  return contact*(.18+.53*exp(-released*10.))*(1.-smoothstep(-blur,blur,edge));
}`;

const paperShader = `
uniform sampler2D artwork;
uniform float opacity, gleam;
void main(){
  vec4 stock=texture2D(artwork,V);
  if(stock.a<.02)discard;
  vec3 n=normalize(N);
  if(!gl_FrontFacing)n=-n;
  float grain=hash(gl_FragCoord.xy)-.5;
  float flecks=noise(V*vec2(275.,87.))-.5;
  float diffuse=.736+.346*dot(n,key)+.083*max(0.,n.x);
  float wave=exp(-pow(abs(V.x-.09*V.y-gleam)*9.,2.));
  vec3 color=gl_FrontFacing?stock.rgb:vec3(.86,.64,.425);
  color*=diffuse;
  color+=(.039*grain+.047*flecks)*vec3(1.,.86,.68);
  color+=vec3(1.,.91,.73)*(.095*spec(n,key,37.)+.135*wave);
  gl_FragColor=vec4(color,stock.a*opacity);
}`;

// The part already pressed down follows the cup's taper exactly. Past the
// moving contact line, integrate a curved strip along the surface tangent.
const bend = `
uniform float pressure, flight;
varying vec3 N,P;
varying vec2 V;
void main(){
  V=uv;
  float v=uv.y-.5;
  float h=${middle}+v*${height}+(uv.x-.5)*${tilt};
  float slope=(.998-.741)/(1.13+1.387);
  float radius=.75+(h+1.387)*slope;
  float p=clamp(pressure+.075*v*sin(3.141593*pressure),0.,1.);
  float left=.32*(1.-smoothstep(.04,.44,p));
  float right=.32+.68*smoothstep(0.,1.,p);
  float touch=clamp(uv.x,left,right);
  float a=${arc}*(touch-.5);
  float gap=(uv.x-touch)*${arc};
  float curl=gap<0.?.58:mix(.85,2.25,smoothstep(0.,.9,p))-.48*flight;
  float angle=a-curl*gap;
  vec2 start=vec2(sin(a),cos(a)), tip=vec2(sin(angle),cos(angle));
  vec2 xz=radius*(start+(start-tip)/curl);
  P=vec3(xz.x,h,xz.y);
  N=normalMatrix*vec3(tip.x,-slope,tip.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
}`;

export function makeSticker(root, renderer, camera, scene) {
  const travel = u(0),
    pressure = u(0),
    contact = u(0),
    artwork = u(null),
    opacity = u(0),
    gleam = u(-1);
  const mesh = add(
    root,
    new T.PlaneGeometry(1, 1, 48, 4),
    shader({ artwork, opacity, gleam, pressure, flight: travel }, paperShader, bend, {
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;
  let printed, last, lastMobile, pending, timer;
  // Compile out of view. Upload a changed signature after typing settles.
  function prepare(name) {
    clearTimeout(timer);
    timer = undefined;
    if (printed === name) return;
    const texture = new T.CanvasTexture(labelStock(name));
    texture.anisotropy = 2;
    renderer.initTexture(texture);
    artwork.value?.dispose();
    artwork.value = texture;
    if (printed === undefined) renderer.compile(mesh, camera, scene);
    printed = name;
  }
  function update(t, name, mobile) {
    mesh.visible = t > 5.055;
    if (!mesh.visible) {
      if (t >= 3.2 && name !== pending) {
        pending = name;
        clearTimeout(timer);
        timer = setTimeout(() => prepare(name), t >= 5 ? 80 : 150);
      }
      contact.value = 0;
      last = undefined;
      return;
    }
    pending = name;
    if (timer !== undefined || printed !== name) prepare(name);
    if (last === Math.min(t, 5.56) && mobile === lastMobile) return;
    lastMobile = mobile;
    last = Math.min(5.56, t);
    const flight = 1 - s(5.069, 5.29, t);
    pressure.value = clamp((t - 5.276) / 0.208);
    contact.value = s(5.2, 5.293, t);
    opacity.value = s(5.055, 5.13, t);
    gleam.value = mix(-0.35, 1.35, s(5.34, 5.56, t));
    travel.value = flight;
    const flutter = sin(PI * flight);
    mesh.position.set(
      -(mobile ? 1.86 : 2.55) * flight,
      (mobile ? 1.48 : 0.75) * flight + 0.1 * flutter,
      1.64 * flight,
    );
    mesh.rotation.set(-0.34 * flight, 0.65 * flight, 0.48 * flight - 0.245 * flutter, 'ZXY');
    mesh.scale.setScalar(1 + 0.12 * flutter);
  }
  return { update, pressure, contact };
}
