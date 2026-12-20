import { mkdirSync } from "node:fs";
mkdirSync("scratch", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(45000);
  let errors = [];
  p.on("pageerror", (m) => errors.push(m.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("request", (r) => {
    if (r.resourceType() !== "document" && !r.url().startsWith("data:"))
      errors.push(r.url().slice(0, 100));
  });
  await p.context().setOffline(true);
  await p.route("http://localhost/Moscow-Lounge.html", (r) =>
    r.fulfill({
      path: "Moscow-Lounge.html",
      contentType: "text/html; charset=utf-8",
    }),
  );
  await p.goto("http://localhost/Moscow-Lounge.html");
  await p.waitForTimeout(1000);
  console.log(
    "offline",
    errors.slice(0, 5),
    await p.title(),
    await p.locator(".card").count(),
  );
  assert.equal(await p.locator(".card").count(), 24);
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(300);
    await p.screenshot({ path: "scratch/final" + width + ".png" });
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
  }
  assert.deepEqual(errors, []);
  await p.getByRole("button", { name: "3D-вид", exact: true }).click();
  await p.locator(".cameras>button").click();
  await p.getByRole("button", { name: "Прогулка", exact: true }).click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: "scratch/mobile3d.png" });
  console.log("errors", errors.slice(0, 5));
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
