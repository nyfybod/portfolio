import React, { useState, useRef } from "react";
import { catalog } from "../content";
import {
  Item,
  Project,
  layout,
  area,
  dim,
  opening,
  place,
} from "../engine/floorplan";
const line = "#64594b",
  paper = "#fffdf8",
  fill = "#f0e9dd",
  accent = "#a77543",
  timber = "#e5d5bd";
const ticks = (n: number) => Array.from({ length: n }, (_, i) => i);
function symbol(k: number, w: number, h: number) {
  const rect = (
    x: number,
    y: number,
    a: number,
    b: number,
    r = 1,
    c = fill,
  ) => <rect x={x} y={y} width={a} height={b} rx={r} fill={c} />;
  const circle = (x: number, y: number, r: number, c = fill) => (
    <circle cx={x} cy={y} r={r} fill={c} />
  );
  const pillow = (x: number, y: number, r: number) => (
    <g transform={"translate(" + x + " " + y + ") rotate(" + r + ")"}>
      {rect(-17, -17, 34, 34, 6, paper)}
      <path d="M-14 -14l5 4M14 14l-5 -4" />
    </g>
  );
  const base = rect(-w / 2, -h / 2, w, h);
  switch (k) {
    case 0:
      return (
        <>
          {rect(-155, -77, 310, 101, 9)}
          {rect(43, 0, 110, 77, 8)}
          {[-1, 0, 1].map((a) => (
            <g key={a}>
              {rect(a * 43 - 20, -71, 40, 90, 6)}
              {rect(a * 85 - 42, -55, 84, a === 1 ? 127 : 75, 7, paper)}
              {rect(a * 85 - 42, -73, 84, 24, 7)}
            </g>
          ))}
          {pillow(-103, -29, 19)}
          {pillow(99, -28, -22)}
        </>
      );
    case 1:
      return (
        <>
          {rect(-42, -40, 84, 80, 10, timber)}
          {rect(-34, -29, 68, 70, 10, paper)}
          {rect(-34, -39, 68, 20, 7)}
          {pillow(0, -11, 6)}
        </>
      );
    case 2:
      return (
        <>
          {circle(0, 0, 53, timber)}
          {circle(0, 0, 49, timber)}
          <g transform="rotate(18)">
            {rect(-2, -24, 31, 42, 0, paper)}
            {rect(-6, -19, 30, 39, 0, paper)}
          </g>
          {circle(-20, 5, 11)}
          {circle(-20, 5, 5)}
        </>
      );
    case 3:
      return (
        <>
          {rect(-w / 2, -h / 2, w, h, 7, timber)}
          {rect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 5, fill)}
          {circle(0, 0, 14)}
          {circle(0, 0, 9)}
        </>
      );
    case 4:
      return (
        <>
          {rect(-24, -24, 48, 48, 10)}
          {rect(-25, -27, 50, 6, 3, timber)}
        </>
      );
    case 5:
      return (
        <>
          {rect(-105, -112, 210, 224, 6, paper)}
          {rect(-105, -112, 210, 14, 2, timber)}
          {[-1, 1].map((a) => (
            <g key={a}>
              {rect(a * 49 - 45, -91, 90, 47, 10)}
              {pillow(a * 35, -67, -a * 11)}
            </g>
          ))}
          {rect(-103, -40, 206, 149, 7, paper)}
          {rect(-103, -45, 206, 22, 6)}
          {rect(-102, 55, 204, 44, 2, timber)}
          <path d="M-98 59H98M-98 94H98" />
        </>
      );
    case 7:
      return (
        <>
          {circle(0, 0, 26)}
          {ticks(16).map((j) => (
            <g
              transform={
                "rotate(" + j * 137 + ") scale(" + (1.15 - j * 0.032) + ")"
              }
              key={j}
            >
              <path
                d="M0 0Q-16 -23 2 -43Q19 -18 0 0"
                fill={j % 2 ? "#e1e2d2" : "#f0f0e7"}
                stroke="#6b7056"
              />
              <path d="M0 0L2 -37" strokeWidth=".8" />
            </g>
          ))}
        </>
      );
    case 8:
      return (
        <g strokeWidth="1.25" strokeDasharray="5 5" stroke="#ad9e88">
          {rect(-w / 2, -h / 2, w, h, 1, "#f8f3ea")}
          <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} />
        </g>
      );
    case 9:
      return (
        <g strokeDasharray="4 3">
          {circle(0, 0, 26, "none")}
          <path d="M0 -20v40M-20 0h40" />
        </g>
      );
    case 10:
    case 17:
      return (
        <>
          {base}
          {k === 17 && (
            <>
              {rect(-180, -34, 70, 68, 0, timber)}
              <path d="M-180 -34l70 68m0 -68l-70 68" />
              {rect(-65, -22, 58, 44, 4, paper)}
              {rect(-60, -17, 48, 34, 3)}
              {circle(-36, 0, 4)}
              <path d="M-36 -30v20" />
            </>
          )}
          <g transform={"translate(" + (k === 17 ? 117 : 40) + " 0)"}>
            {rect(-31, -24, 62, 48, 2, paper)}
            {[1, -1].map((a) => (
              <g key={a}>
                {circle(15, a * 11, 8)}
                {circle(-15, a * 11, 8)}
              </g>
            ))}
          </g>
        </>
      );
    case 14:
    case 16:
      return (
        <>
          {k === 14 ? base : null}
          {circle(0, 0, 17)}
          {circle(0, 0, 6)}
          <path d="M-5 -5L5 5M5 -5L-5 5" />
        </>
      );
    case 15:
      return circle(0, 0, w / 2);
    case 18:
      return (
        <>
          {base}
          {rect(-32, -18, 64, 36, 7, paper)}
          {circle(0, 0, 4)}
          <path d="M0 -25v14" />
        </>
      );
    case 19:
      return (
        <>
          {rect(-55, -65, 110, 130, 0, paper)}
          <path d="M-55 -65L55 65M55 -65L-55 65" strokeWidth="1" />
          {circle(0, 0, 6)}
        </>
      );
    case 20:
      return (
        <>
          {rect(-20, -34, 40, 18, 3, paper)}
          <ellipse cy="9" rx="19" ry="25" fill={paper} />
          <ellipse cy="10" rx="14" ry="18" />
        </>
      );
    case 21:
      return (
        <>
          {rect(-w / 2, -12, w, 24, 0, paper)}
          <path
            d={`M${-w / 2} 7v${w}h5v${-w}z M${-w / 2} 7v-16m${w} 16v-16`}
            fill={paper}
          />
          <path
            d={`M${-w / 2} ${w + 7} A${w} ${w} 0 0 0 ${w / 2} 7`}
            strokeWidth="1.35"
          />
        </>
      );
    case 22:
    case 23:
      return (
        <>
          {rect(-w / 2, -9, w, 18, 0, paper)}
          <path d={`M${-w / 2} -3h${w}M${-w / 2} 3h${w}`} />
          {ticks(k === 22 ? 2 : 1).map((j) => (
            <g key={j}>
              {rect(k === 22 ? -w / 6 + (j * w) / 3 - 2 : -2, -8, 4, 16)}
            </g>
          ))}
        </>
      );
    default:
      return (
        <>
          {base}
          <path d={`M${-w / 2} 0h${w}M0 ${-h / 2}v${h}`} />
        </>
      );
  }
}
type Props = {
  p: Project;
  imp: boolean;
  grid: boolean;
  snap: boolean;
  dims: boolean;
  sel: number;
  select: (id: number) => void;
  edit: (i: Item, end: boolean) => void;
  add: (k: number, x: number, z: number) => void;
  zoom: number;
  setZoom: (z: number) => void;
  reset: number;
};
export function Blueprint2D({
  p,
  imp,
  grid,
  snap,
  dims,
  sel,
  select,
  edit,
  add,
  zoom,
  setZoom,
  reset,
}: Props) {
  const { w, d, x, z, walls, labels } = layout(p);
  const svg = useRef<SVGSVGElement>(null),
    [pan, setPan] = useState([0, 0]);
  React.useEffect(() => setPan([0, 0]), [reset, p.preset]);
  const drag = useRef<{
    i?: Item;
    start: DOMPoint;
    pan: number[];
    rotate: boolean;
    next?: Item;
  }>();
  const point = (e: { clientX: number; clientY: number }) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    );
  function begin(e: React.PointerEvent, i?: Item, rotate = false) {
    e.stopPropagation();
    svg.current!.setPointerCapture(e.pointerId);
    drag.current = { i, rotate, start: point(e), pan };
    select(i?.id || 0);
  }
  function move(e: React.PointerEvent) {
    const v = drag.current;
    if (!v) return;
    const { i, start, rotate } = v,
      t = point(e),
      dx = t.x - start.x,
      dz = t.y - start.y;
    if (!i) {
      setPan([v.pan[0] + dx, v.pan[1] + dz]);
      return;
    }
    const a =
      (Math.atan2(
        (t.y - pan[1]) / zoom / 100 - i.z,
        (t.x - pan[0]) / zoom / 100 - i.x,
      ) *
        180) /
        Math.PI +
      90;
    const next = place(
      p,
      rotate
        ? { ...i, r: Math.round(a / 15) * 15 }
        : { ...i, x: i.x + dx / (100 * zoom), z: i.z + dz / (100 * zoom) },
      snap,
    );
    if (next) {
      v.next = next;
      edit(next, false);
    }
  }
  function end() {
    if (drag.current?.next) edit(drag.current.next, true);
    drag.current = undefined;
  }
  function chain(at: string, lengths: number[], offset = 0) {
    let u = 0;
    return (
      <g transform={at} stroke="#736858" strokeWidth="1.25" fill="#534c43">
        {lengths.map((l, j) => {
          const a = u;
          u += l * 100;
          return (
            <g key={j} transform={"translate(" + a + " 0)"}>
              <path
                d={`M0 ${offset}V-10M0 0h${l * 100}M${l * 100} ${offset}V-10`}
                fill="none"
              />
              <path
                strokeWidth="2.1"
                d={`M-6 7l12 -14M${l * 100 - 6} 7l12 -14`}
              />
              <text x={l * 50} y={-11} fontSize={21} stroke="none">
                {dim(l, imp)}
              </text>
            </g>
          );
        })}
      </g>
    );
  }
  const view = [-106, -88, w * 100 + 207, d * 100 + 178].join(" ");
  const ordered = p.items
    .slice()
    .sort(
      (a, b) =>
        Number(b.k === 8) - Number(a.k === 8) ||
        Number(a.k === 9) - Number(b.k === 9),
    );
  return (
    <svg
      ref={svg}
      id="plan"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={view}
      textAnchor="middle"
      fontFamily="'JetBrains Mono',monospace"
      onPointerDown={(e) => begin(e)}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onWheel={(e) => setZoom(zoom * (e.deltaY < 0 ? 1.12 : 0.89))}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!e.dataTransfer.types.includes("text/plain")) return;
        const t = point(e);
        add(
          +e.dataTransfer.getData("text/plain"),
          (t.x - pan[0]) / zoom / 100,
          (t.y - pan[1]) / zoom / 100,
        );
      }}
    >
      <g
        id="drawing"
        transform={`translate(${pan[0]} ${pan[1]}) scale(${zoom})`}
      >
        <rect width={w * 100} height={d * 100} fill="#fcfaf5" />
        {grid && (
          <g data-grid="">
            <defs>
              <pattern
                id="dots"
                width={25}
                height={25}
                patternUnits="userSpaceOnUse"
              >
                <circle cx={2} cy={2} r={1.2} fill="#b9ac96" opacity=".42" />
              </pattern>
            </defs>
            <rect
              x={-3500}
              y={-3500}
              width={8000}
              height={8000}
              fill="url(#dots)"
            />
          </g>
        )}
        {dims && (
          <>
            {chain("translate(0 -45)", z ? [x, w - x] : [w], 30)}
            {chain("translate(-45 " + d * 100 + ") rotate(-90)", [d], 30)}
            {chain("translate(0 " + (d * 100 + 62) + ")", [w], -46)}
            {chain(
              "translate(" + (w * 100 + 64) + " " + d * 100 + ") rotate(-90)",
              z ? [d - z, z] : [d],
              -48,
            )}
          </>
        )}
        {walls.map(([a, b, l, r], j) => (
          <path
            key={j}
            d={`M${a * 100} ${b * 100} ${r ? "v" : "h"}${l * 100}`}
            stroke="#393631"
            strokeWidth={j < 4 ? 18 : 13}
            strokeLinecap="square"
          />
        ))}
        {ordered.map((i) => {
          const { w, d } = catalog[i.k],
            a = w * 50,
            b = d * 50;
          return (
            <g
              key={i.id}
              transform={`translate(${100 * i.x} ${100 * i.z}) rotate(${i.r})`}
              onPointerDown={(e) => begin(e, i)}
              style={{ cursor: "grab" }}
              stroke={line}
              fill="none"
              strokeWidth={1.85}
              strokeLinejoin="round"
            >
              <rect
                x={-a}
                y={-b}
                width={a * 2}
                height={b * 2}
                fill="transparent"
                stroke="none"
              />
              {symbol(i.k, a * 2, b * 2)}
            </g>
          );
        })}
        {labels.map(([label, a, b, size]) => (
          <g
            key={label}
            pointerEvents="none"
            transform={`translate(${a * 100} ${b * 100})`}
            fill="#51483e"
          >
            <text
              y={-6}
              fontFamily="Manrope,sans-serif"
              fontSize="22"
              fontWeight="600"
            >
              {label}
            </text>
            <text y={19} fontSize="18" fill="#847665">
              {area(size, imp)}
            </text>
          </g>
        ))}
        {p.items
          .filter((i) => i.id === sel)
          .map((i) => {
            const { w, d } = catalog[i.k],
              a = w * 50 + 5,
              b = d * 50 + 5;
            return (
              <g
                key={i.id}
                data-select=""
                transform={`translate(${100 * i.x} ${100 * i.z}) rotate(${i.r})`}
                stroke={accent}
                fill="white"
                strokeWidth="3"
              >
                <rect
                  x={-a}
                  y={-b}
                  width={2 * a}
                  height={2 * b}
                  fill="#c9996620"
                  pointerEvents="none"
                />
                {[-a, a].flatMap((x) =>
                  [-b, b].map((y) => (
                    <circle
                      key={x + "," + y}
                      cx={x}
                      cy={y}
                      r={6}
                      pointerEvents="none"
                    />
                  )),
                )}
                {!opening(i) && (
                  <>
                    <path d={"M0 " + -b + "v-45"} />
                    <circle
                      cy={-b - 45}
                      r={16}
                      style={{ cursor: "crosshair" }}
                      onPointerDown={(e) => begin(e, i, true)}
                    />
                  </>
                )}
              </g>
            );
          })}
      </g>
    </svg>
  );
}
export function planFile() {
  const svg = document
    .querySelector<SVGSVGElement>("#plan")!
    .cloneNode(true) as SVGSVGElement;
  svg.querySelector("#drawing")!.removeAttribute("transform");
  svg.querySelectorAll("[data-grid],[data-select]").forEach((n) => n.remove());
  svg.setAttribute("width", "1600");
  svg.setAttribute(
    "height",
    String((1600 * svg.viewBox.baseVal.height) / svg.viewBox.baseVal.width),
  );
  return new Blob([new XMLSerializer().serializeToString(svg)], {
    type: "image/svg+xml",
  });
}
