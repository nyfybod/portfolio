import * as T from "three";
import { mats, world, opt, mix, timers } from "./kit";

// Bake static instance transforms into a single vertex stream per material on low-power devices.
export function lightweight() {
  const groups = world.children.filter(
    (m): m is T.InstancedMesh =>
      m instanceof T.InstancedMesh &&
      m.material instanceof T.MeshStandardMaterial,
  );
  const light = { value: new T.Vector3() },
    state = { value: new T.Vector4() };
  const reduced: T.Mesh[] = [];
  function prepare(m: T.InstancedMesh) {
    const g = m.geometry,
      src = g.attributes.position,
      n = src.count,
      k = g.index?.count || n;
    let positions = new Float32Array(n * m.count * 3),
      normals = new Float32Array(positions.length),
      colors = new Float32Array(positions.length),
      index = new Uint32Array(m.count * k);
    let matrix = new T.Matrix4(),
      normal = new T.Matrix3(),
      v = new T.Vector3(),
      c = new T.Color();
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, matrix);
      m.getColorAt(i, c);
      normal.getNormalMatrix(matrix);
      for (let j = 0; j < n; j++) {
        let a = (i * n + j) * 3;
        v.fromBufferAttribute(src, j)
          .applyMatrix4(matrix)
          .toArray(positions, a);
        v.fromBufferAttribute(g.attributes.normal, j)
          .applyNormalMatrix(normal)
          .toArray(normals, a);
        c.toArray(colors, a);
      }
      for (let j = 0; j < k; j++)
        index[i * k + j] = i * n + (g.index ? g.index.getX(j) : j);
    }
    let geo = new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(index, 1));
    geo.setAttribute("position", new T.BufferAttribute(positions, 3));
    geo.setAttribute("normal", new T.BufferAttribute(normals, 3));
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    let mat = new T.ShaderMaterial({
      vertexColors: true,
      uniforms: {
        light,
        state,
        canSnow: { value: m.material === mats.base ? 0 : 1 },
        sway: {
          value: m.material === mats.leaf || m.material === mats.plant ? 1 : 0,
        },
      },
      vertexShader: `
 uniform vec3 light;uniform vec4 state;uniform float canSnow,sway;
 varying vec3 tint;
 void main(){
 vec3 p=position;
 p.x+=sway*state.w*.061*sin(p.x*.8+p.z);
 vec3 c=mix(color,vec3(.74,.82,1.),state.x*canSnow*smoothstep(-.8,.26,normal.y));
 float a=max(0.,dot(normal,normalize(vec3(.5,1.,.4))));
 float b=max(0.,dot(normal,normalize(vec3(-.4,.6,-.6))));
 vec3 illumination=light*(.32+.14*normal.y+a*.7)+vec3(.9,.32,.6)*b*.82;
 illumination+=vec3(1.,.24,.05)*2.*exp(-length(p-vec3(-.62,1.,.42)));
 tint=c*illumination*.73;
 vec3 eye=normalize(cameraPosition-p);float shine=pow(max(0.,dot(reflect(-eye,normal),normalize(vec3(.4,.8,-.4)))),14.);tint+=state.y*shine*vec3(.29,.41,.69);
 tint=mix(tint,vec3(.21,.17,.32),state.y*.14);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
      fragmentShader: `varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    });
    let item = new T.Mesh(geo, mat);
    world.add(item);
    reduced.push(item);
  }
  timers.push((t) => {
    if (!opt.q && !reduced.length) groups.forEach(prepare);
    groups.forEach((o) => (o.visible = opt.q > 0));
    reduced.forEach((o) => (o.visible = !opt.q));
    state.value.set(mix[3], mix[2], 0, opt.wind * Math.sin(t * 1.6));
    light.value
      .set(1 - mix[1] * 0.77, 0.88 - mix[1] * 0.52, 1.08 - mix[1] * 0.27)
      .multiplyScalar((0.35 + opt.time * 1.3) * (opt.moon ? 1 : 0.73));
  });
}
