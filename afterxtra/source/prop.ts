import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import type { WebGLRenderer } from "three";

export async function loadProp(renderer: WebGLRenderer, url: string) {
  const textures = new KTX2Loader()
    .setTranscoderPath(import.meta.env.BASE_URL + "basis/")
    .detectSupport(renderer);
  try {
    const loader = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader(textures);
    const { scene } = await loader.loadAsync(url);
    scene.traverse((o) => {
      o.receiveShadow = true;
      o.castShadow = true;
    });
    return scene;
  } finally {
    textures.dispose();
  }
}
