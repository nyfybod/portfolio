import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Columns2,
  Undo2,
  Redo2,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sun,
  Maximize2,
  Minimize2,
  Grid2X2,
  Magnet,
  Ruler,
  Plus,
  Minus,
  RotateCw,
  Trash2,
  Copy,
  X,
  Upload,
  Printer,
  Image,
  FileJson,
  FilePenLine,
  Check,
  Armchair,
  Layers,
  Scan,
  Calculator,
  Keyboard,
  GripVertical,
  Focus,
  PersonStanding,
  Rotate3D,
  ArrowUp,
  ArrowDown,
  LucideIcon,
  DraftingCompass,
  Scaling,
  SwatchBook,
  Undo,
} from "lucide-react";
import {
  brand,
  presets,
  catalog,
  schemes,
  categories,
  ui,
  assets,
  units,
} from "./content";
import {
  Item,
  Project,
  initial,
  layout,
  load,
  preference,
  save,
  change,
  history,
  valid,
  dim,
  area,
  money,
  estimate,
  place,
  opening,
} from "./engine/floorplan";
import { Studio } from "./engine/scene3d";
import { Blueprint2D, planFile } from "./components/Blueprint2D";
import { texture } from "./engine/materials";
const { library: L, scene: S, plan: B, project: P, export: E } = ui;
function Btn({
  icon: Icon,
  label,
  active = false,
  onClick,
  disabled = false,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      className={"icon " + (active ? "active " : "") + className}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon />
    </button>
  );
}
function download(file: Blob | string, name: string) {
  const a = document.createElement("a");
  a.href = typeof file === "string" ? file : URL.createObjectURL(file);
  a.download = name;
  a.click();
  if (typeof file !== "string")
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Spec({ p, imp }: { p: Project; imp: boolean }) {
  const { w, d } = layout(p),
    { rows, total } = estimate(p);
  return (
    <article className="spec">
      <h2>{L.spec}</h2>
      <p>
        {brand} · {presets[p.preset].title} · {area(w * d, imp)}
      </p>
      <table>
        <thead>
          <tr>
            {[L.object, L.count, L.rate, L.price].map((a) => (
              <th key={a}>{a}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.name}>
              <td>{a.name}</td>
              <td>{a.surface ? area(a.n, imp) : a.n + " " + L.pcs}</td>
              <td>
                {money(Math.round(a.price / (imp && a.surface ? 10.76391 : 1)))}
              </td>
              <td>{money(Math.round(a.n * a.price))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={3}>{L.total}</th>
            <th>{money(total)}</th>
          </tr>
        </tfoot>
      </table>
      <small>{L.estimate}</small>
      <button className="dark" onClick={() => print()}>
        <Printer />
        {E.print}
      </button>
    </article>
  );
}
function Swatch({
  index,
  active,
  part,
  click,
}: {
  index: number;
  active: boolean;
  part: number;
  click: () => void;
}) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = c.current!.getContext("2d")!;
    ctx.drawImage(
      texture("floor" + index).image as HTMLCanvasElement,
      0,
      0,
      420,
      168,
    );
  }, [index]);
  return (
    <button className={"swatch " + (active ? "chosen" : "")} onClick={click}>
      <div style={{ background: schemes[index].wall }}>
        <canvas
          style={{ width: part === 2 ? 0 : part === 1 ? "100%" : "70%" }}
          ref={c}
          width="420"
          height="168"
        />
      </div>
      {schemes[index].name}
      {active && <Check />}
    </button>
  );
}
function App() {
  const [hist, setHist] = useState(() => history(load())),
    [tmp, setTmp] = useState<Project>();
  const p = tmp || hist.current,
    { w, d } = layout(p);
  const [sel, select] = useState(0),
    [menu, setMenu] = useState(""),
    [modal, setModal] = useState(""),
    [msg, notify] = useState("");
  const [mode, show] = useState(1),
    [cam, setCam] = useState(0),
    [ratio, split] = useState(44);
  const [grid, toggleGrid] = useState(true),
    [snap, toggleSnap] = useState(true),
    [dims, toggleDims] = useState(true);
  const [zoom, setZoom] = useState(1),
    [reset, fit] = useState(0);
  const [tab, setTab] = useState(0),
    [cat, setCat] = useState(0),
    [part, setPart] = useState(0);
  const [imp, setImp] = useState(preference("ml-unit") === "1"),
    [saved, setSaved] = useState(true);
  const file = useRef<HTMLInputElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    image = useRef<HTMLImageElement>(null),
    studio = useRef<Studio>();
  const cards = useRef<HTMLDivElement>(null);
  const selected = p.items.find((i) => i.id === sel);
  const name = presets[p.preset].title;
  const setScale = (v: number) => setZoom(Math.min(3.5, Math.max(0.45, v)));
  const commit = (next: Project | "undo" | "redo") => {
    setTmp(undefined);
    setHist((h) => change(h, next));
  };
  function home() {
    setZoom(1);
    fit((a) => a + 1);
  }
  function view(a: number) {
    setCam(a);
    studio.current?.setView(a);
  }
  function open(project: Project) {
    setHist(history(project));
    select(0);
    setTmp(undefined);
    home();
    view(0);
  }
  function edit(item: Item, end: boolean) {
    const next = {
      ...p,
      items: p.items.map((i) => (i.id === item.id ? item : i)),
    };
    if (end) commit(next);
    else setTmp(next);
  }
  function add(k: number, x = w / 2, z = d / 2, r = 0) {
    if (!catalog[k]) return;
    const id = Math.max(0, ...p.items.map((i) => i.id)) + 1;
    let item: Item | undefined;
    for (const a of [r, r + 90]) {
      item = place(p, { k, id, r: a, x, z }, snap, true);
      if (item) break;
    }
    if (!item) {
      notify(L.empty);
      return;
    }
    commit({ ...p, items: [...p.items, item] });
    select(id);
  }
  function remove() {
    if (selected) {
      commit({ ...p, items: p.items.filter((i) => i !== selected) });
      select(0);
    }
  }
  function duplicate() {
    if (selected)
      add(selected.k, selected.x + 0.2, selected.z + 0.2, selected.r);
  }
  function rotate() {
    if (!selected || opening(selected)) return;
    const t = place(p, { ...selected, r: (selected.r + 90) % 360 }, snap, true);
    if (t) edit(t, true);
    else notify(L.empty);
  }
  useEffect(() => {
    studio.current = new Studio(
      canvas.current!,
      image.current!,
      p,
      select,
      () => notify(S.unsupported),
    );
    return () => studio.current?.destroy();
  }, []);
  useEffect(() => {
    if (studio.current) {
      studio.current.snap = snap;
      studio.current.edit = edit;
      studio.current.update(p, sel);
    }
  }, [p, sel, snap]);
  useEffect(() => {
    try {
      save(hist.current);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [hist.current]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => notify(""), 3200);
      return () => clearTimeout(t);
    }
  }, [msg]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        if (menu) setMenu("");
        else if (modal) setModal("");
        else select(0);
        return;
      }
      if (modal) return;
      if (e.metaKey || e.ctrlKey) {
        if (e.code === "KeyZ" || e.code === "KeyY") {
          e.preventDefault();
          commit(e.code === "KeyY" || e.shiftKey ? "redo" : "undo");
        }
        if (e.code === "KeyD") {
          e.preventDefault();
          duplicate();
        }
      } else if (e.code === "Delete" || e.code === "Backspace") remove();
      else if (e.code === "KeyR") rotate();
    };
    const outside = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".popup")) setMenu("");
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
    };
  });
  function popup(
    key: string,
    trigger: React.ReactNode,
    items: React.ReactNode,
    style = "",
  ) {
    return (
      <div className={"popup " + style}>
        <button
          onClick={() => setMenu(menu === key ? "" : key)}
          aria-expanded={menu === key}
        >
          {trigger}
          <ChevronDown size={14} />
        </button>
        {menu === key && (
          <div className="options" onClick={() => setMenu("")}>
            {items}
          </div>
        )}
      </div>
    );
  }
  function choices(
    labels: string[],
    val: number,
    onChange: (i: number) => void,
  ) {
    return labels.map((s, i) => (
      <button
        key={i}
        onClick={() => onChange(i)}
        className={val === i ? "current" : ""}
      >
        {s}
        {val === i && <Check />}
      </button>
    ));
  }
  function solar(hour: number, end: boolean) {
    const next = { ...p, hour };
    if (end) {
      if (hist.current.hour !== hour) commit(next);
      else setTmp(undefined);
    } else setTmp(next);
  }
  const time =
    String(Math.floor(p.hour)).padStart(2, "0") +
    ":" +
    String(Math.round((p.hour % 1) * 60)).padStart(2, "0");
  const full = (n: number) => (
    <Btn
      icon={mode === 1 ? Maximize2 : Minimize2}
      label={mode === 1 ? B.full : B.split}
      onClick={() => show(mode === 1 ? n : 1)}
      className="full"
    />
  );
  const undo = (
    <>
      <Btn
        icon={Undo2}
        label={P.undo}
        disabled={!hist.past.length}
        onClick={() => commit("undo")}
      />
      <Btn
        icon={Redo2}
        label={P.redo}
        disabled={!hist.future.length}
        onClick={() => commit("redo")}
      />
    </>
  );
  const stats = (
    <div className="stats">
      <div>
        <Scaling />
        <span>{L.area}</span>
        <b>{area(w * d, imp)}</b>
      </div>
      <i />
      <button onClick={() => setModal("budget")}>
        <Calculator />
        <span>{L.budget}</span>
        <b>{money(estimate(p).total)}</b>
        <ChevronRight size={14} />
      </button>
    </div>
  );
  return (
    <>
      <div className="studio">
        <header>
          <div className="identity">
            <img width={40} height={40} src={assets.logo} />
            <h1>{brand}</h1>
          </div>
          <i />
          {popup(
            "project",
            <span>{name}</span>,
            <>
              <small>{P.presets}</small>
              {choices(
                presets.map((v) => v.name),
                p.preset,
                (n) => {
                  if (n !== p.preset) open(load(n));
                },
              )}
              <hr />
              <button onClick={() => file.current?.click()}>
                <Upload />
                {P.load}
              </button>
              <button onClick={() => setModal("reset")}>
                <Undo />
                {P.reset}
              </button>
            </>,
            "project",
          )}
          <input
            type="file"
            accept=".json,application/json"
            hidden
            ref={file}
            onChange={async (e) => {
              const target = e.target,
                f = target.files?.[0];
              target.value = "";
              if (!f) return;
              try {
                const a = JSON.parse(await f.text());
                if (!valid(a)) throw Error();
                open(a);
              } catch {
                notify(P.bad);
              }
            }}
          />
          <nav>
            {ui.views.map((s, n) => {
              const Icon = [Scan, Columns2, Box][n];
              return (
                <button
                  key={s}
                  onClick={() => show(n)}
                  aria-pressed={mode === n}
                >
                  <Icon />
                  {s}
                </button>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center head-actions">
            <div className="history">{undo}</div>
            <i />
            {popup(
              "export",
              <>
                <Download />
                <span>{E.title}</span>
              </>,
              <>
                <button onClick={() => download(planFile(), name + ".svg")}>
                  <FilePenLine />
                  {E.svg}
                </button>
                <button
                  onClick={() => {
                    const file = studio.current?.png();
                    if (file) download(file, name + ".png");
                  }}
                >
                  <Image />
                  {E.png}
                </button>
                <button
                  onClick={() =>
                    download(
                      new Blob([JSON.stringify(p, null, 2)], {
                        type: "application/json",
                      }),
                      name + ".json",
                    )
                  }
                >
                  <FileJson />
                  {E.json}
                </button>
                <hr />
                <button onClick={() => print()}>
                  <Printer />
                  {E.print}
                </button>
              </>,
              "export right",
            )}
          </div>
        </header>
        <main
          className={"mode" + mode}
          style={{ "--ratio": ratio + "%" } as React.CSSProperties}
        >
          <section className={"blueprint " + (mode === 2 ? "hidden" : "")}>
            <div className="paneltop">
              <h3>
                <DraftingCompass />
                {B.title}
              </h3>
              <div className="group">
                <Btn
                  icon={Grid2X2}
                  label={B.grid}
                  active={grid}
                  onClick={() => toggleGrid(!grid)}
                />
                <Btn
                  icon={Magnet}
                  label={B.snap}
                  active={snap}
                  onClick={() => toggleSnap(!snap)}
                />
                <Btn
                  icon={Ruler}
                  label={B.dimensions}
                  active={dims}
                  onClick={() => toggleDims(!dims)}
                />
              </div>
              {full(0)}
            </div>
            <Blueprint2D
              {...{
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
                reset,
              }}
              setZoom={setScale}
            />
            <div className="panelbottom">
              <div className="compass">
                <svg viewBox="0 0 42 57" width="38">
                  <text
                    x="21"
                    y="10"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={600}
                  >
                    {B.north}
                  </text>
                  <circle
                    cx={21}
                    cy={35}
                    r={16.5}
                    stroke="#938675"
                    strokeWidth=".8"
                    fill="none"
                  />
                  <path d="M21 15L14 47L21 42L28 47Z" fill="#34312c" />
                  <path d="M21 21V41L26.5 45Z" fill="white" />
                </svg>
              </div>
              <div className="group zoom">
                <Btn
                  icon={Minus}
                  label={B.less}
                  onClick={() => setScale(zoom - 0.1)}
                />
                <button className="mono" title={B.fit} onClick={home}>
                  {Math.round(zoom * 100)}%
                </button>
                <Btn
                  icon={Plus}
                  label={B.more}
                  onClick={() => setScale(zoom + 0.1)}
                />
                <i />
                <Btn icon={Focus} label={B.fit} onClick={home} />
              </div>
            </div>
          </section>
          {mode === 1 && (
            <div
              className="divider"
              title={B.resize}
              onPointerDown={(e) =>
                e.currentTarget.setPointerCapture(e.pointerId)
              }
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                  split(
                    Math.min(68, Math.max(32, (e.clientX / innerWidth) * 100)),
                  );
              }}
              onDoubleClick={() => split(44)}
            >
              <GripVertical />
            </div>
          )}
          <section className={"scene " + (mode === 0 ? "hidden" : "")}>
            <div className={"model " + (cam === 1 ? "walk" : "")}>
              <img
                ref={image}
                alt={name}
                src={assets.render}
                draggable="false"
              />
              <canvas
                ref={canvas}
                aria-label={S.title}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const pos = studio.current?.floorPoint(e.clientX, e.clientY);
                  if (e.dataTransfer.types.includes("text/plain"))
                    add(
                      Number(e.dataTransfer.getData("text/plain")),
                      pos?.x,
                      pos?.z,
                    );
                }}
              />
            </div>
            <div className="paneltop">
              <h3>
                <Box />
                {S.title}
              </h3>
              {popup(
                "cam",
                <>
                  {cam === 1 ? <PersonStanding /> : <Layers />}
                  {S.angles[cam]}
                </>,
                choices(S.angles, cam, view),
                "right cameras",
              )}
              {full(2)}
            </div>
            {cam === 1 && <div className="walkHelp">{S.walk}</div>}
            <div className="panelbottom">
              <div className="solar group">
                <Sun />
                <input
                  aria-label={S.sun}
                  type="range"
                  min="7"
                  max="20"
                  step=".25"
                  value={p.hour}
                  style={
                    {
                      "--hour": ((p.hour - 7) * 100) / 13 + "%",
                    } as React.CSSProperties
                  }
                  onChange={(e) => solar(+e.target.value, false)}
                  onPointerUp={(e) => solar(+e.currentTarget.value, true)}
                  onKeyUp={(e) => solar(+e.currentTarget.value, true)}
                  onBlur={(e) => solar(+e.target.value, true)}
                />
                <output className="mono">{time}</output>
              </div>
              <div className="group">
                <Btn
                  icon={cam === 1 ? ArrowDown : Minus}
                  label={cam === 1 ? S.back : B.less}
                  onClick={() => studio.current?.zoom(0.87)}
                />
                <Btn
                  icon={cam === 1 ? ArrowUp : Plus}
                  label={cam === 1 ? S.forward : B.more}
                  onClick={() => studio.current?.zoom(1.15)}
                />
                <i />
                <Btn
                  icon={Rotate3D}
                  label={S.orbit}
                  onClick={() => studio.current?.orbit()}
                />
                <Btn icon={Focus} label={S.home} onClick={() => view(cam)} />
              </div>
            </div>
          </section>
          {selected && (
            <aside>
              <div>
                <b>{catalog[selected.k].name}</b>
                <small>
                  {[
                    catalog[selected.k].w,
                    catalog[selected.k].d,
                    catalog[selected.k].h,
                  ]
                    .map((v) => dim(v, imp))
                    .join(" × ")}
                  {!imp ? " " + L.unit[0] : ""} ·{" "}
                  {money(catalog[selected.k].price)}
                </small>
              </div>
              <i />
              {!opening(selected) && (
                <Btn icon={RotateCw} label={L.rotate} onClick={rotate} />
              )}
              <Btn icon={Copy} label={L.duplicate} onClick={duplicate} />
              <Btn icon={Trash2} label={L.remove} onClick={remove} />
              <Btn icon={X} label={L.close} onClick={() => select(0)} />
            </aside>
          )}
        </main>
        <div className="library">
          <div className="libbar">
            {[L.items, L.finishes].map((s, j) => (
              <button
                key={s}
                aria-pressed={tab === j}
                className="tab"
                onClick={() => {
                  setTab(j);
                  cards.current!.scrollLeft = 0;
                }}
              >
                {j === 0 ? <Armchair /> : <SwatchBook />}
                {s}
              </button>
            ))}
            <i />
            {tab === 0
              ? popup(
                  "category",
                  categories[cat],
                  choices(categories, cat, (n) => {
                    setCat(n);
                    cards.current!.scrollLeft = 0;
                  }),
                  "up filter",
                )
              : popup(
                  "finish",
                  [L.all, L.floor, L.wall][part],
                  choices([L.all, L.floor, L.wall], part, setPart),
                  "up filter",
                )}
            {stats}
            <div className="arrows">
              {[-1, 1].map((n) => (
                <Btn
                  key={n}
                  icon={n < 0 ? ChevronLeft : ChevronRight}
                  label={n < 0 ? L.prev : L.next}
                  onClick={() => {
                    const el = cards.current!;
                    el.scrollBy({ left: n * el.clientWidth * 0.8 });
                  }}
                />
              ))}
            </div>
          </div>
          <div
            className={"cards " + (tab ? "materials" : "")}
            ref={cards}
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX))
                e.currentTarget.scrollLeft += e.deltaY;
            }}
          >
            {tab === 0
              ? catalog.map((c, k) =>
                  !cat || cat === c.c ? (
                    <button
                      key={k}
                      className="card"
                      onClick={() => add(k)}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", String(k))
                      }
                      title={L.add + " · " + c.name + " · " + money(c.price)}
                    >
                      <Plus size={14} />
                      <div>
                        <img src={assets.thumb(k)} alt="" draggable="false" />
                      </div>
                      {c.name}
                    </button>
                  ) : null,
                )
              : schemes.map((s, i) => (
                  <Swatch
                    key={i}
                    index={i}
                    part={part}
                    active={
                      (part === 2 || p.floor === i) &&
                      (part === 1 || p.wall === i)
                    }
                    click={() =>
                      commit({
                        ...p,
                        floor: part === 2 ? p.floor : i,
                        wall: part === 1 ? p.wall : i,
                      })
                    }
                  />
                ))}
          </div>
        </div>
        <footer>
          <span>
            <em className={saved ? "" : "err"} />
            {saved ? P.saved : P.unsaved}
          </span>
          <i />
          {popup(
            "unit",
            units[+imp],
            choices(units, +imp, (n) => {
              setImp(!!n);
              try {
                localStorage.setItem("ml-unit", String(n));
              } catch {
                setSaved(false);
              }
            }),
            "up",
          )}
          <i />
          <span className="step">
            {L.step} {dim(0.1, imp)}
            {!imp ? " " + L.unit[0] : ""}
          </span>
          <button className="help" onClick={() => setModal("help")}>
            <Keyboard />
            {L.help}
          </button>
          <a href={assets.credit} target="_blank" rel="noreferrer">
            {L.credit}
          </a>
        </footer>
        {msg && (
          <div className="message" role="status">
            {msg}
          </div>
        )}
        {modal && (
          <div className="shade" onClick={() => setModal("")}>
            <div
              className="dialog"
              role="dialog"
              aria-modal
              onClick={(e) => e.stopPropagation()}
            >
              <Btn
                icon={X}
                label={L.close}
                className="close"
                onClick={() => setModal("")}
              />
              {modal === "budget" ? (
                <Spec p={p} imp={imp} />
              ) : modal === "reset" ? (
                <>
                  <p>{P.ask}</p>
                  <button
                    className="dark"
                    onClick={() => {
                      commit(initial(p.preset));
                      home();
                      view(0);
                      select(0);
                      setModal("");
                    }}
                  >
                    {P.reset}
                  </button>
                </>
              ) : (
                <>
                  <h2>{L.help}</h2>
                  {ui.help.map(([a, b]) => (
                    <div className="hint" key={a}>
                      <b>{a}</b>
                      <span>{b}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="print">
        <Spec p={p} imp={imp} />
      </div>
    </>
  );
}
export default App;
