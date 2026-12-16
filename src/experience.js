import { clamp } from './core.js';
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const root = document.documentElement;
export const recipe = { name: '', coffee: 0, milk: 0, syrup: 0, spin: 0, open: 0, building: false };
const options = [
  { key: 'coffee', label: 'Напиток', items: ['Капучино', 'Латте', 'Флэт уайт'], extra: [290, 320, 280] },
  { key: 'milk', label: 'Молоко', items: ['Обычное', 'Овсяное', 'Кокосовое'], extra: [0, 50, 50] },
  {
    key: 'syrup',
    label: 'Сироп',
    items: ['Без сиропа', 'Карамель', 'Ваниль', 'Вишня'],
    extra: [0, 30, 30, 30],
  },
];

function split(el, lines) {
  el.replaceChildren();
  lines.forEach((line, i) => {
    const row = document.createElement('span');
    row.setAttribute('aria-hidden', 'true');
    if (i === 0 && recipe.name && el.closest('.finish')) row.className = 'guest-line';
    if (i && !(i === 1 && recipe.name && el.closest('.finish'))) el.append(document.createElement('br'));
    for (const letter of Array.from(line)) {
      const c = document.createElement('span');
      c.textContent = letter;
      c.className = 'letter';
      row.append(c);
    }
    el.append(row);
  });
  el.setAttribute('aria-label', lines.join(' '));
}
export function experience({ go, redraw, stopPlay, reduced }) {
  const { gsap } = window;
  const name = $('#guest'),
    sign = $('#signature'),
    end = $('.finish'),
    theme = $('#light'),
    modes = $('#modes');
  const custom = $('.custom'),
    builder = $('#builder'),
    dial = $('#spin');
  const titles = all('.story h2');
  const chars = titles.map((e, i) => {
    if (i < 5) split(e, e.innerHTML.split(/<br\s*\/?>/));
    return [...e.querySelectorAll('.letter')];
  });
  function greeting() {
    const guest = recipe.name,
      daytime = root.dataset.theme === 'day';
    end.classList.toggle('has-name', !!guest);
    const lines = guest
      ? [guest + ',', 'ваш кофе', 'готов.']
      : daytime
        ? ['Хорошего', 'дня.']
        : ['Тёплого', 'вечера.'];
    split(titles.at(-1), lines);
    chars[5] = [...titles.at(-1).querySelectorAll('.letter')];
    if (guest) {
      const c = document.createElement('canvas').getContext('2d');
      c.font = '610 100px Inter, Arial';
      const limit = matchMedia('(max-aspect-ratio:19/20)').matches ? 83 : 38;
      end.style.setProperty('--name-limit', (limit * 100) / c.measureText(guest + ',').width + 'vw');
      c.font = '600 100px Caveat, Inter, sans-serif';
      $('#flat-drink').style.setProperty(
        '--ink-size',
        Math.min(14, 6350 / c.measureText(guest).width) + 'cqw',
      );
    }
  }
  function updateTheme() {
    window.syncStarTheme();
    const mode = root.dataset.mode || 'auto';
    const buttons = all('#modes button');
    buttons.forEach((b) => b.setAttribute('aria-pressed', mode === b.dataset.mode));
    const label =
      'Оформление · ' +
      (root.dataset.theme === 'day' ? 'день' : 'ночь') +
      (mode === 'auto' ? ' по Москве' : '');
    theme.setAttribute('aria-label', label);
    theme.title = label;
    greeting();
    redraw();
  }
  const toggle = (open) => {
    modes.hidden = !open;
    theme.setAttribute('aria-expanded', open);
  };
  theme.onclick = () => toggle(modes.hidden);
  all('#modes button').forEach(
    (b) =>
      (b.onclick = () => {
        root.dataset.mode = b.dataset.mode;
        try {
          localStorage.setItem('star.theme', b.dataset.mode);
        } catch {}
        updateTheme();
        toggle(false);
        theme.focus();
      }),
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modes.hidden) {
      toggle(false);
      theme.focus();
    }
  });
  for (const type of ['pointerdown', 'focusin'])
    document.addEventListener(type, (e) => {
      if (!e.target.closest('#light,#modes')) toggle(false);
    });
  setInterval(() => {
    if (!root.dataset.mode || root.dataset.mode === 'auto') updateTheme();
  }, 60000);
  updateTheme();
  window.addEventListener('resize', greeting);
  function updateName(input) {
    recipe.name = input.value
      .trim()
      .replace(/\s+/gu, ' ')
      .replace(/[\u202a-\u202e\u2066-\u2069]/g, '');
    if (input !== name) name.value = recipe.name;
    if (input !== sign) sign.value = recipe.name;
    greeting();
    refresh();
  }
  for (let input of [name, sign]) {
    input.oninput = () => updateName(input);
    input.onfocus = () => stopPlay();
    input.onblur = () => (input.value = recipe.name);
  }
  $('.personal').onsubmit = (e) => {
    e.preventDefault();
    name.blur();
    go(1);
  };
  sign.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sign.blur();
    }
  };
  function refresh() {
    const price = options.reduce((total, row) => total + row.extra[recipe[row.key]], 0);
    $('.total').textContent = [300, 350, 200][recipe.coffee] + ' мл · ' + price + ' ₽';
    options.forEach((row) =>
      all('[data-key="' + row.key + '"] button').forEach((btn, i) => {
        btn.setAttribute('aria-pressed', recipe[row.key] === i);
      }),
    );
    $('#flat-drink span').textContent = recipe.name;
    all('#flat-drink img').forEach((img, i) => {
      img.hidden = i !== Number(!!recipe.name);
      img.style.filter =
        'sepia(' + recipe.milk * 0.26 + ') hue-rotate(' + [-2, -16, 10, -33][recipe.syrup] + 'deg)';
    });
    $('#flat-drink').style.setProperty('--height', [1, 1.1, 0.82][recipe.coffee]);
    redraw();
  }
  for (const row of options) {
    const item = document.createElement('div');
    item.className = 'variant';
    item.dataset.key = row.key;
    item.innerHTML =
      '<b>' + row.label + '</b><div role="group" aria-label="' + row.label + '" class="opt"></div>';
    row.items.forEach((text, i) => {
      const b = document.createElement('button');
      b.textContent = text;
      b.onclick = () => {
        recipe[row.key] = i;
        refresh();
      };
      item.lastChild.append(b);
    });
    $('.variants').append(item);
  }
  refresh();
  function edit(open, focus = false) {
    recipe.building = open;
    custom.classList.toggle('editing', open);
    $('.customize').setAttribute('aria-expanded', open);
    builder.hidden = !open;
    $('#flat-drink').hidden = !open || document.body.dataset.ready !== 'static';
    gsap.to(recipe, {
      open: open ? 1 : 0,
      duration: reduced.matches ? 0 : 0.52,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onUpdate: redraw,
    });
    if (open) {
      stopPlay();
      resetSpin();
      if (focus) $('#builder .opt button[aria-pressed=true]').focus({ preventScroll: true });
    } else if (focus) $('.customize').focus({ preventScroll: true });
    redraw();
  }
  $('.customize').onclick = () => edit(true, true);
  $('.done').onclick = () => edit(false, true);
  $('.make-link').addEventListener('click', (e) => {
    if (!e.metaKey && !e.ctrlKey) edit(true);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && recipe.building && !$('dialog[open]')) edit(false, true);
  });
  let drag = null;
  function spin(rad) {
    recipe.spin = rad;
    dial.setAttribute('aria-valuenow', Math.round(((((rad * 180) / Math.PI) % 360) + 360) % 360));
    redraw();
  }
  function resetSpin() {
    gsap.killTweensOf(recipe, 'spin');
    spin(Math.atan2(Math.sin(recipe.spin), Math.cos(recipe.spin)));
    gsap.to(recipe, {
      spin: 0,
      duration: reduced.matches ? 0 : 0.58,
      ease: 'power2.out',
      onUpdate: () => spin(recipe.spin),
    });
  }
  dial.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.stopPropagation();
    stopPlay();
    gsap.killTweensOf(recipe, 'spin');
    dial.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, spin: recipe.spin };
  };
  dial.onpointermove = (e) => {
    if (drag && dial.hasPointerCapture(e.pointerId))
      spin(drag.spin + ((e.clientX - drag.x) * Math.PI * 2) / dial.clientWidth);
  };
  dial.onlostpointercapture = () => {
    drag = null;
  };
  dial.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      stopPlay();
      gsap.killTweensOf(recipe, 'spin');
      if (e.key.startsWith('Arrow')) spin(recipe.spin + (Math.PI / 8) * (e.key === 'ArrowRight' ? 1 : -1));
      else resetSpin();
    }
  };
  const magnetic = matchMedia('(hover:hover) and (pointer:fine)');
  for (const b of all('.pill,.round,.tools>button')) {
    const reset = () => {
      b.style.translate = '';
    };
    b.addEventListener('pointermove', (e) => {
      if (!magnetic.matches || reduced.matches) return;
      const r = b.getBoundingClientRect();
      b.style.translate =
        (e.clientX - r.left - r.width / 2) * 0.105 + 'px ' + (e.clientY - r.top - r.height / 2) * 0.16 + 'px';
    });
    b.addEventListener('pointerleave', reset);
    b.addEventListener('blur', reset);
  }
  return {
    title(t) {
      root.style.setProperty('--depth', (1 - t / 6) * 28 + 'px');
      const index = Math.round(t);
      $('.personal').hidden = index !== 0;
      if (index > 0) {
        const letters = chars[index - 1],
          delta = t - index;
        const f = reduced.matches ? 1 : clamp((0.495 - Math.abs(delta)) / 0.37);
        letters.forEach((letter, i) => {
          const x = clamp(f * 1.65 - (i / letters.length) * 0.65);
          letter.style.opacity = x;
          letter.style.transform =
            x === 1 ? 'none' : 'translateY(' + (1 - x) ** 2 * (delta > 0 ? -0.46 : 0.46) + 'em)';
        });
      }
    },
    leave() {
      if (recipe.building) edit(false);
      if (recipe.spin) resetSpin();
    },
    edit,
  };
}

