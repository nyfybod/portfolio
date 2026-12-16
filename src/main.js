import steam from '../assets/steam.webp';
import crema from '../assets/crema.webp';
import latte from '../assets/latte.webp';
import roastmap from '../assets/roastmap.webp';
import { world } from './world.js';
import { s, clamp } from './core.js';
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const { gsap, ScrollTrigger, ScrollToPlugin } = window;
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const topbar = $('.topbar'),
  burger = $('.burger'),
  viewport = $('.viewport'),
  menu = $('#menu');
const steps = all('.track div'),
  stories = all('.scene'),
  layers = all('.scenery>*');
const pager = $('.journey'),
  dots = all('.chapters a'),
  step = $('.step');
let state = { t: 0, entrance: 1 },
  active = -1;

function navigation(on) {
  topbar.classList.toggle('nav-open', on);
  burger.setAttribute('aria-expanded', on);
  burger.setAttribute('aria-label', on ? 'Закрыть навигацию' : 'Открыть навигацию');
  $('main').inert = on;
  if (on) stopPlay();
  if (on) $('nav a').focus({ preventScroll: true });
}
burger.addEventListener('click', () => navigation(!topbar.classList.contains('nav-open')));
document.addEventListener('click', (e) => {
  if (topbar.classList.contains('nav-open') && !e.target.closest('nav, .burger')) navigation(false);
});
matchMedia('(max-width:820px)').addEventListener('change', () => navigation(false));

function go(index) {
  stopPlay();
  navigation(false);
  const idx = Math.min(6, Math.max(0, index));
  const target = steps[idx];
  const arrived = () => {
    if (location.hash !== '#' + target.id) history.replaceState(null, '', '#' + target.id);
  };
  gsap.killTweensOf(window);
  if (reduced.matches) {
    scrollTo(0, target.offsetTop);
    arrived();
    return;
  }
  gsap.to(window, {
    duration: 0.98 + Math.min(1.35, 0.27 * Math.abs(state.t - idx)),
    scrollTo: { y: target, autoKill: true },
    ease: 'power2.inOut',
    onComplete: arrived,
  });
}
all('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const i = steps.findIndex((el) => el.id === a.hash.slice(1));
    if (i >= 0) {
      e.preventDefault();
      go(i);
    }
  }),
);
document.addEventListener('keydown', (e) => {
  if ($('dialog[open]')) return;
  if (topbar.classList.contains('nav-open')) {
    if (e.key === 'Escape') {
      navigation(false);
      burger.focus();
    }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const keys = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, Home: -6, End: 6 };
  if (e.key in keys) {
    e.preventDefault();
    go(active + keys[e.key]);
  }
});

all('[data-modal]').forEach((button) =>
  button.addEventListener('click', () => {
    stopPlay();
    const d = document.getElementById(button.dataset.modal);
    if (topbar.classList.contains('nav-open')) {
      navigation(false);
      burger.focus({ preventScroll: true });
    }
    gsap.killTweensOf(window);
    d.showModal();
    if (!reduced.matches)
      gsap.fromTo(
        d,
        { opacity: 0, y: 22, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, ease: 'power2.out', duration: 0.33, overwrite: true },
      );
  }),
);
all('dialog').forEach((d) => {
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = (e) => {
    const r = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      d.close();
  };
});
const tabs = all('.methods button');
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      tabs.forEach((tab, k) => tab.setAttribute('aria-pressed', i === k));
      all('.recipes article').forEach((a, k) => (a.hidden = k !== i));
    }),
);
let drink = 0,
  swipe;
