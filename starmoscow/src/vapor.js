import * as T from 'three';
import { u, add, shader, TAU, rand, sin, cos, mix, s } from './core.js';

// A shifting noise volume advects the density of the fine steam filaments.
// The front of the box bounds the rays. The liquid stream occludes the back layers.
const volume = `
 uniform highp sampler3D field;
 uniform sampler2D steam;
 uniform float alpha,fall,viewX,warmth,flight;
 void main(){
  float y=P.y+.5;
  float x=P.x;

  float flow=time*.092;
  float sum=0.;
  float off=hash(gl_FragCoord.xy);
  vec2 v=vec2(x,y);
  vec3 a=texture(field,vec3(x*.18,y*.31-flow*.23,time*.012)).rgb-.5;
  if(fall>0.)a=mix(a,texture(field,vec3(x*.18,y*.31+flow*.47,time*.012)).rgb-.5,fall);
  float shape=.17+.83*smoothstep(-.15,.46,y);
  for(int j=0;j<10;j++){
   float z=(float(j)+off)*.10-.5;
   vec2 f=v+vec2(z*viewX*.19+.032*sin(9.*y+3.*z-time*1.1),-.12*z*z);
   vec3 drift=texture(field,vec3(f.x*.21,(y-flow)*.28,.17*z+time*.009)+a*.037).rgb-.5;
   if(fall>0.)drift=mix(drift,texture(field,vec3(f.x*.21,(y+2.*flow)*.28,.17*z+time*.009)+a*.037).rgb-.5,fall);
   f=.5+(f-vec2(0.,.5))*(1.+flight*z*.42)-vec2(.5,0.);
   f.y+=flight*z*.16;
   f+=drift.xy*.084*shape+a.xy*.11*shape;
   vec2 st=vec2(f.x+.50+.11*z*sin(y*13.+time),f.y-.02*sin(time*.8+y*7.));
   float silk=texture2D(steam,st).r;
   if(fall>0.){vec2 steamPath=st+vec2(.036*cos(7.*y+time),.184*fract(time*.37+y*.82)-.09);silk=mix(silk, texture2D(steam,steamPath).r,fall*.36*sin(3.14159*fract(time*.37+y*.82)));}
   float radial=(f.x-.19*sin(14.*y-.5*time)*y)/shape;
   float cloud=exp(-19.*radial*radial-13.*z*z)*(.14+drift.z*.26)*(.5+sin(11.*f.x+7.*y+time)*.18);
   float density=(silk*(1.+drift.x*.9)*exp(-17.*z*z)+cloud)*smoothstep(0.,.1,y);
   sum+=density*.26;
  }
  float opacity=1.-exp(-sum*(1.32+flight*1.6));
  opacity*=smoothstep(0.,.078,y)*(1.-smoothstep(.77,1.,y))*(1.-smoothstep(.37,.5,abs(x)));
  vec3 color=mix(vec3(1.,.62,.31),vec3(1.,.815,.638),warmth);
  color=mix(color,vec3(1.,.961,.896),sat(sum));
  gl_FragColor=vec4(color,opacity*alpha);
 }`;
export function makeSteam(scene, tex, time) {
  const n = 32,
    data = new Uint8Array(n ** 3 * 4);
  for (let i = 0; i < data.length; i++) data[i] = rand() * 255;
  const field = new T.Data3DTexture(data, n, n, n);
  field.format = T.RGBAFormat;
  field.minFilter = field.magFilter = T.LinearFilter;
  field.wrapR = field.wrapT = field.wrapS = T.RepeatWrapping;
  field.needsUpdate = true;
  const uniforms = {
    time,
    field: u(field),
    steam: tex.steam,
    alpha: u(1),
    fall: u(0),
    warmth: u(0),
    flight: u(0),
    viewX: u(0),
  };
  const mat = shader(uniforms, volume, undefined, {
    transparent: true,
    side: T.FrontSide,
    depthWrite: false,
  });
  const plume = add(scene, new T.BoxGeometry(1, 1, 1), mat);
  plume.renderOrder = 3;
  return (t, tm, v, spout) => {
    plume.visible = t > 2.22 && t < 4.99;
    if (!plume.visible) return;
    const gather = s(3.5, 3.99, t),
      small = s(4.18, 5.1, t);
    const height = mix(10.9 * v.steamSize, 5.65, gather) * (1 - 0.36 * small);
    const w = mix(7 * v.steamSize, 3.8, gather) * (1 - 0.36 * small);
    const y = mix(v.fy - 5.22 * v.steamSize, spout.y - 0.18, gather);
    plume.position.set(mix(v.fx, spout.x, gather), y + height * 0.5, 0.34);
    plume.scale.set(w, height, 1.3);
    uniforms.flight.value = v.flight;
    uniforms.fall.value = gather;
    uniforms.warmth.value = s(2.42, 3.04, t);
    uniforms.viewX.value = v.mouseX + sin(tm * 0.46) * 0.26;
    uniforms.alpha.value = s(2.24, 2.95, t) * (1 - s(4.45, 4.99, t)) * mix(1, 0.87, gather);
  };
}
const sparksV = `
 attribute float size;
 attribute vec3 dye;
 varying vec3 color;
 uniform float dpr;
 void main(){
 color=dye;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_PointSize=dpr*size;
 }`;
const sparksF = `
 varying vec3 color;
 void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(color+(1.-smoothstep(.0,.17,r))*.38,(1.-smoothstep(.015,.50,r))*.93);
 }`;
