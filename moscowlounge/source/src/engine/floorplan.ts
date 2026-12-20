import { presets, catalog, rooms, schemes, currency } from "../content";
export type Item = { id: number; k: number; x: number; z: number; r: number };
export type Project = {
  preset: number;
  items: Item[];
  floor: number;
  wall: number;
  hour: number;
};
export function initial(preset = 0): Project {
  const { w, d, x, z, finish } = presets[preset],
    items: Item[] = [];
  const add = (k: number, x: number, z: number, r = 0) =>
    items.push({ id: items.length + 1, k, x, z, r });
  add(17, 2, 0.4);
  add(21, 4.8, 0);
  add(22, 0, 1.8, 90);
  add(22, 0, d - 1.8, 90);
  if (preset === 3) {
    for (const a of [2, 4.4, 6.8])
      for (const b of [2, 4.5]) {
        add(11, a, b);
        add(4, a, b + 0.8, 180);
        add(9, a, b);
      }
    add(12, 7, 0.2);
    add(12, 8.4, 0.2);
    add(7, 9.3, 0.8);
    add(0, 9, 4, 270);
    add(7, 0.6, 6.4);
    add(23, 10, 5, 90);
  } else {
    add(21, x, 1.55, 90);
    add(21, x, z + 1, 90);
    add(23, w, 1.4, 90);
    add(22, w, d - 1.8, 90);
    add(19, x + 0.7, 0.7);
    add(20, w - 1.6, 0.4);
    add(18, w - 0.8, z - 0.3, 180);
    add(5, (x + w) / 2, z + 1.3);
    add(14, x + 0.35, z + 0.6);
    add(14, w - 0.35, z + 0.6);
    add(7, w - 0.65, d - 0.75);
    add(6, (w + x) / 2 - 0.5, d - 0.3, 180);
    const a = x / 2 - 0.45;
    add(3, a, 2.1);
    for (const i of [-1, 1]) {
      add(4, a + i * 0.53, 1.4);
      add(4, a + i * 0.53, 2.8, 180);
    }
    add(9, a, 2.1);
    add(8, a + 0.2, d - 1.95);
    add(0, a + 0.15, d - 3.1);
    add(2, a - 0.15, d - 1.52);
    add(1, 0.82, d - 1.35, 110);
    add(7, 0.64, d - 3.6);
    add(6, a + 0.15, d - 0.3, 180);
    if (preset === 1) {
      add(15, 4.5, 5.9);
      add(12, 5.1, d - 0.2, 180);
    }
    if (preset === 2) {
      add(16, 4.7, 4.8);
      add(1, 4.95, 6.9, 240);
      add(16, 5.55, 7.6);
    }
  }
  return { preset, items, floor: finish, wall: finish, hour: 14.5 };
}
export function layout(p: Project) {
  const { w, d, x, z } = presets[p.preset];
  const walls = [
    [0, 0, w, 0],
    [0, 0, d, 90],
    [w, 0, d, 90],
    [0, d, w, 0],
  ];
  if (z) walls.push([x, 0, d, 90], [x, z, w - x, 0]);
  const labels = z
    ? ([
        [rooms[1], x - 0.97, 2.4, x * 3.35],
        [rooms[0], x - 0.69, d - 1.28, x * (d - 3.35)],
        [rooms[2], (w + x) / 2, d - 1.29, (w - x) * (d - z)],
        [rooms[3], w - 1.12, 1.16, (w - x) * z],
      ] as const)
    : ([[rooms[5], w / 2, d - 0.78, w * d]] as const);
  return { w, d, x, z, walls, labels };
}
export const opening = (i: Item) => i.k >= 21;
export function onWall(i: Item, [x, z, l, r]: number[]) {
  return (
    opening(i) &&
    i.r % 180 === r &&
    (r
      ? i.x === x && i.z >= z && i.z <= z + l
      : i.z === z && i.x >= x && i.x <= x + l)
  );
}
export const money = (n: number) =>
  n.toLocaleString("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
export const area = (v: number, imp: boolean) =>
  (imp ? v * 10.76391 : v).toFixed(1).replace(".", ",") +
  (imp ? " фт²" : " м²");
export const dim = (v: number, imp: boolean) =>
  imp
    ? Math.floor(Math.round(v / 0.0254) / 12) +
      "′ " +
      (Math.round(v / 0.0254) % 12) +
      "″"
    : Math.round(v * 1000).toLocaleString("ru-RU");
export function estimate(p: Project) {
  const { w, d, walls } = layout(p);
  const paint =
    walls.reduce((a, b, i) => a + b[2] * 2.85 * (i > 3 ? 2 : 1), 0) -
    p.items
      .filter(opening)
      .reduce(
        (a, i) =>
          a +
          catalog[i.k].w *
            catalog[i.k].h *
            (walls.slice(4).some((w) => onWall(i, w)) ? 2 : 1),
        0,
      );
  const rows = catalog
    .map((c, k) => ({
      name: c.name,
      n: p.items.filter((i) => i.k === k).length,
      price: c.price,
      surface: false,
    }))
    .filter((i) => i.n);
  rows.push(
    ...[w * d, paint].map((n, j) => {
      const s = schemes[j ? p.wall : p.floor];
      return {
        name: (j ? "Стены · " : "Пол · ") + s.name,
        n,
        price: j ? s.paint : s.price,
        surface: true,
      };
    }),
  );
  return {
    rows,
    total: rows.reduce((a, i) => a + Math.round(i.n * i.price), 0),
  };
}
export function bounds(i: Item) {
  const { w, d } = catalog[i.k],
    a = (i.r * Math.PI) / 180,
    u = Math.abs(Math.cos(a)),
    v = Math.abs(Math.sin(a));
  return [(u * w + v * d) / 2, (v * w + u * d) / 2];
}
const layer = (i: Item) => (i.k === 8 ? 1 : i.k === 9 ? 2 : opening(i) ? 3 : 0);
function boxes(i: Item) {
  const [x, z] = bounds(i);
  const s = i.k === 7 ? 0.65 : 1;
  return [i.x - x * s, i.z - z * s, i.x + x * s, i.z + z * s];
}
export function place(
  p: Project,
  i: Item,
  snap = true,
  search = false,
): Item | undefined {
  const { w, d, walls } = layout(p);
  const round = (n: number) =>
    Math.round(n * (snap ? 10 : 100)) / (snap ? 10 : 100);
  const peers = p.items.filter((t) => i.id !== t.id && layer(t) === layer(i));
  if (opening(i)) {
    let best: Item | undefined,
      dist = Infinity;
    for (const wall of walls) {
      const [x, z, l, r] = wall;
      const size = catalog[i.k].w / 2;
      for (
        let a = Math.ceil((size + 0.1) * 10);
        a <= (l - size - 0.1) * 10;
        a++
      ) {
        const u = x + (r ? 0 : a / 10),
          v = z + (r ? a / 10 : 0),
          delta = Math.hypot(u - i.x, v - i.z);
        if (
          delta >= dist ||
          peers.some(
            (t) =>
              onWall(t, wall) &&
              Math.hypot(t.x - u, t.z - v) < size + catalog[t.k].w / 2 + 0.1,
          )
        )
          continue;
        best = { ...i, x: round(u), z: round(v), r };
        dist = delta;
      }
    }
    return best;
  }
  const [a, b] = bounds(i);
  const obs = peers.map(boxes);
  for (const [x, z, l, r] of walls.slice(4))
    obs.push([x - 0.05, z - 0.05, x + (r ? 0.05 : l), z + (r ? l : 0.05)]);
  function legal(x: number, z: number) {
    return (
      x >= a + 0.05 &&
      x <= w - a - 0.05 &&
      z >= b + 0.05 &&
      z <= d - b - 0.05 &&
      !obs.some(
        ([l, t, r, f]) =>
          x + a > l + 0.055 &&
          x - a < r - 0.055 &&
          z + b > t + 0.055 &&
          z - b < f - 0.055,
      )
    );
  }
  let best: Item | undefined,
    min = Infinity;
  const u = round(Math.min(w - a - 0.1, Math.max(a + 0.1, i.x))),
    v = round(Math.min(d - b - 0.1, Math.max(b + 0.1, i.z)));
  if (legal(u, v)) return { ...i, x: u, z: v };
  const n = search ? Math.ceil(Math.max(w, d) * 10) : 4;
  for (let h = -n; h <= n; h++)
    for (let j = -n; j <= n; j++) {
      const ds = h * h + j * j;
      if (ds >= min) continue;
      const x = round(u + h / 10),
        z = round(v + j / 10);
      if (legal(x, z)) {
        best = { ...i, x, z };
        min = ds;
      }
    }
  return best;
}
export function valid(p: Project) {
  if (
    !p ||
    ![p.floor, p.wall, p.preset].every(
      (n) => Number.isInteger(n) && n >= 0 && n < 4,
    ) ||
    !Number.isFinite(p.hour) ||
    p.hour < 7 ||
    p.hour > 20 ||
    !Array.isArray(p.items) ||
    p.items.length > 500
  )
    return false;
  const { w, d, walls } = layout(p);
  if (p.items.some((i) => !i || typeof i !== "object")) return false;
  return (
    new Set(p.items.map((i) => i.id)).size === p.items.length &&
    p.items.every(
      (i) =>
        Number.isSafeInteger(i.id) &&
        i.id > 0 &&
        Number.isInteger(i.k) &&
        catalog[i.k] &&
        [i.x, i.z, i.r].every(Number.isFinite) &&
        i.x >= 0 &&
        i.z >= 0 &&
        i.x <= w &&
        i.z <= d &&
        (!opening(i) || walls.some((a) => onWall(i, a))),
    )
  );
}
const key = "ml-project-";
export function preference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function load(n = Number(preference("ml-active"))) {
  try {
    const p = JSON.parse(localStorage.getItem(key + n) || "null");
    if (valid(p)) return p as Project;
  } catch {}
  return initial(presets[n] ? n : 0);
}
export function save(p: Project) {
  localStorage.setItem(key + p.preset, JSON.stringify(p));
  localStorage.setItem("ml-active", String(p.preset));
}
export type History = { past: Project[]; current: Project; future: Project[] };
export function history(current: Project): History {
  return { past: [], current, future: [] };
}
export function change(s: History, update: Project | "undo" | "redo"): History {
  const { current, past, future } = s;
  if (update === "undo")
    return past.length
      ? {
          current: past.at(-1)!,
          past: past.slice(0, -1),
          future: [current, ...future],
        }
      : s;
  if (update === "redo")
    return future.length
      ? {
          current: future[0],
          past: [...past, current],
          future: future.slice(1),
        }
      : s;
  return { current: update, past: [...past, current].slice(-50), future: [] };
}