function select(which) {
  drink = (which + 3) % 3;
  menu.dataset.slide = drink;
  all('.dots button').forEach((b, i) => b.setAttribute('aria-pressed', drink === i));
  all('.drink-copy article').forEach((a, i) => (a.hidden = i !== drink));
  all('.drink-stage img').forEach((el, i) => (el.hidden = i !== drink));
  if (!reduced.matches)
    gsap.fromTo(
      '.drink-stage img:not([hidden]),.drink-copy',
      { opacity: 0, y: 13 },
      { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out', overwrite: true },
    );
}
$('.prev').onclick = () => select(drink - 1);
$('.next').onclick = () => select(drink + 1);
all('.dots button').forEach((b, i) => (b.onclick = () => select(i)));
menu.onkeydown = (e) => {
  if (e.key === 'ArrowRight') select(drink + 1);
  if (e.key === 'ArrowLeft') select(drink - 1);
};
menu.onpointerdown = (e) => (swipe = e.clientX);
menu.onpointercancel = () => (swipe = null);
menu.onpointerup = (e) => {
  if (swipe != null && Math.abs(e.clientX - swipe) > 42) select(drink + (e.clientX < swipe ? 1 : -1));
  swipe = null;
};

function setChapter(index) {
  active = index;
  if (!playback) playState(false);
  pager.classList.toggle('first', index === 0);
  step.href = '#' + steps[(index + 1) % 7].id;
  step.setAttribute('aria-label', index === 6 ? 'В начало' : 'Следующая сцена');
  step.classList.toggle('last', index === 6);
  $('.counter b').textContent = '0' + (index + 1);
  dots.forEach((d, i) =>
    i === index ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'),
  );
  stories.forEach((el, i) => {
    el.inert = i !== index;
    el.dataset.index = i;
  });
}

// A guided run drives the same scroll position as finger or wheel input.
const play = $('.play');
let playback = null;
function playState(on) {
  play.setAttribute('aria-pressed', String(on));
  play.setAttribute('aria-label', on ? 'Приостановить' : 'Смотреть все сцены');
  play.querySelector('span').textContent = on ? 'Пауза' : active === 6 ? 'Повторить' : 'Смотреть';
}
function stopPlay() {
  if (!playback) return;
  playback.kill();
  playback = null;
  playState(false);
  if (state.entrance < 1) gsap.to(state, { entrance: 1, duration: 0.36, ease: 'sine.out' });
}
function playAll() {
  if (playback) {
    stopPlay();
    return;
  }
  gsap.killTweensOf(window);
  let pos = state.t;
  if (pos > 5.99) {
    pos = 0;
    scrollTo(0, 0);
    ScrollTrigger.update();
    ScrollTrigger.getById('journey')?.getTween()?.progress(1);
    state.t = 0;
  }
  playState(true);
  playback = gsap.timeline({
    onComplete: () => {
      playback = null;
      playState(false);
    },
  });
  const travel = { v: pos };
  let delay = pos < 0.04 ? 1.15 : 0.15;
  if (pos < 0.02 && renderApp) {
    delay = 2.06;
    gsap.killTweensOf(state, 'entrance');
    playback.fromTo(state, { entrance: 0 }, { entrance: 1, duration: 1.55, ease: 'none' }, 0);
    delay -= 1.55;
  }
  for (let n = Math.floor(pos) + 1; n <= 6; n++) {
    playback.to(
      travel,
      {
        v: n,
        duration: Math.max(0.5, (n - pos) * (n === 6 ? 3.5 : 2.72)),
        ease: 'sine.inOut',
        onUpdate: () => {
          window.scrollTo(0, Math.round(travel.v * steps[1].offsetTop));
        },
      },
      '+=' + delay,
    );
    pos = n;
    delay = n === 4 ? 1.75 : 1.04;
  }
}
play.addEventListener('click', playAll);
addEventListener('wheel', stopPlay, { passive: true });
addEventListener(
  'touchstart',
  (ev) => {
    if (!ev.target.closest('.play')) stopPlay();
  },
  { passive: true },
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPlay();
});
let lastProgress;
function composition(t) {
  if (t === lastProgress) return;
  lastProgress = t;
  const index = Math.round(t);
  if (active !== index) setChapter(index);
  layers.forEach((el, i) => {
    if (i === 0) return;
    el.style.opacity =
      t <= i ? s(i - 0.91, i - 0.08, t) : i === 5 ? 1 - s(5.1, 5.95, t) : 1 - s(i + 0.92, i + 1, t);
    el.style.visibility = Math.abs(i - t) < 1 ? 'visible' : 'hidden';
  });
  $('.lens').style.opacity = 1 - s(0.01, 0.38, t);
  const sky = layers[0];
  sky.style.setProperty('--closing', s(5.2, 5.94, t));
  sky.style.filter = t > 5.2 ? `blur(${s(5.2, 5.95, t) * 0.47}vw)` : '';
  sky.style.transform = 'scale(' + (1 + 0.125 * s(0, 1, t) - 0.085 * s(5, 6, t)) + ')';
  sky.style.opacity = 1 - s(0.86, 1, t) + s(5, 5.15, t);
  stories.forEach((el, i) => {
    const delta = t - i,
      alpha = 1 - s(0.194, 0.497, Math.abs(delta));
    el.style.opacity = alpha;
    el.style.visibility = alpha > 0.002 ? 'visible' : 'hidden';
    if (alpha > 0.002) el.style.transform = 'translate3d(0,' + -delta * 15 + 'vh,0)';
  });
}
let renderApp,
  tm = 0,
  clockStart = performance.now(),
  lastDraw = 0,
  lastT = -1,
  quality = 1;
