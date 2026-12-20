import { mkdirSync } from "node:fs";
mkdirSync("scratch", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(45000);
  p.on("pageerror", console.log);
  await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
  const data = () =>
    p.evaluate(() =>
      JSON.parse(localStorage["ml-project-0"]).items.find((i) => i.k === 2),
    );
  const first = await data();
  console.log("first", first);
  await p.mouse.click(895, 435);
  await p.waitForTimeout(1000);
  console.log("selected in 3D", await p.locator("aside").allTextContents());
  await p.mouse.move(895, 435);
  await p.mouse.down();
  await p.mouse.move(920, 445);
  await p.mouse.up();
  await p.waitForTimeout(300);
  const moved = await data();
  console.log("3D moved", moved);
  await p.getByRole("button", { name: "2D-план", exact: true }).click();
  const point = await p.evaluate(() => {
    let svg = document.querySelector("#plan"),
      p = JSON.parse(localStorage["ml-project-0"]).items.find((i) => i.k === 2);
    let { x, y } = new DOMPoint(p.x * 100, p.z * 100).matrixTransform(
      svg.getScreenCTM(),
    );
    return { x, y };
  });
  await p.mouse.move(point.x, point.y);
  await p.mouse.down();
  await p.mouse.move(point.x + 55, point.y);
  await p.mouse.up();
  await p.waitForTimeout(300);
  console.log("2D moved", await data());
  assert.notDeepEqual(await data(), moved);
  await p.keyboard.press("Control+z");
  await p.waitForTimeout(200);
  assert.deepEqual(await data(), moved);
  assert.notDeepEqual(moved, first);
  console.log("drag passed");
} finally {
  await b.close();
}
