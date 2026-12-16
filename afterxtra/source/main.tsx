import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Maximize,
  Minimize,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  Orbit,
  Mouse,
  X,
  ArrowUpRight,
  MoveHorizontal,
  Moon,
  CloudRain,
  Snowflake,
} from "lucide-react";
import { opt } from "./kit";
import { engine } from "./engine";
import { sound } from "./sound";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./style.css";

const pages = ["Work", "About", "Experiments", "Contact"],
  themes = ["Sakura Sunset", "Midnight", "Rainy Dreams", "Winter Silence"];
function Flower() {
  return (
    <svg
      viewBox="-20 -20 40 40"
      fill="currentColor"
      className="flower"
      aria-hidden
    >
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          transform={"rotate(" + a + ")"}
          d="M0 -3C-6 -6 -10 -12 -3 -19L0 -16L3 -19C10 -12 6 -6 0 -3"
        />
      ))}
    </svg>
  );
}
function App() {
  const canvas = useRef<HTMLCanvasElement>(null),
    focus = useRef((n: number) => {}),
    [section, set] = useState(""),
    [settings, drawer] = useState(false),
    [full, F] = useState(false),
    [audio, A] = useState(false),
    [fallback, fail] = useState(false),
    [, refresh] = useState(0);
  const update = () => refresh((i) => i + 1);
  function open(s: string) {
    set(s);
    drawer(false);
    opt.auto = false;
    focus.current(pages.indexOf(s) + 1);
  }
  useEffect(() => {
    let el = canvas.current!;
    if (!el.getContext("webgl2", { antialias: true })) fail(true);
    else focus.current = engine(el, open);
    document.onfullscreenchange = () => F(!!document.fullscreenElement);
    document.onkeydown = (e) => {
      if (e.key === "Escape") {
        drawer(false);
        open("");
      }
    };
  }, []);
  function theme(i: number) {
    opt.theme = (i + 4) % 4;
    update();
  }
  const Symbol = [Flower, Moon, CloudRain, Snowflake][opt.theme];
  function button(
    label: string,
    icon: React.ReactNode,
    fn: () => void,
    on?: boolean,
  ) {
    return (
      <button
        aria-label={label}
        title={label}
        aria-pressed={on}
        className="round"
        onClick={fn}
      >
        {icon}
      </button>
    );
  }
  return (
    <main className={fallback ? "fallback" : ""}>
      <canvas
        ref={canvas}
        aria-label="Pocket World, an interactive floating garden. Drag to orbit and pinch or scroll to zoom."
      />
      <header>
        <button className="brand" onClick={() => open("")}>
          <Flower />
          AFTERXTRA
        </button>
        <nav>
          {pages.map((s) => (
            <button
              key={s}
              onClick={() => open(s)}
              aria-current={section === s}
            >
              {s}
              {s === "Contact" && <ArrowUpRight size={14} />}
            </button>
          ))}
        </nav>
        <div className="row">
          <button
            className="audio"
            aria-pressed={audio}
            onClick={() => {
              sound(!audio);
              A(!audio);
            }}
          >
            <span>
              {[6, 14, 9, 18, 11, 6].map((h, i) => (
                <i
                  key={i}
                  style={{ height: h, animationDelay: i * -0.17 + "s" }}
                />
              ))}
            </span>
            Sound {audio ? "On" : "Off"}
          </button>
          {button(
            full ? "Exit fullscreen" : "Fullscreen",
            full ? <Minimize /> : <Maximize />,
            () =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen(),
          )}
        </div>
      </header>
      {!fallback && (
        <footer>
          <section>
            <div className="eyebrow">
              <Symbol />
              Atmosphere
            </div>
            <div className="row">
              <button
                className="title"
                key={opt.theme}
                onClick={() => theme(opt.theme + 1)}
              >
                {themes[opt.theme]}
              </button>
              {button("Previous atmosphere", <ChevronLeft />, () =>
                theme(opt.theme - 1),
              )}
              {button("Next atmosphere", <ChevronRight />, () =>
                theme(opt.theme + 1),
              )}
            </div>
            <div className="dots">
              {themes.map((s, i) => (
                <button
                  key={s}
                  aria-label={s}
                  aria-pressed={i === opt.theme}
                  onClick={() => theme(i)}
                />
              ))}
            </div>
          </section>
          <div className="hint">
            <Mouse />
            Drag to orbit <b /> Scroll to zoom
          </div>
          <div className="tools row">
            {button(
              "Auto rotate",
              <Orbit />,
              () => {
                opt.auto = !opt.auto;
                update();
              },
              opt.auto,
            )}
            {button("Reset camera", <RotateCcw />, () => open(""))}
            {button(
              "Settings",
              <SlidersHorizontal />,
              () => {
                if (section) open("");
                drawer(!settings);
              },
              settings,
            )}
          </div>
        </footer>
      )}
      {settings && (
        <aside aria-label="Settings">
          <div className="row">
            <h2>World settings</h2>
            {button("Close settings", <X />, () => drawer(false))}
          </div>
          {(["time", "wind", "count"] as const).map((k, i) => (
            <label key={k}>
              {["Time of day", "Wind", "Particles"][i]}
              <input
                type="range"
                min="0"
                max="1"
                step=".01"
                value={opt[k]}
                onChange={(e) => {
                  opt[k] = +e.target.value;
                  update();
                }}
              />
            </label>
          ))}
          <label>
            Camera
            <select
              defaultValue=""
              onChange={(e) => focus.current(+e.target.value)}
            >
              <option disabled value="">
                Choose view
              </option>
              {[
                "Island",
                "House",
                "Balcony",
                "Garden",
                "Lantern",
                "Bridge",
              ].map((s, i) => (
                <option value={i} key={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>Graphics quality</label>
          <div className="quality">
            {["Low", "High", "Ultra"].map((s, i) => (
              <button
                key={s}
                aria-pressed={opt.q === i}
                onClick={() => {
                  opt.q = i;
                  update();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </aside>
      )}
      {section && (
        <article key={section} aria-live="polite">
          <div className="row">
            <div className="eyebrow">
              <Flower />
              Afterxtra
            </div>
            {button("Close", <X />, () => open(""))}
          </div>
          <h1>{section}</h1>
          {section === "Work" ? (
            <>
              <h2>Pocket World</h2>
              <p>
                An interactive miniature built with procedural geometry, light
                and sound. Explore the house at sunset, at midnight, in rain, or
                under a blanket of snow.
              </p>
              <small>Placeholder · Next project</small>
            </>
          ) : section === "About" ? (
            <>
              <h2>A little world of my own.</h2>
              <p>
                This garden is home to AFTERXTRA. Every roof tile, flower and
                ripple is drawn in real time.
              </p>
              <small>Placeholder · Artist name and biography</small>
            </>
          ) : section === "Contact" ? (
            <>
              <h2>Get in touch</h2>
              <p>hello@example.com</p>
              <small>Placeholder · Contact address</small>
            </>
          ) : (
            <>
              <h2>Weather studies</h2>
              <p>
                Watch the garden change as rain moves in or snow settles on the
                rooftops.
              </p>
              {!fallback && (
                <div className="quality">
                  {[2, 3].map((i) => (
                    <button
                      key={i}
                      onClick={() => {
                        theme(i);
                        open("");
                      }}
                    >
                      {themes[i]}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </article>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
