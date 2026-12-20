import { createCanvas } from "@napi-rs/canvas";
import { initial } from "../src/engine/floorplan";
import {
  model,
  furniture,
  framing,
  elevation,
  angle,
} from "../src/engine/model";
import { writeFileSync } from "node:fs";
import { texture } from "../src/engine/materials";
globalThis.document = { createElement: () => createCanvas(512, 512) } as any;
const shapes = {},
  materials = {};
function convert(g) {
  const objects = [];
  g.updateMatrixWorld();
  g.traverse((o) => {
    if (!o.geometry) return;
    const geo = o.geometry,
      key = geo.uuid,
      mat = o.material;
    if (!shapes[key]) {
      const vertices = Array.from(geo.attributes.position.array),
        uv = Array.from(geo.attributes.uv.array),
        normals = Array.from(geo.attributes.normal.array);
      const indices = geo.index
        ? Array.from(geo.index.array)
        : Array.from({ length: vertices.length / 3 }, (_, i) => i);
      shapes[key] = { vertices, indices, uv, normals };
    }
    const texture = mat.name.split(":")[1];
    if (!materials[mat.name]) {
      materials[mat.name] = { color: mat.color.toArray(), texture };
      if (texture)
        writeFileSync(
          "scratch/bake/" + texture + ".png",
          mat.map.image.toBuffer("image/png"),
        );
    }
    objects.push([key, mat.name, o.matrixWorld.toArray()]);
  });
  return objects;
}
const p = initial();
const scenes = [
  convert(model(p)),
  ...Array.from({ length: 24 }, (_, k) =>
    convert(furniture({ k, id: 1, x: 0, z: 0, r: 0 })),
  ),
];
writeFileSync(
  "scratch/bake/mesh.json",
  JSON.stringify(
    { shapes, materials, scenes, frame: framing(p), angle, elevation },
    (k, v) => (typeof v === "number" ? +v.toFixed(5) : v),
  ),
);
