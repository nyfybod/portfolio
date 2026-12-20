import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { products, setupShop } from './shop.js'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'power3.out' })
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const select = selector => document.querySelector(selector)
const hero = select('.hero')
const slides = gsap.utils.toArray('.slide')
const feature = select('.feature-link')
let current = 0

setupShop()

function changeSlide(step) {
  current = (current + step + slides.length) % slides.length
  const next = slides[current]
  const product = products[current]
  const duration = motion.matches ? 0 : .68
  gsap.to(slides, {
    opacity: i => i === current ? 1 : 0,
    ease: 'power2.inOut', overwrite: true, duration
  })
  gsap.fromTo(next.querySelector('.photo img'), { scale: 1.075, transformOrigin: '68% 60%' },
    { scale: 1, duration: duration * 1.65, overwrite: true })
  gsap.to('.track span', { xPercent: current * 100, duration, overwrite: true })
  select('.current').textContent = String(current + 1).padStart(2, '0')
  feature.querySelector('span').textContent = product.name
  feature.dataset.product = product.id
  gsap.fromTo([feature.querySelector('span'), '.current'], { opacity: 0, y: 5 },
    { opacity: 1, y: 0, duration: duration * .7, overwrite: true })
}

hero.querySelectorAll('[data-slide]').forEach(button => {
  button.addEventListener('click', () => changeSlide(Number(button.dataset.slide)))
})
hero.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') changeSlide(-1)
  if (event.key === 'ArrowRight') changeSlide(1)
})
let start
hero.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null
}, { passive: true })
hero.addEventListener('touchend', event => {
  if (!start) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY) * 1.6)) {
    changeSlide(dx < 0 ? 1 : -1)
  }
  start = null
}, { passive: true })

// Keep the catalogue scrollable by touch, trackpad and keyboard.
const carousel = select('.products')
const prev = select('[data-scroll="-1"]')
const next = select('[data-scroll="1"]')
function updateControls() {
  prev.disabled = carousel.scrollLeft < 2
  next.disabled = carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth - 2
}
for (const button of [prev, next]) {
  button.addEventListener('click', () => {
    const distance = carousel.children[1].offsetLeft - carousel.children[0].offsetLeft
    carousel.scrollBy({ left: Number(button.dataset.scroll) * distance, behavior: motion.matches ? 'instant' : 'smooth' })
  })
}
carousel.addEventListener('scroll', updateControls, { passive: true })
new ResizeObserver(updateControls).observe(carousel)

const header = select('.header')
const links = document.querySelectorAll('.navigation a')
ScrollTrigger.create({
  trigger: hero, start: 'top -56', end: 'max',
  onUpdate: self => header.classList.toggle('compact', self.progress > 0),
  onRefresh: () => header.classList.toggle('compact', window.scrollY > 56)
})
links.forEach(link => {
  ScrollTrigger.create({
    trigger: link.hash, start: 'top 42%', end: 'bottom 42%',
    onToggle: self => {
      if (self.isActive) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  })
})

// Scroll-driven depth and staggered reveals keep native scrolling and anchor links intact.
const mm = gsap.matchMedia()
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const opening = gsap.timeline()
  opening.fromTo('.hero-copy h1 span, .hero-copy p, .hero-copy .pill',
    { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: .075, duration: .8, clearProps: 'transform,opacity' })
    .fromTo('.hero-bottom', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .8 }, .24)
    .fromTo('.peony img', { scale: 1.055 }, { scale: 1, transformOrigin: '70% 65%', duration: 1.55 }, 0)

  const heroExit = gsap.timeline({ defaults: { ease: 'none' },
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .6 } })
  heroExit.to('.visuals', { scale: 1.09, transformOrigin: '75% 48%', yPercent: 19, duration: 1 }, 0)
    .to('.hero-copy', { yPercent: -10, opacity: .15, duration: .83 }, .17)

  function reveal(elements, trigger, stagger = .09) {
    gsap.from(elements, { y: 38, opacity: 0, duration: 1, stagger, clearProps: 'transform,opacity',
      scrollTrigger: { trigger, start: 'top 91%', once: true } })
  }

  reveal('.collection-heading', '.collection-heading')
  reveal('.product', '.products', .12)
  reveal('.about-copy > *', '.about-copy', .13)
  reveal('.delivery-info h2, .questions details', '.delivery-info')
  reveal('.contact-copy > *', '.contact-copy', .13)

  gsap.fromTo('.about .backdrop', { scale: 1.18, yPercent: -6 }, {
    scale: 1.12, yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: .8 }
  })
  gsap.fromTo('.delivery-photo img', { scale: 1.16 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.delivery', start: 'top bottom', end: 'center center', scrub: .7 }
  })
  gsap.fromTo('.contacts .backdrop', { scale: 1.27, rotation: -5 }, {
    scale: 1, rotation: 0, ease: 'power2.out',
    scrollTrigger: { trigger: '.contacts', start: 'top bottom', end: 'bottom bottom', scrub: .75 }
  })
})
document.querySelectorAll('details').forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open && !motion.matches) {
      gsap.fromTo(item.querySelector('p'), { y: -7, opacity: 0 }, { y: 0, opacity: 1, duration: .4 })
    }
    ScrollTrigger.refresh()
  })
})
document.fonts.ready.then(() => ScrollTrigger.refresh())
