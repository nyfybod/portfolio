import { mountGlass } from './glass.js';
import { labelStock } from './sticker.js';
import { experience, recipe, mapView } from './experience.js';
import { soundtrack } from './sound.js';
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
const guest = $('#guest'),
  pager = $('.journey'),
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

// Keep keyboard panning separate from the scroll track that drives the 3D scene.
if (navigator.maxTouchPoints) {
  const visual = window.visualViewport;
  const heading = $('.intro h1');
  const body = document.body;
  let height, width, releaseTimer;

  const dismissKeyboard = () => guest.blur();

  function fitKeyboard() {
    if (innerWidth !== width) {
      body.style.removeProperty('--stage');
      heading.style.top = '';
    }
    const view = visual && visual.scale <= 1.01 ? visual : null;
    pager.style.setProperty('--visible-height', (view?.height ?? innerHeight) + 'px');
    topbar.style.top = viewport.style.top = (view?.offsetTop ?? 0) + 'px';
  }

  function releaseStage() {
    clearTimeout(releaseTimer);
    window.removeEventListener('resize', checkHeight);
    body.style.removeProperty('--stage');
    if (height !== viewport.clientHeight) {
      resize();
      ScrollTrigger.refresh();
    }
  }

  function checkHeight() {
    if (innerHeight >= height || innerWidth !== width) releaseStage();
  }

  guest.addEventListener('focus', () => {
    clearTimeout(releaseTimer);
    window.removeEventListener('resize', checkHeight);
    gsap.killTweensOf(window);
    height = viewport.clientHeight;
    width = innerWidth;
    heading.style.top = getComputedStyle(heading).top;
    body.style.setProperty('--stage', height + 'px');
    body.classList.add('typing-name');
    fitKeyboard();
    ScrollTrigger.update();
    ScrollTrigger.getById('journey')?.getTween()?.progress?.(1);
    visual?.addEventListener('resize', fitKeyboard);
    visual?.addEventListener('scroll', fitKeyboard);
    window.addEventListener('resize', fitKeyboard);
    window.addEventListener('wheel', dismissKeyboard, { passive: true });
  });

  // Moving the row on mousedown would put the tap outside the button by mouseup.
  pager.addEventListener('mousedown', (event) => {
    if (document.activeElement === guest && event.target.closest('.step, .play')) event.preventDefault();
  });

  guest.addEventListener('blur', () => {
    visual?.removeEventListener('resize', fitKeyboard);
    visual?.removeEventListener('scroll', fitKeyboard);
    window.removeEventListener('resize', fitKeyboard);
    window.removeEventListener('wheel', dismissKeyboard);
    body.classList.remove('typing-name');
    heading.style.top = '';
    pager.style.removeProperty('--visible-height');
    topbar.style.top = viewport.style.top = '';
    // Some WebViews shrink the layout too. Keep the original chapter height
    // until the keyboard closes so Enter still scrolls one whole chapter.
    if (innerHeight < height && innerWidth === width) {
      window.addEventListener('resize', checkHeight);
      releaseTimer = setTimeout(releaseStage, 700);
    } else releaseStage();
  });
}