export function mapView() {
  const area = $('.map-area'),
    stage = $('.atlas'),
    popup = $('#cafe');
  const places = [
    ['Покровка, 17', 422, 166, '8:00', '22:00'],
    ['Маросейка, 4/2', 183, 269, '8:00', '21:00'],
    ['Чистопрудный бул., 12А', 476, 104, '9:00', '22:00'],
  ];
  const marker = [],
    tabs = [];
  let selected = 0,
    z = 1,
    x = 0,
    y = 0,
    base = 1,
    drag;
  const limit = (v, m) => Math.max(-m, Math.min(m, v));
  function paint() {
    const scale = z * base;
    x = limit(x, 235 * scale);
    y = limit(y, 148 * scale);
    area.style.transform =
      'translate(calc(-50% + ' + x + 'px),calc(-50% + ' + y + 'px)) scale(' + scale + ')';
    marker.forEach((b) => (b.style.fontSize = Math.min(1.7, 1 / scale) + 'em'));
    $('.zoom button').disabled = z >= 2.5;
    $('.zoom button:last-child').disabled = z <= 1;
  }
  function center() {
    base = Math.min(stage.clientWidth / 444, stage.clientHeight / 283);
    if (!base) return;
    x = (340 - places[selected][1]) * z * base * 0.93;
    y = (200 - places[selected][2]) * z * base * 0.93;
    if (z === 1) {
      x = 0;
      y = Math.min(16, stage.clientHeight * 0.055);
    }
    paint();
  }
  function choose(i) {
    selected = i;
    const [label, , , opens, closes] = places[i];
    tabs.forEach((b, j) => {
      for (const btn of [b, marker[j]]) btn.setAttribute('aria-pressed', j === i);
    });
    $('#cafe .detail').textContent = 'Ежедневно с ' + opens + ' до ' + closes;
    $('#cafe .pill').href =
      'https://yandex.ru/maps/213/moscow/?text=' + encodeURIComponent('Москва, ' + label);
    $('#cafe .pill').setAttribute('aria-label', 'Открыть на карте · ' + label);
    center();
  }
  places.forEach(([label, left, top], i) => {
    const icon = '<svg aria-hidden="true"><use href="#star"/></svg>';
    const b = document.createElement('button'),
      pin = document.createElement('button');
    b.innerHTML = icon + label;
    pin.innerHTML = icon;
    pin.className = 'marker';
    pin.setAttribute('aria-label', label);
    pin.style.left = left + 'px';
    pin.style.top = top + 'px';
    b.onclick = pin.onclick = () => choose(i);
    $('.locations').append(b);
    area.append(pin);
    marker.push(pin);
    tabs.push(b);
  });
  new ResizeObserver(center).observe(stage);
  all('.zoom button').forEach(
    (b, i) =>
      (b.onclick = () => {
        z = Math.min(2.5, Math.max(1, z + (i ? -0.5 : 0.5)));
        center();
      }),
  );
  stage.onpointerdown = (e) => {
    if (e.target.closest('button')) return;
    drag = { x: e.clientX - x, y: e.clientY - y };
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (!drag) return;
    x = e.clientX - drag.x;
    y = e.clientY - drag.y;
    paint();
  };
  stage.onlostpointercapture = () => (drag = null);
  popup.addEventListener('close', () => {
    z = 1;
  });
  choose(0);
}
