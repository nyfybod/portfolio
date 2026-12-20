import { mkdirSync } from "node:fs";
mkdirSync("scratch", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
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
  let errors = [];
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("pageerror", (m) => errors.push(m.message));
  await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
  const click = (label) =>
    p.getByRole("button", { name: label, exact: true }).first().click();
  const data = () =>
    p.evaluate(() =>
      JSON.parse(localStorage["ml-project-" + localStorage["ml-active"]]),
    );
  const first = await data();
  await click("2D-план");
  await click("Фикус");
  let changed = await data();
  assert.equal(changed.items.length, first.items.length + 1);
  await click("Дублировать");
  assert.equal((await data()).items.length, first.items.length + 2);
  await click("Удалить");
  assert.equal((await data()).items.length, first.items.length + 1);
  await click("Отменить");
  assert.equal((await data()).items.length, first.items.length + 2);
  await click("Повторить");
  assert.equal((await data()).items.length, first.items.length + 1);
  await click("Солнечный лофт");
  await click("Открытый офис");
  assert.equal((await data()).preset, 3);
  await p.locator(".project>button").click();
  await click("Скандинавский лофт");
  assert.deepEqual((await data()).items, changed.items);
  console.log("catalog,history,projects ok");
  await click("Метры");
  await click("Футы");
  assert.match(await p.locator(".stats").innerText(), /фт/);
  await click("Футы");
  await click("Метры");
  await p.locator(".stats button").click();
  assert.ok((await p.locator(".dialog tr").count()) > 10);
  await p.keyboard.press("Escape");
  await p.pdf({ path: "scratch/check.pdf", format: "A4" });
  console.log("units, BOM ok");
  for (const [label, ext] of [
    ["Чертёж SVG", "svg"],
    ["Проект JSON", "json"],
    ["Рендер PNG", "png"],
  ]) {
    await click("Экспорт");
    const d = p.waitForEvent("download", { timeout: 90000 });
    await click(label);
    const dl = await d;
    await dl.saveAs("scratch/out." + ext);
    console.log(ext, (await fs.stat("scratch/out." + ext)).size);
  }
  await p.locator("input[type=file]").setInputFiles("scratch/out.json");
  await p.waitForTimeout(300);
  await click("Материалы");
  await p.locator(".swatch").nth(3).click();
  assert.equal((await data()).floor, 3);
  await click("Разделить");
  await p.locator("input[type=range]").focus();
  await p.keyboard.press("ArrowRight");
  assert.equal((await data()).hour, 14.75);
  await p.reload({ waitUntil: "networkidle" });
  assert.equal((await data()).hour, 14.75);
  await p.waitForTimeout(500);
  console.log("reload, lighting, finishes ok", errors);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