export function makeDust(scene) {
  const count = 630;
  const array = Array.from({ length: count }, () => [
    rand(),
    rand() * TAU,
    rand(),
    rand(),
    rand(),
    rand() * TAU,
  ]);
  const g = new T.BufferGeometry();
  for (const [name, n] of [
    ['position', 3],
    ['size', 1],
    ['dye', 3],
  ])
    g.setAttribute(name, new T.BufferAttribute(new Float32Array(count * n), n));
  const uniforms = { dpr: u(1) };
  const mat = new T.ShaderMaterial({
    vertexShader: sparksV,
    fragmentShader: sparksF,
    uniforms,
    transparent: true,
    depthWrite: false,
  });
  const mist = new T.Points(g, mat);
  mist.frustumCulled = false;
  scene.add(mist);
  return (t, tm, v, cup) => {
    const burst = s(0.24, 0.54, t) * (1 - s(0.56, 0.94, t)),
      chaff = s(1.36, 1.81, t) * (1 - s(3.05, 3.76, t));
    mist.visible = burst + chaff > 0.001;
    if (!mist.visible) return;
    const fire = s(1.37, 1.74, t) * (1 - s(1.83, 2.22, t));
    const wind = s(2.15, 3.38, t),
      b = s(0.24, 0.95, t);
    uniforms.dpr.value = v.pixel;
    const { position, size, dye } = g.attributes;
    array.forEach(([h, a, r, l, sz, phase], i) => {
      let x, y, z;
      if (burst > 0) {
        const an = a + b * 3.1,
          rad = mix(1 - 0.39 * (1 - h), 3.12 * r, b);
        x = mix(cup.position.x, v.fx, b) + rad * cos(an) * v.fit;
        y = mix(cup.position.y, v.fy, b) + (h - 0.5) * (3.1 + b * 4) * v.fit + sin(phase + b * 5) * 0.49;
        z = rad * sin(an);
        size.setX(i, (3.2 + sz * 9) * burst * sz);
        dye.setXYZ(i, 1, 0.28 + 0.59 * l * l, 0.085 + 0.57 * l * l);
      } else {
        const u = (h + tm * (0.021 + 0.025 * l) + wind * 0.38 + s(1.41, 2.13, t) * l * 0.43) % 1;
        const an = a + 0.16 * tm + wind * 5;
        const rad = mix(1.12 + r * 2.85, (0.6 + u * 1.6) * r, wind);
        x = v.fx + (cos(an) * rad + wind * 0.85 * sin(u * 11 + tm * 0.52)) * v.fit;
        y = v.fy + (u - 0.5) * 8.55 * v.steamSize;
        z = rad * sin(an);
        size.setX(
          i,
          (1.5 + sz * (6 + fire * 4)) * chaff * (1 - 0.5 * wind) * sz * s(0, 0.15, u) * (1 - s(0.84, 1, u)),
        );
        dye.setXYZ(
          i,
          mix(1, 0.99, wind),
          mix(0.51 * l + 0.29 + fire * 0.12, 0.78, wind),
          mix(0.15 + 0.26 * l, 0.58, wind),
        );
      }
      position.setXYZ(i, x, y, z);
    });
    for (const a of Object.values(g.attributes)) a.needsUpdate = true;
  };
}

// Out-of-focus particles drift through the narrow backlight around the subject.
export function makeMotes(scene, time) {
  const count = 136;
  const g = new T.BufferGeometry();
  const xyz = [],
    speeds = [];
  for (let i = 0; i < count; i++) {
    xyz.push(rand() * 2 - 1, rand(), rand() * 2 - 1);
    speeds.push(rand(), rand(), rand());
  }
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('params', new T.Float32BufferAttribute(speeds, 3));
  const uniforms = { time, spread: u(1), height: u(1), dpr: u(1), strength: u(0) };
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
    uniform float time,spread,height,dpr,strength;
    attribute vec3 params;
    varying float alpha,size;
    void main(){
      float f=fract(position.y+time*(.008+.017*params.x));
      float shape=1.-smoothstep(.42,1.,abs(position.x));
      float x=position.x*spread+.15*sin(8.*f+position.x*10.);
      float focus=abs(position.z);
      float y=(f-.5)*height;
      size=1.6+params.y*1.6+pow(focus,7.)*10.;
      alpha=strength*smoothstep(.03,.24,f)*(1.-smoothstep(.75,.96,f))*shape
          *(.3+.7*params.z)*(.71+.29*sin(time*params.y+6.*params.x))*3./size;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,position.z*2.-2.1,1.);
      gl_PointSize=dpr*size;
    }`,
    fragmentShader: `
    varying float alpha,size;
    void main(){
      float r=length(gl_PointCoord-.5);
      float dotAlpha=1.-smoothstep(.11,.50,r);
      gl_FragColor=vec4(1.,.711,.405,dotAlpha*alpha);
    }`,
  });
  const drift = new T.Points(g, mat);
  drift.frustumCulled = false;
  scene.add(drift);
  return (t, v) => {
    const hero = 1 - s(0.08, 0.75, t),
      cup = s(3.14, 4.76, t) * (1 - s(5.1, 5.91, t));
    const berry = s(0.48, 0.97, t) * (1 - s(1.13, 1.66, t));
    const amount = 0.83 * hero + 0.88 * berry + cup;
    drift.visible = amount > 0.001;
    if (!drift.visible) return;
    const { w, mobile, fx, fy } = v;
    drift.position.set(fx, mix(fy, -0.73, hero), 0);
    uniforms.strength.value = amount;
    uniforms.spread.value = w * (mobile ? 0.68 : mix(0.34, 0.55, hero));
    uniforms.height.value = mobile ? 6.9 : 10;
    uniforms.dpr.value = v.pixel;
  };
}