let mx = 0,
  my = 0,
  tx = 0,
  ty = 0;
const canvas = $('#world');
function resize() {
  const w = viewport.clientWidth,
    h = viewport.clientHeight;
  const d = Math.min(devicePixelRatio, 2, Math.sqrt(2450000 / (w * h))) * quality;
  if (renderApp) renderApp.resize(w, h, d);
  lastT = -1;
}
const stills = $('#stills');
function fallback() {
  renderApp = null;
  canvas.hidden = true;
  stills.hidden = false;
  stills.replaceChildren($('#frames').content.cloneNode(true));
}
function draw(t, elapsed, drop = 1, x = 0, y = 0) {
  composition(t);
  if (renderApp) renderApp.render(t, elapsed, drop, x, y);
  else
    Array.from(stills.children).forEach((img, i) => (img.style.opacity = 1 - s(0.1, 0.9, Math.abs(t - i))));
}
function frame() {
  if (document.hidden || $('dialog[open]') || topbar.classList.contains('nav-open')) return;
  const now = performance.now(),
    dt = (now - clockStart) / 1000;
  const t = reduced.matches ? Math.round(state.t) : state.t;
  const moving = Math.abs(lastT - t) > 0.00015 || state.entrance < 1;
  if (!moving && (now - lastDraw < 1000 / 32 || reduced.matches || t === 6 || !renderApp)) return;
  lastDraw = now;
  tm += Math.min(0.075, Math.max(0, dt));
  clockStart = now;
  mx += (tx - mx) * 0.092;
  my += (ty - my) * 0.092;
  draw(
    t,
    reduced.matches ? 0 : tm,
    reduced.matches ? 1 : state.entrance,
    reduced.matches ? 0 : mx,
    reduced.matches ? 0 : my,
  );
  lastT = t;
}
window.addEventListener('pointermove', (ev) => {
  if (ev.pointerType === 'mouse') {
    tx = (2 * ev.clientX) / innerWidth - 1;
    ty = 1 - (2 * ev.clientY) / innerHeight;
  }
});
window.addEventListener('resize', resize);
reduced.addEventListener('change', () => {
  stopPlay();
  lastT = -1;
});
async function start() {
  // Embed GPU texture sources so WebGL can also sample them on file:// URLs.
  for (const [id, src] of Object.entries({ steam, crema, latte, roastmap }))
    document.getElementById(id).src = src;
  await Promise.all([document.fonts.ready, ...all('#materials img').map((el) => el.decode())]);
  let gl;
  try {
    gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const cpu = ext && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      if (cpu) quality = 0.85;
      renderApp = world(canvas, gl);
    }
  } catch (err) {
    console.warn(err.message);
  }
  if (!renderApp) fallback();
  resize();
  state.t = clamp(scrollY / (document.documentElement.scrollHeight - innerHeight)) * 6;
  const controlled = new URLSearchParams(location.search).has('studio');
  if (!controlled) {
    if (!reduced.matches && state.t < 0.01 && renderApp) {
      state.entrance = 0;
      gsap.to(state, { entrance: 1, duration: 1.75, ease: 'none' });
    }
    gsap.fromTo(
      state,
      { t: 0 },
      {
        t: 6,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          id: 'journey',
          trigger: '.track',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reduced.matches ? true : 0.52,
          invalidateOnRefresh: true,
        },
      },
    );
    ScrollTrigger.refresh();
    gsap.ticker.add(frame);
  }
  draw(state.t, 0, state.entrance);
  window.addEventListener('pageshow', resize, { once: true });
  if (controlled)
    window.studio = {
      draw,
      resize,
      quality(q) {
        quality = q;
        resize();
      },
    };
  document.body.dataset.ready = renderApp ? '3d' : 'static';
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      fallback();
      $('.hand').style.opacity = 0;
      $('.grip').style.opacity = 0;
      $('.contact').style.opacity = 0;
      lastT = -1;
    },
    { once: true },
  );
}
start();
