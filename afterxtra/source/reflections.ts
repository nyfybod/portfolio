import * as T from "three";
import { canvas, mats, mix, opt, timers } from "./kit";

// A procedural panorama of the sky, moon and glowing windows, prefiltered by Three.js.
export function reflections(scene: T.Scene) {
  let map = canvas(256, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, "#5064ae");
    sky.addColorStop(0.47, "#d996bd");
    sky.addColorStop(0.56, "#33254d");
    sky.addColorStop(1, "#0e0a1c");
    g.fillStyle = sky;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff5ff";
    g.beginPath();
    g.arc(81, 66, 21, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = "#ffae54";
    for (let i = 0; i < 16; i++) g.fillRect(158 + i * 4, 107, 3, 28);
  });
  map.mapping = T.EquirectangularReflectionMapping;
  timers.push(() => {
    scene.environment = opt.q === 2 ? map : null;
    scene.environmentIntensity = 0.22 + 0.53 * mix[2];
    mats.tile.metalness = 0.18 + mix[2] * 0.21;
  });
}
