const fs = require('fs');
const read = (f) => fs.readFileSync(f, 'utf8');
const type = { woff2: 'font/woff2', webp: 'image/webp', svg: 'image/svg+xml' };
function inline(path) {
  return 'data:' + type[path.split('.').pop()] + ';base64,' + fs.readFileSync(path).toString('base64');
}
const css = read('style.css').replace(
  /url\(['"]?([^)'"]+)['"]?\)/g,
  (_, path) => 'url("' + inline(path) + '")',
);
const endScripts = [];
let html = read('index.html')
  .replace(/ *<link rel="preload"[^>]+>\n/g, '')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + css + '\n</style>')
  .replace(/ *<script defer src="([^"]+)"><\/script>\n/g, (_, path) => {
    endScripts.push('<script>\n' + read(path) + '\n</script>');
    return '';
  })
  .replace(
    /(src|srcset|href)="(assets\/[^"]+|icon\.svg)"/g,
    (_, attr, path) => attr + '="' + inline(path) + '"',
  )
  .replace('</body>', () => endScripts.join('\n') + '\n</body>');
html = html.replace(
  '</head>',
  () => '<!--\n' + read('fonts/Inter-LICENSE.txt') + '\n' + read('licenses/three.txt') + '\n-->\n</head>',
);
fs.writeFileSync('../StarMoscow-Noir.html', html);
