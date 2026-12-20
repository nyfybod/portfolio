import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

// Vite has already built the site. Embed its local assets for offline viewing.
const read = file => readFileSync('dist/' + file, 'utf8')
function dataUrl(path) {
  const mime = path.endsWith('woff2') ? 'font/woff2' : path.endsWith('svg') ? 'image/svg+xml' : 'image/webp'
  return `data:${mime};base64,${readFileSync('dist/' + path).toString('base64')}`
}
const output = read('/index.html')
  .replace(/<link rel="preload"[^>]+>/, '')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, path) => `<style>${read(path)}</style>`)
  .replace(/<script [^>]*src="([^"]+)"[^>]*><\/script>/, (_, path) =>
    `<script type="module">${read(path).replaceAll('</script>', '<\\/script>')}</script>`)
  .replace(/\.\/[\w-]+\.woff2/g, file => dataUrl('assets/' + file))
  .replace(/(?:\.\/)?(?:images\/[\w-]+\.webp|flower\.svg)/g, dataUrl)
  .replace('</html>', () => `<!-- Inter font license\n${read('/Inter-LICENSE.txt')}\n-->\n</html>`)
mkdirSync('shared', { recursive: true })
writeFileSync('shared/MosFlowers.html', output)