function go(index) {
  guest.blur();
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
  const labeling = idx === 6 && state.t >= 4.5 && state.t < 5.55;
  gsap.to(window, {
    duration: labeling ? 2.92 : 0.98 + Math.min(1.35, 0.27 * Math.abs(state.t - idx)),
    scrollTo: { y: target, autoKill: true },
    ease: labeling ? 'sine.inOut' : 'power2.inOut',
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
  if ($('dialog[open]') || e.target.matches('input')) return;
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

let lettering;
function setChapter(index) {
  if (active === 5 && index !== 5) ui.leave();
  if (index !== 0 && document.activeElement === guest) guest.blur();
  if (index !== 5 && document.activeElement === $('#signature')) $('#signature').blur();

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
  if (index === 0) requestAnimationFrame(() => lettering?.());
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
  guest.blur();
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
    ScrollTrigger.getById('journey')?.getTween()?.progress?.(1);
    state.t = 0;
  }
  if (recipe.building) ui.edit(false);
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
        duration: Math.max(0.5, (n - pos) * (n === 6 ? 4.8 : 2.72)),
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
    if (document.activeElement === guest && !pager.contains(ev.target)) guest.blur();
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
  const passage = s(3.14, 3.405, t) * (1 - s(3.575, 3.87, t));
  const closeUp = Math.max(
    passage,
    s(2.13, 2.32, t) * (1 - s(2.57, 2.88, t)),
    s(4.09, 4.27, t) * (1 - s(4.35, 4.72, t)),
  );
  $('.scenery').style.setProperty('--passage', passage);
  topbar.style.setProperty('--closeup', closeUp);
  ui.title(t);
  audio(t);
  layers.forEach((el, i) => {
    if (i === 0) return;
    el.style.opacity =
      t <= i ? s(i - 0.91, i - 0.08, t) : i === 5 ? 1 - s(5.1, 5.95, t) : 1 - s(i + 0.92, i + 1, t);
    el.style.visibility = Math.abs(i - t) < 1 ? 'visible' : 'hidden';
  });
  $('.lens').style.opacity = 1 - s(0.01, 0.38, t);
  const sky = layers[0];
  sky.style.setProperty('--closing', t > 3 ? 1 : 0);
  // Keep the defocused skyline on a single composited layer for the handoff.
  sky.style.filter = t > 3 ? 'blur(.47vw)' : '';
  sky.style.transform = t > 3 ? 'scale(1.04)' : 'scale(' + (1 + 0.125 * s(0, 1, t)) + ')';
  sky.style.opacity = 1 - s(0.86, 1, t) + s(5, 5.15, t);
  stories.forEach((el, i) => {
    const delta = t - i,
      alpha =
        i === 5 && delta > 0
          ? 1 - s(0.006, 0.128, delta)
          : i === 6
            ? s(5.742, 5.935, t)
            : 1 - s(0.158, [2, 4].includes(i) && delta > 0 ? 0.257 : 0.427, Math.abs(delta));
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
  const d = Math.min(devicePixelRatio, 2, Math.sqrt(1650000 / (w * h))) * quality;
  if (renderApp) renderApp.resize(w, h, d);
  lastT = -1;
}
const stills = $('#stills');
const portrait = matchMedia('(max-aspect-ratio: 19/20)');
let lastSignature, stock, sheet, finalSheet, compactFrame;
// The printed stock uses the same coordinate system as the two fallback renders.
function labelFrame(canvas, final, progress) {
  const mobile = portrait.matches;
  const [x, y, angle, width] = mobile
    ? final
      ? [266, 325, -0.018, 192]
      : [278, 352, 0.114, 222]
    : final
      ? [980, 280, -0.018, 251]
      : [972, 366, 0.114, 280];
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (progress <= 0) return;
  const flight = 1 - s(0.08, 0.72, progress);
  const seal = s(0.59, 1, progress);
  ctx.save();
  ctx.translate(x - flight * width * 0.85, y - flight * width * 0.75);
  ctx.rotate(angle - 0.43 * flight);
  ctx.globalAlpha = s(0, 0.27, progress);
  ctx.shadowColor = '#210d05b0';
  ctx.shadowBlur = 6 + flight * 18;
  ctx.shadowOffsetY = 3 + flight * 13;
  const w = width * (1 + 0.18 * (1 - seal)),
    h = width * 0.34;
  ctx.drawImage(stock, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function signFrames(t) {
  if (t < 4.2) return;
  const mobile = portrait.matches;
  const key = (mobile ? 'm' : 'd') + recipe.name;
  if (key !== lastSignature) {
    lastSignature = key;
    stock = labelStock(recipe.name);
    for (const canvas of [sheet, finalSheet]) {
      canvas.width = mobile ? 540 : 1360;
      canvas.height = mobile ? 1100 : 850;
    }
    labelFrame(finalSheet, true, 1);
  }
  if (t < 5.96) {
    compactFrame.style.opacity = s(5.03, 5.19, t);
    labelFrame(sheet, false, clamp((t - 5.06) / 0.415));
  }
}
function fallback() {
  document.body.dataset.ready = 'static';
  renderApp = null;
  $('#flat-drink').hidden = !recipe.building;
  canvas.hidden = true;
  stills.hidden = false;
  lastSignature = undefined;
  stills.replaceChildren(
    ...Array.from($('#frames').content.children, (frame) => {
      const holder = document.createElement('div');
      holder.append(frame.cloneNode(true));
      return holder;
    }),
  );
  sheet = document.createElement('canvas');
  finalSheet = document.createElement('canvas');
  compactFrame = $('#signed').content.firstElementChild.cloneNode(true);
  compactFrame.style.opacity = 0;
  stills.children[5].append(compactFrame, sheet);
  stills.children[6].append(finalSheet);
}
function draw(t, elapsed, drop = 1, x = 0, y = 0) {
  composition(t);
  if (renderApp) renderApp.render(t, elapsed, drop, x, y, pointer && !reduced.matches);
  else {
    signFrames(t);
    Array.from(stills.children).forEach((img, i) => (img.style.opacity = 1 - s(0.1, 0.9, Math.abs(t - i))));
    if (t >= 5) {
      const cross = s(5.49, 5.945, t);
      stills.children[5].style.opacity = 1 - cross;
      stills.children[6].style.opacity = cross;
    }
    if (recipe.building) stills.children[5].style.opacity = 0;
  }
}
function frame() {
  if (document.hidden || $('dialog[open]') || topbar.classList.contains('nav-open')) return;
  const now = performance.now(),
    dt = (now - clockStart) / 1000;
  const t = reduced.matches ? Math.round(state.t) : state.t;
  const moving = Math.abs(lastT - t) > 0.00015 || state.entrance < 1;
  if (!moving && (now - lastDraw < 1000 / 32 || reduced.matches || !renderApp)) return;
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
let pointer = false;
document.addEventListener('pointerleave', () => {
  pointer = false;
  tx = ty = 0;
});
window.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'touch') {
    pointer = true;
    tx = (2 * ev.clientX) / innerWidth - 1;
    ty = 1 - (2 * ev.clientY) / innerHeight;
  }
});
window.addEventListener('resize', resize);
reduced.addEventListener('change', () => {
  stopPlay();
  lastT = -1;
});
const audio = soundtrack($('#audio'));
const ui = experience({
  go,
  stopPlay,
  reduced,
  redraw() {
    lastT = -1;
    lastProgress = undefined;
  },
});
mapView();
async function start() {
  // Embed GPU texture sources so WebGL can also sample them on file:// URLs.
  for (const [id, src] of Object.entries({ steam, crema, latte, roastmap }))
    document.getElementById(id).src = src;
  const textures = await Promise.allSettled(all('#materials img').map((el) => el.decode()));
  await Promise.allSettled([document.fonts.ready, document.fonts.load('600 64px Caveat', 'Москва Anna')]);
  let gl;
  try {
    if (textures.every((item) => item.status === 'fulfilled'))
      gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const cpu = ext && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      if (cpu) quality = Math.min(0.6, 1 / devicePixelRatio);
      renderApp = world(canvas, gl);
    }
  } catch (err) {
    console.warn(err.message);
  }
  if (!renderApp) fallback();
  resize();
  state.t = clamp(scrollY / (document.documentElement.scrollHeight - innerHeight)) * 6;
  const controlled = new URLSearchParams(location.search).has('studio');
  if (!controlled && !reduced.matches && state.t < 0.01) {
    const hero = $('h1'),
      word = hero.textContent;
    hero.setAttribute('aria-label', word);
    hero.replaceChildren(
      ...Array.from(word, (c) => {
        const letter = document.createElement('span');
        letter.setAttribute('aria-hidden', 'true');
        letter.textContent = c;
        letter.className = 'letter';
        return letter;
      }),
    );
    gsap.from(hero.children, {
      duration: 0.66,
      delay: 0.1,
      stagger: 0.042,
      opacity: 0,
      yPercent: 22,
      ease: 'power3.out',
      onComplete: () => {
        hero.textContent = word;
        lettering?.();
      },
    });
  }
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
          // The last scene anchor stays stable even when a keyboard resizes the viewport.
          end: () => steps[steps.length - 1].offsetTop,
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
  lettering = mountGlass(!renderApp || quality < 1);
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      fallback();
      $('.hand').style.opacity = 0;
      $('.grip').style.opacity = 0;

      lastT = -1;
    },
    { once: true },
  );
}
start();
