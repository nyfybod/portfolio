import { config, glass } from './vendor/liquid-glass.mjs';

// Match the active panorama, including the responsive source chosen by <picture>.
const sky = ':root[data-theme="day"] .daylight img, :root[data-theme="night"] .twilight img';
const plain = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');

export function mountGlass(lightweight) {
  // Avoid live SVG displacement on software renderers. The library keeps the
  // highlights, frosted background and moving selector in this mode.
  if (lightweight) config.engine = 'none';
  const title = document.querySelector('.intro h1');
  const controls = document.querySelectorAll('[data-glass]');
  function apply() {
    for (const element of controls) {
      if (plain.matches || element.closest('#builder[hidden],dialog:not([open])')) {
        glass.remove(element);
      } else if (!glass.get(element)) {
        glass(element, element.classList.contains('name-lens') ? { source: sky } : {});
      }
    }
    if (plain.matches) glass.remove(title);
  }

  // Tabs measure their labels and prepare a lens. Hidden tabs have zero width.
  const panels = new MutationObserver(apply);
  panels.observe(document.querySelector('#builder'), { attributes: true, attributeFilter: ['hidden'] });
  panels.observe(document.querySelector('#brew'), { attributes: true, attributeFilter: ['open'] });
  plain.addEventListener('change', apply);
  apply();

  // Wait for GSAP to restore the single text node after the entrance.
  let theme;
  function lettering() {
    if (plain.matches || title.querySelector('.letter') || title.closest('[inert]')) return;
    const current = document.documentElement.dataset.theme;
    const effect = glass.get(title);
    if (!effect) glass(title, { type: 'text', source: sky });
    // A regular refresh of the same-size word reuses the previous colour.
    else if (current !== theme) effect.refresh(true);
    theme = current;
  }
  new MutationObserver(lettering).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  plain.addEventListener('change', lettering);
  lettering();
  return lettering;
}
