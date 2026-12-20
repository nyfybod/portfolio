import * as T from "three";
import { schemes } from "../content";
const textures = new Map<string, T.CanvasTexture>();
export function rand(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function texture(key: string) {
  if (textures.has(key)) return textures.get(key)!;
  const rng = rand(45),
    canvas = document.createElement("canvas"),
    s = (canvas.width = canvas.height = key.startsWith("floor") ? 1536 : 512),
    c = canvas.getContext("2d")!;
  function fill(color: string, x = 0, y = 0, w = s, h = s) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function plank(
    x: number,
    y: number,
    w: number,
    h: number,
    vertical: boolean,
    color: string,
  ) {
    c.save();
    c.translate(x, y);
    if (vertical) {
      c.translate(h, 0);
      c.rotate(Math.PI / 2);
    }
    fill(color, 0, 0, w, h);
    fill("rgba(70,36,13," + rng() * 0.23 + ")", 0, 0, w, h);
    for (let j = 0; j < h * 0.8; j++) {
      const a = rng() * h,
        b = rng() * w;
      c.strokeStyle =
        (rng() > 0.48 ? "rgba(75,34,10," : "rgba(255,235,191,") +
        rng() * 0.21 +
        ")";
      c.beginPath();
      c.moveTo(0, a);
      c.quadraticCurveTo(b, a + 4 * rng() - 2, w, a + rng() * 3 - 1.5);
      c.lineWidth = 0.2 + rng() * 1.3;
      c.stroke();
    }
    c.strokeStyle = "rgba(62,34,12,.46)";
    c.lineWidth = 1.3;
    c.strokeRect(0, 0, w, h);
    c.restore();
  }
  if (key === "wood") plank(0, 0, s, s, false, "#d7ad87");
  else if (key.startsWith("floor")) {
    const k = +key.slice(-1),
      color = schemes[k].floor;
    fill(color);
    if (k === 0) {
      const u = s / 32;
      for (let y = -4; y < 32; y++)
        for (let x = -4; x < 32; x++)
          if ((x + y) % 8 === 0) {
            plank(x * u, y * u, 4 * u, u, false, "#e1b987");
            plank((x + 4) * u, y * u, 4 * u, u, true, "#e1b987");
            if (x === -4 || x + 4 >= 32)
              plank((x + 4 - 32) * u, y * u, 4 * u, u, true, "#e1b987");
          }
    } else if (k === 2) {
      for (let y = 0; y < 24; y++)
        for (let j = -1; j < 3; j++)
          plank(
            ((j + (y % 3) / 3) * s) / 3,
            (y * s) / 24,
            s / 3,
            s / 24,
            false,
            "#f2cd96",
          );
    } else {
      for (let j = 0; j < 80000; j++) {
        const r = rng() ** 6 * 70 + 0.5;
        c.fillStyle =
          (rng() > 0.5 ? "rgba(75,45,22," : "rgba(255,255,255,") +
          rng() * (r < 1 ? 0.22 : 0.035) +
          ")";
        c.beginPath();
        c.ellipse(rng() * s, rng() * s, r, k === 1 ? r * 0.13 : r, 0, 0, 7);
        c.fill();
      }
      if (k === 1)
        for (let j = 0; j < 5; j++) {
          fill("#b5a695", 0, (s * j) / 5, s, 2);
          fill("#b5a695", (s * j) / 5, 0, 2, s);
        }
    }
  } else if (key === "art") {
    fill("#ecdbc1");
    fill("#ab592f", 100, 95, 260, 310);
    fill("#e5b383", 45, 230, 390, 230);
    c.fillStyle = "#322e24";
    c.beginPath();
    c.arc(320, 270, 134, Math.PI, 0);
    c.fill();
    fill("#faf1de", 55, 0, 70, 335);
    fill("#655741", 49, 342, 350, 2);
  } else {
    fill("#f4f1eb");
    for (let i = 0; i < s; i += 3) {
      fill("#d4cfc5", i, 0, 1, s);
      fill("#ddd7cf", 0, i, s, 1);
    }
    if (key === "rug")
      for (let j = 0; j < 15; j++) {
        c.strokeStyle = j % 3 ? "#a29883" : "#c8bead";
        c.lineWidth = 1.8;
        c.strokeRect(j * 3, j * 3, s - j * 6, s - j * 6);
      }
  }
  const img = c.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const a = (rng() - 0.5) * (key === "cloth" || key === "rug" ? 65 : 19);
    for (let n = 0; n < 3; n++) img.data[i + n] += a;
  }
  c.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 3;
  textures.set(key, t);
  return t;
}
