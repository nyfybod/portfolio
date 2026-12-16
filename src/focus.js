import * as T from 'three';

// Only nearby, out-of-focus beans enter the second pass. The focal plane
// remains at native resolution, including the print on the cup.
export function focusPass(renderer, scene, camera) {
  const front = new T.WebGLRenderTarget(1, 1, { depthBuffer: true });
  const quadCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const overlay = new T.Scene();
  const step = { value: new T.Vector2() };
  const material = new T.ShaderMaterial({
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { image: { value: front.texture }, stepSize: step },
    vertexShader: `
    varying vec2 coord;
    void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    uniform sampler2D image;
    uniform vec2 stepSize;
    varying vec2 coord;
    void main(){
      vec4 c=texture2D(image,coord)*4.;
      for(int i=0;i<8;i++){
        float a=float(i)*.785398;
        c+=texture2D(image,coord+stepSize*vec2(cos(a),sin(a)));
      }
      gl_FragColor=c/12.;
    }`,
  });
  overlay.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  return (t, v) => {
    renderer.render(scene, camera);
    if (t >= 0.71 && (t < 1.6 || t > 2.91)) return;
    const scale = Math.min(1, 480 / v.height);
    front.setSize(Math.ceil(v.width * scale), Math.ceil(v.height * scale));
    const blur = (t < 1 ? 0.0037 : 0.0047) * (v.mobile ? 0.73 : 1);
    step.value.set((blur * v.height) / v.width, blur);
    renderer.setRenderTarget(front);
    camera.layers.set(1);
    renderer.render(scene, camera);
    camera.layers.set(0);
    renderer.setRenderTarget(null);
    renderer.autoClear = false;
    renderer.render(overlay, quadCamera);
    renderer.autoClear = true;
  };
}
