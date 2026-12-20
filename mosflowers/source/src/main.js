import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { products, setupShop } from './shop.js'
import { setupStories } from './stories.js'
import { setupGlass } from './glass.js'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'power3.out' })
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const select = selector => document.querySelector(selector)
const hero = select('.hero')
const slides = gsap.utils.toArray('.slide')
const feature = select('.feature-link')
let current = 0

setupShop()
setupStories(motion)
setupGlass(motion)

function changeSlide(step) {
  current = (current + step + slides.length) % slides.length
  const next = slides[current]
  const product = products.find(item => next.classList.contains(item.id))
  const duration = motion.matches ? 0 : .68
  gsap.to(slides, {
    opacity: i => i === current ? 1 : 0,
    ease: 'power2.inOut', overwrite: true, duration
  })
  gsap.fromTo(next.querySelector('.photo img'), { scale: 1.075, transformOrigin: '68% 60%' },
    { scale: 1, duration: duration * 1.65, overwrite: true })
  gsap.to('.track span', { xPercent: current * 100, duration, overwrite: true })
  gsap.to('.petals', { opacity: current === 0 ? 1 : 0, duration: duration * .75, overwrite: 'auto' })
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
function setupRail(rail, buttons, indicator) {
  const [prev,next] = document.querySelectorAll(buttons)
  function refresh() {
    const remaining = rail.scrollWidth - rail.clientWidth
    prev.disabled = rail.scrollLeft < 2
    next.disabled = rail.scrollLeft >= remaining - 2
    if (indicator) {
      const ratio = rail.clientWidth / rail.scrollWidth
      indicator.style.width = ratio * 100 + '%'
      indicator.style.transform = 'translateX(' + rail.scrollLeft / rail.clientWidth * 100 + '%)'
    }
  }
  function page(direction) {
    const distance = rail.children[1].offsetLeft - rail.children[0].offsetLeft
    const count = Math.max(1, Math.round(rail.clientWidth / distance))
    rail.scrollBy({ left: direction * count * distance, behavior: motion.matches ? 'instant' : 'smooth' })
  }
  prev.addEventListener('click', () => page(-1))
  next.addEventListener('click', () => page(1))
  rail.addEventListener('scroll', refresh, { passive: true })
  rail.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const nextItem = event.key === 'ArrowLeft' ? event.target.previousElementSibling : event.target.nextElementSibling
    nextItem?.focus({ preventScroll: true })
    nextItem?.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' })
  })
  new ResizeObserver(refresh).observe(rail)
}
setupRail(select('.products'), '[data-scroll]', select('.collection-progress span'))
setupRail(select('.reviews-list'), '[data-browse]')

const header = select('.header')
const links = document.querySelectorAll('.navigation a')
const darkSections = document.querySelectorAll('.about,.reviews')
function updateHeader() {
  header.classList.toggle('compact', window.scrollY > 56)
  header.classList.toggle('dark', Array.from(darkSections).some(section => {
    const { top, bottom } = section.getBoundingClientRect()
    return top <= 32 && bottom > 32
  }))
}
ScrollTrigger.create({
  trigger: hero, start: 'top -56', end: 'max',
  onUpdate: updateHeader, onRefresh: updateHeader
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
  opening.fromTo('.hero-copy h1 span', { yPercent: 40, opacity: 0, clipPath: 'inset(-10% -10% 50%)' },
    { yPercent: 0, opacity: 1, clipPath: 'inset(-20% -10% -25%)', stagger: .1, duration: .95, clearProps: 'all' })
    .fromTo('.hero-copy p, .hero-copy .pill',
    { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: .85, clearProps: 'transform,opacity' }, .17)
    .fromTo('.hero-bottom', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .8 }, .24)
    .fromTo('.peony img', { scale: 1.055 }, { scale: 1, transformOrigin: '70% 65%', duration: 1.55 }, 0)
    .from('.drift', { opacity: 0, y: -45, duration: 1.6, stagger: .12 }, .18)

  const sway = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
    .to('.drift-near', { xPercent: 20, yPercent: 39, rotation: 28, duration: 7 }, 0)
    .to('.drift-far', { xPercent: -34, yPercent: -32, rotation: -22, duration: 6.7 }, 0)
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top',
    onLeave: () => sway.pause(), onEnterBack: () => sway.resume() })

  const heroExit = gsap.timeline({ defaults: { ease: 'none' },
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .6 } })
  heroExit.to('.visuals', { scale: 1.09, transformOrigin: '75% 48%', yPercent: 19, duration: 1 }, 0)
    .to('.hero-copy', { yPercent: -10, opacity: .15, duration: .83 }, .17)
    .to('.petals', { yPercent: 42, rotation: -16, scale: 1.28, duration: 1 }, 0)

  function reveal(elements, trigger, stagger = .09) {
    gsap.from(elements, { y: 38, opacity: 0, duration: 1, stagger, clearProps: 'transform,opacity',
      scrollTrigger: { trigger, start: 'top 91%', once: true } })
  }

  reveal('.collection-heading', '.collection-heading')
  reveal('.product', '.products', .075)
  reveal('.review-heading', '.review-heading')
  reveal('.cover', '.reviews-list', .1)
  const rail = select('.products')
  const updateCards = () => {
    const middle = rail.getBoundingClientRect().left + rail.clientWidth / 2
    for (const card of rail.children) {
      const box = card.getBoundingClientRect()
      const offset = (box.left + box.width / 2 - middle) / rail.clientWidth
      card.style.setProperty('--shift', gsap.utils.clamp(-.5,.5,offset)*-2.2 + '%')
    }
  }
  rail.addEventListener('scroll', updateCards, { passive: true })
  updateCards()
  reveal('.about-copy > *', '.about-copy', .13)
  reveal('.delivery-info h2, .questions details', '.delivery-info')
  reveal('.contact-copy > *', '.contact-copy', .13)

  gsap.fromTo('.about .backdrop', { scale: 1.18, yPercent: -6 }, {
    scale: 1.12, yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: .8 }
  })
  gsap.fromTo('.about', { clipPath: 'inset(5% 5.55% 0% round 42px)' }, {
    clipPath: 'inset(0% 0% 0% round 0px)', ease:'power2.out',
    scrollTrigger: { trigger: '.about', start: 'top 95%', end: 'top 12%', scrub: .5 } })
  gsap.fromTo('.delivery-photo img', { scale: 1.16 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.delivery', start: 'top bottom', end: 'center center', scrub: .7 }
  })
  gsap.fromTo('.contacts .backdrop', { scale: 1.27, rotation: -5 }, {
    scale: 1, rotation: 0, ease: 'power2.out',
    scrollTrigger: { trigger: '.contacts', start: 'top bottom', end: 'bottom bottom', scrub: .75 }
  })
  return () => {
    rail.removeEventListener('scroll',updateCards)
    for (const card of rail.children) card.style.removeProperty('--shift')
  }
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
