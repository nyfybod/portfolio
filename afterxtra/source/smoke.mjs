import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await b.newPage({ viewport: { width: 840, height: 600 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(-600));
});
await p.goto("http://localhost:5173");
await p.waitForSelector("nav");
const act = async (name) =>
  p.getByRole("button", { name, exact: true }).evaluate((e) => e.click());
await act("Settings");
await act("Low");
await act("Close settings");
await act("Winter Silence");
await p.waitForSelector("canvas.ready", { timeout: 60000 });
await p.waitForFunction(
  () => document.querySelector(".title").textContent === "Winter Silence",
);
await p.waitForTimeout(3000);
await p.screenshot({ path: "/tmp/winter.png", timeout: 60000 });
for (let name of ["Work", "About", "Experiments", "Contact"]) {
  await act(name);
  await p.waitForSelector("article");
  await act("Close");
}
for (let name of [
  "Auto rotate",
  "Reset camera",
  "Rainy Dreams",
  "Midnight",
  "Sound Off",
  "Sound On",
])
  await act(name);
await p.evaluate(() => {
  let el = document.querySelector("canvas");
  for (let [type, x] of [
    ["pointerdown", 360],
    ["pointermove", 500],
    ["pointerup", 500],
  ]) {
    if (type === "pointerdown") el.setPointerCapture = () => {};
    el.dispatchEvent(
      new PointerEvent(type, { clientX: x, clientY: 280, pointerId: 42 }),
    );
  }
  el.dispatchEvent(new WheelEvent("wheel", { deltaY: -100 }));
});
await act("Reset camera");
await b.close();
if (errors.length) throw Error(errors.join("\n"));
