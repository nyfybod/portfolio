import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
const dataUrl = (path) => {
  const mime = {
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
  }[extname(path)];
  return "data:" + mime + ";base64," + readFileSync(path).toString("base64");
};
const images = Object.fromEntries(
  readdirSync("dist", { recursive: true })
    .filter((file) => /\.(webp|svg)$/.test(file))
    .map((file) => ["./" + file, dataUrl("dist/" + file)]),
);
let html = readFileSync("dist/index.html", "utf8");
html = html
  .replace("./mark.svg", images["./mark.svg"])
  .replace(/<link[^>]*href="([^"]+\.css)"[^>]*>/, (_, path) => {
    const css = readFileSync("dist/" + path, "utf8").replace(
      /url\(\.\/([^)]+)\)/g,
      (_, name) => "url(" + dataUrl("dist/assets/" + name) + ")",
    );
    return "<style>" + css + "</style>";
  })
  .replace(/<script[^>]*src="([^"]+\.js)"[^>]*><\/script>/, (_, path) => {
    const js = readFileSync("dist/" + path, "utf8").replaceAll(
      "</script",
      "<\\/script",
    );
    return (
      '<script type="module">globalThis.offlineMedia=' +
      JSON.stringify(images) +
      ";\n" +
      js +
      "</script>"
    );
  });
const notice=readFileSync("dist/NOTICE.txt","utf8");
writeFileSync("Moscow-Lounge.html", html+"\n<!--\n"+notice.replaceAll("--","–")+"\n-->");
