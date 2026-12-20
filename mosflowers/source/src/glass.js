import { gsap } from 'gsap'

// A capsule is a line segment swept by a circle. Red and green encode the
// sampling offset toward the nearest point of that segment along the glass lip.
function lensMap(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const map = ctx.createImageData(width, height)
  const radius = height / 2
  const rim = Math.min(9, radius * .34)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + .5
      const dx = Math.min(width - radius, Math.max(radius, px)) - px
      const dy = radius - y - .5
      const distance = Math.hypot(dx, dy)
      const depth = Math.max(0, Math.min(1, (radius - distance) / rim))
      const weight = 123 * (1 - depth) ** 2 / (distance || 1)
      const i = (y * width + x) * 4
      map.data[i] = 127.5 + dx * weight
      map.data[i + 1] = 127.5 + dy * weight
      map.data[i + 2] = 128
      map.data[i + 3] = 255
    }
  }
  ctx.putImageData(map, 0, 0)
  return canvas.toDataURL()
}

function mountLens(button, width, height) {
  const id = 'mf-lens-' + width + '-' + height
  const definitions = document.getElementById('lenses')
  if (!document.getElementById(id)) {
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
    filter.id = id
    for (const [name, value] of Object.entries({
      x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB'
    })) filter.setAttribute(name, value)
    filter.innerHTML = `<feImage href="${lensMap(width,height)}" width="100%" height="100%"
      preserveAspectRatio="none" result="lens"/>
      <feDisplacementMap in="SourceGraphic" in2="lens" scale="${Math.min(26,height*.46)}"
      xChannelSelector="R" yChannelSelector="G"/>`
    definitions.appendChild(filter)
  }
  button.style.setProperty('--refract', 'url(#' + id + ')')
}

export function setupGlass(motion) {
  // Native blur, edge lighting and highlights remain available on WebKit/Gecko.
  const svgBackdrop = CSS.supports('backdrop-filter', 'url("#lens")') && !!window.chrome
  const targets = '.circle, .pill, .feature-link, .bag, .menu, .navigation'
  const queued = new Map()
  let resizeTimer
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) {
      if (target.offsetWidth && target.offsetHeight) queued.set(target,[target.offsetWidth,target.offsetHeight])
    }
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      for (const [button, size] of queued) {
        if (button.isConnected) mountLens(button, ...size)
      }
      queued.clear()
      const used = new Set([...document.querySelectorAll('.liquid')].map(button => button.style.getPropertyValue('--refract')))
      for (const lens of document.querySelectorAll('#lenses filter')) {
        if (!used.has('url(#' + lens.id + ')')) lens.remove()
      }
    }, 90)
  })

  function setup(button) {
    button.classList.add('liquid')
    if (svgBackdrop) resize.observe(button)
    button.addEventListener('pointermove', event => {
      if (motion.matches || event.pointerType !== 'mouse') return
      const box = button.getBoundingClientRect()
      button.style.setProperty('--shine', ((event.clientX - box.left) / box.width * 100) + '%')
      button.style.setProperty('--sun', ((event.clientY - box.top) / box.height * 100) + '%')
    })
    button.addEventListener('pointerleave', () => {
      button.style.removeProperty('--shine')
      button.style.removeProperty('--sun')
    })
    if (!button.matches('button,a')) return
    button.addEventListener('pointerdown', () => {
      if (motion.matches) return
      gsap.fromTo(button, { scaleX: .965, scaleY: .91 },
        { scaleX: 1, scaleY: 1, duration: .65, ease: 'elastic.out(1.15,.42)', overwrite: 'auto', clearProps:'transform' })
    })
  }
  document.querySelectorAll(targets).forEach(setup)
  const content = document.querySelector('.panel-content')
  new MutationObserver(records => {
    for (const mutation of records) {
      for (const node of mutation.removedNodes) {
        if (node.nodeType !== 1) continue
        resize.unobserve(node)
        node.querySelectorAll('.liquid').forEach(el => resize.unobserve(el))
      }
    }
    content.querySelectorAll(':is(.pill,.circle):not(.liquid)').forEach(setup)
  }).observe(content, {childList:true})
}
