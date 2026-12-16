import * as T from 'three';
export const PI = Math.PI,
  TAU = 2 * PI,
  sin = Math.sin,
  cos = Math.cos,
  clamp = (x) => Math.min(1, Math.max(0, x)),
  mix = (a, b, t) => a + (b - a) * t;
export const s = (a, b, t) => {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
let seed = 323;
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
export const u = (value) => ({ value });
export function add(parent, geo, mat) {
  const obj = geo ? new T.Mesh(geo, mat) : new T.Group();
  parent.add(obj);
  return obj;
}
export function lathe(parent, profile, mat, segments = 112) {
  const geo = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    segments,
  );
  geo.rotateY(PI);
  return add(parent, geo, mat);
}
export const common = `
varying vec3 N,P;
varying vec2 V;
uniform float time;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 key=normalize(vec3(-.72,.69,.78));
float sat(float f){return clamp(f,0.,1.);}
float spec(vec3 n,vec3 l,float power){return pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),power);}
`;
export const vert = `
 varying vec3 N,P;
 varying vec2 V;
 void main(){
 P=position;N=normalMatrix*normal;V=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
export function shader(uniforms, fragmentShader, vertexShader = vert, settings = {}) {
  return new T.ShaderMaterial({
    uniforms,
    fragmentShader: common + fragmentShader,
    vertexShader,
    side: T.DoubleSide,
    ...settings,
  });
}
export function textures() {
  const result = {};
  for (const img of document.querySelectorAll('#materials img')) {
    const map = new T.Texture(img);
    map.needsUpdate = true;
    map.anisotropy = 4;
    result[img.id] = u(map);
  }
  return result;
}
// Text and the eight rays are printed in cylindrical coordinates on the paper.
export function inkTexture(name = '') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext('2d');
  g.fillStyle = 'black';
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'white';
  if (name) {
    g.save();
    g.font = '600 262px Caveat, Inter, sans-serif';
    g.textAlign = 'center';
    g.translate(512, 241);
    g.rotate(-0.048);
    const metric = g.measureText(name);
    const scale = Math.min(1, 905 / metric.width);
    g.scale(scale, Math.min(1, 0.34 + scale));
    g.fillText(name, 0, 0);
    g.restore();
  }
  g.save();
  g.translate(512, name ? 530 : 391);
  if (name) g.scale(0.6, 0.6);
  for (let i = 0; i < 4; i++) {
    g.fillRect(-66, -296, 132, 592);
    g.rotate(PI / 4);
  }
  g.restore();
  g.font = '710 164px Inter, Arial, sans-serif';
  g.letterSpacing = '-8px';
  g.textAlign = 'center';
  g.fillText('StarMoscow', 508, 883, 970);
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 8;
  return map;
}
