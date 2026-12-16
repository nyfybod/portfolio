import * as T from "three";
import { world, V, r, rand, halo, timers, mix, hits, opt } from "./kit";
import { river } from "./garden";
export function water() {
  const u = {
    t: { value: 0 },
    click: { value: new V(0, 0, -10) },
    rain: { value: 0 },
    detail: { value: 1 },
  };
  const geo = new T.PlaneGeometry(2, 12, 24, 160),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let z = 1.5 - p.getY(i),
      drop = Math.max(z - 4.44, 0);
    p.setXYZ(
      i,
      river(Math.min(4.44, z)) + p.getX(i) * (drop ? 0.73 + drop * 0.05 : 0.86),
      -0.026 - drop,
      Math.min(z, 4.44) + Math.sqrt(drop) * 0.29,
    );
  }
  const m = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: u,
      transparent: true,
      vertexShader: `
 uniform float t;varying vec3 v;varying vec2 st;
 void main(){v=position;st=uv;vec3 p=v;p.y+=.013*sin(p.x*12.+t*3.+p.z*7.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float t,rain,detail;uniform vec3 click;varying vec3 v;varying vec2 st;
 void main(){
 float x=v.x,z=v.z,d=max(-v.y,0.);
 float a=sin(26.*z-3.*t+sin(7.*x+t)*1.6)+sin(39.*z-t*4.+sin(13.*x+t));
 float b=sin(x*42.+sin(x*13.)+.6*sin(8.*d-t*5.))+sin(x*73.+d-t);
 vec3 c=mix(vec3(.025,.19,.32),vec3(.11,.66,.79),.45+.16*a);
 c+=vec3(.45,.17,.08)*smoothstep(1.1,1.9,a)*detail;
 c+=.38*smoothstep(1.74,2.,a);
 float dt=t-click.z;
 c+=max(0.,1.-dt*.67)*smoothstep(.0,.058,.07-abs(length(v.xz-click.xy)-dt));
 vec2 cell=v.xz*2.;c+=rain*.26*smoothstep(.03,.0,abs(length(fract(cell)-.5)-fract(t*1.6+sin(dot(floor(cell),vec2(4.,16.))))*.48));
 c=mix(c,vec3(.19,.62,.86)+(.21*b+.09*sin(d*22.-t*8.+b*2.))+vec3(.22)*exp(-d*4.),smoothstep(.0,.13,d));
 gl_FragColor=vec4(c,(1.-smoothstep(1.45,3.,d+b*.23))*smoothstep(.0,.06,min(st.x,1.-st.x)));}`,
    }),
  );
  m.name = "Water";
  hits.push(m);
  world.add(m);
  m.userData.cb = (point: T.Vector3) => {
    world.worldToLocal(point);
    u.click.value.set(point.x, point.z, u.t.value);
  };
  for (let i = 0; i < 35; i++) {
    let x = river(4.44) + rand(-0.76, 0.76),
      s = halo(x, 0, 4.53, rand(0.19, 0.66), "#b2f3ff"),
      f = r(),
      speed = rand(0.48, 1.1);
    timers.push((t) => {
      let q = (f + t * speed) % 1;
      s.position.y = -q * q * 2.9;
      s.position.z = 4.51 + q * 0.69;
      s.material.opacity = (1 - q) * 0.56;
    });
  }
  timers.push((t) => {
    u.t.value = t;
    u.rain.value = mix[2];
    u.detail.value = opt.q ? 1 : 0;
  });
}
