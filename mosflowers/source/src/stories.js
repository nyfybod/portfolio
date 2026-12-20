import { gsap } from 'gsap'
import { products } from './shop.js'

// These four stories are fictional examples for the portfolio.
const reviews = [
  {
    id: 'peony', name: 'Алиса', photo: './images/story-peony.webp',
    title: 'Пионы на день рождения',
    quote: 'Пока шла от подъезда до машины, трижды спросили, откуда у меня такие пионы.'
  },
  {
    id: 'azure', name: 'Анна', photo: './images/story-azure.webp',
    title: 'По дороге на дачу',
    quote: 'Мама сама выращивает гортензии. Эти везла ей за город и всю дорогу любовалась.'
  },
  {
    id: 'calla', name: 'Мария', photo: './images/story-calla.webp',
    title: 'Первый букет в новой квартире',
    quote: 'У нас из мебели пока только стол. Поставила на него каллы, и сразу стало похоже на дом.'
  },
  {
    id: 'bordeaux', name: 'Михаил', photo: './images/story-bordeaux.webp',
    title: 'Ужин на двоих',
    quote: 'Попросил привезти цветы в ресторан до нашего прихода. Когда мы вошли, букет уже стоял на столе.'
  }
]

const icon = (id, style = '') => `<svg class="icon ${style}" aria-hidden="true"><use href="#${id}"/></svg>`

export function setupStories(motion) {
  const panel = document.querySelector('.reviews-list')
  const viewer = document.querySelector('.viewer')
  const feed = viewer.querySelector('.story-feed')
  const toggle = viewer.querySelector('.play-toggle')
  const progress = viewer.querySelector('.story-progress')
  const close = viewer.querySelector('.viewer-close')
  const duration = 9

  panel.innerHTML = reviews.map((item, index) => `
    <button class="cover" data-review="${index}" aria-haspopup="dialog" type="button">
      <span class="cover-image">
        <img src="${item.photo}" alt="" loading="lazy" decoding="async">
        <span class="circle">${icon('play')}</span>
        ${icon('expand', 'expand')}
      </span>
      <span class="cover-title">${item.name}</span>
      <span class="cover-caption">${item.title}</span>
    </button>`).join('')
  progress.innerHTML = reviews.map((item, index) => `
    <button type="button" aria-label="Отзыв ${index + 1}. ${item.name}" data-review="${index}"><span></span></button>`).join('')
  feed.innerHTML = reviews.map((item, index) => `
    <article class="story" aria-label="Отзыв ${index + 1} из ${reviews.length}">
      <img class="story-photo" src="${item.photo}" alt="${item.title}" loading="lazy" decoding="async">
      <div class="story-copy">
        <p class="story-author">${item.name}</p>
        <blockquote>«${item.quote}»</blockquote>
        <button type="button" class="feature-link" data-product="${item.id}" aria-haspopup="dialog">
          ${products.find(p => p.id === item.id).name} ${icon('arrow','diagonal')}
        </button>
      </div>
    </article>`).join('')

  const pages = Array.from(feed.children)
  let current = -1
  let playing = false
  let holding = false
  let timeline

  function syncPlay() {
    toggle.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести')
    toggle.querySelector('use').setAttribute('href', playing ? '#pause' : '#play')
    timeline?.paused(!playing || holding || document.hidden)
  }

  function activate(index) {
    if (index === current) return
    current = index
    timeline?.kill()
    pages.forEach((page, i) => {
      page.inert = i !== index
      const button = progress.children[i]
      if (i === index) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
      gsap.set(button.firstElementChild, { scaleX: i < index ? 1 : 0 })
    })
    const page = pages[index]
    const bar = progress.children[index].firstElementChild
    timeline = gsap.timeline({ paused: true, onComplete: () => {
      if (current < pages.length - 1) move(current + 1)
      else {
        playing = false
        syncPlay()
      }
    } })
    timeline.to(bar, { scaleX: 1, duration, ease: 'none' }, 0)
    if (!motion.matches) {
      timeline.fromTo(page.querySelector('img'), { scale: 1.02 }, { scale: 1.1, duration, ease: 'none' }, 0)
      gsap.fromTo(page.querySelector('.story-copy'), { y: 30, opacity: .2 },
        { y: 0, opacity: 1, duration: .65, overwrite: true })
    }
    syncPlay()
  }
  function move(index, instant = false) {
    index = (index + pages.length) % pages.length
    const skip = instant || motion.matches || Math.abs(index - current) > 1
    feed.scrollTo({ top: pages[index].offsetTop, behavior: skip ? 'instant' : 'smooth' })
    if (skip) activate(index)
  }
  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-review]')
    if (!button) return
    current = -1
    playing = !motion.matches
    holding = false
    viewer.showModal()
    move(Number(button.dataset.review), true)
  })
  feed.addEventListener('scroll', () => {
    if (!viewer.open || !feed.clientHeight) return
    const index = Math.round(feed.scrollTop / feed.clientHeight)
    activate(gsap.utils.clamp(0, pages.length - 1, index))
  }, { passive: true })
  feed.addEventListener('pointerdown', () => { holding = true; syncPlay() })
  function release() {
    if (holding) { holding = false; syncPlay() }
  }
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  document.addEventListener('visibilitychange', syncPlay)
  progress.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (button) move(Number(button.dataset.review))
  })
  viewer.querySelectorAll('[data-story-step]').forEach(button => {
    button.addEventListener('click', () => move(current + Number(button.dataset.storyStep)))
  })
  toggle.addEventListener('click', () => {
    playing = !playing
    if (playing && timeline.progress() === 1) move(0, true)
    syncPlay()
  })
  viewer.addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) {
      event.preventDefault()
      move(current + (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 1))
    } else if (event.code === 'Space' && !event.target.closest('button')) {
      event.preventDefault()
      toggle.click()
    }
  })
  viewer.addEventListener('click', event => {
    if (event.target.closest('[data-product]')) viewer.close()
  })
  close.addEventListener('click', () => viewer.close())
  viewer.addEventListener('close', () => {
    timeline?.kill()
    timeline = null
    holding = playing = false
  })
  motion.addEventListener('change', () => {
    if (motion.matches && viewer.open) { playing = false; syncPlay() }
  })
}
