const select = selector => document.querySelector(selector)
const dialog = select('dialog[aria-labelledby="panel-title"]')
const content = select('.panel-content')
const email = select('#email').textContent.trim()
const key = 'mosflowers-cart-v1'
const deliveryFee = 500
const freeFrom = 7000

// Each entry in sizes is [number of stems or size, price in roubles].
export const products = [
  { id: 'peony', photo: './images/bouquet-peony.webp', name: 'Пионы Корал Шарм',
    description: 'Пышные пионы, которые меняют цвет от ярко-кораллового до нежно-персикового.',
    sizes: [[7, 4900], [9, 6300], [15, 10500]] },
  { id: 'azure', photo: './images/bouquet-azure.webp', name: 'Лазурь',
    description: 'Голубая гортензия, дельфиниум и белый душистый горошек. Пышные соцветия собраны на разной высоте.',
    sizes: [['S', 5800], ['M', 8200], ['L', 12500]] },
  { id: 'bordeaux', photo: './images/bouquet-bordeaux.webp', name: 'Бордо',
    description: 'Садовые розы цвета спелой вишни, глянцевый антуриум и длинные кисти амаранта.',
    sizes: [['S', 6900], ['M', 9400], ['L', 14600]] },
  { id: 'calla', photo: './images/bouquet-calla.webp', name: 'Белые каллы',
    description: 'Белоснежные лепестки с тёплой сливочной сердцевиной. Длинные стебли подчёркивают изгиб каждого цветка.',
    sizes: [[7, 4200], [11, 6600], [15, 9000]] },
  { id: 'garden', photo: './images/bouquet-garden.webp', name: 'Розовый сад',
    description: 'Персиковые садовые розы, душистый горошек и нежно-зелёная калина. У букета лёгкий медовый аромат.',
    sizes: [['S', 5900], ['M', 8500], ['L', 11900]] },
  { id: 'tulip', photo: './images/bouquet-tulip.webp', name: 'Тюльпаны Паррот',
    description: 'Попугайные тюльпаны с малиновыми штрихами на лепестках. Каждый цветок раскрывается по-своему.',
    sizes: [[11, 4400], [19, 7600], [29, 11600]] },
  { id: 'iris', photo: './images/bouquet-iris.webp', name: 'Сиреневые ирисы',
    description: 'Воздушные лепестки с фиолетовыми прожилками и золотистыми штрихами.',
    sizes: [[15, 3900], [25, 6500], [35, 9100]] },
  { id: 'ranunculus', photo: './images/bouquet-ranunculus.webp', name: 'Ранункулюсы',
    description: 'Тонкие, почти прозрачные лепестки тёплых оттенков от абрикосового до золотистого.',
    sizes: [[9, 5400], [15, 9000], [21, 12600]] },
  { id: 'orchid', photo: './images/bouquet-orchid.webp', name: 'Фисташка',
    description: 'Ветви белой орхидеи ниспадают на шапки фисташковых гортензий. Особенно красиво в высокой вазе.',
    sizes: [['S', 7400], ['M', 10200], ['L', 16200]] }
]
function sizeLabel(value) {
  return typeof value === 'string' ? 'Размер ' + value : value + ' шт.'
}
const variants = new Map()
for (const product of products) {
  product.sizes.forEach(([count, price]) => variants.set(product.id + count, { ...product, count, price }))
}
const cart = new Map()
const fields = {}
try {
  for (const [id, quantity] of JSON.parse(localStorage.getItem(key) || '[]')) {
    if (variants.has(id) && Number.isSafeInteger(quantity) && quantity > 0) cart.set(id, quantity)
  }
} catch { /* Storage may be unavailable in private browsing. */ }

function money(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'
}
function icon(name, style = '') {
  return `<svg class="icon ${style}" aria-hidden="true"><use href="#${name}"/></svg>`
}
function updateCount() {
  const count = [...cart.values()].reduce((sum, qty) => sum + qty, 0)
  select('.bag-count').textContent = count
  select('.bag').setAttribute('aria-label', 'Корзина, букетов ' + count)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    select('.bag-count').animate([{scale:1}, {scale:1.35}, {scale:1}], {duration:380})
  }
}
function updateCart(id, delta) {
  const amount = (cart.get(id) || 0) + delta
  if (amount > 0) cart.set(id, amount)
  else cart.delete(id)
  try { localStorage.setItem(key, JSON.stringify([...cart])) } catch { /* Keep in memory. */ }
  updateCount()
}
function items() {
  return [...cart].map(([id, quantity]) => ({ ...variants.get(id), id, quantity }))
}
function total() {
  const subtotal = items().reduce((sum, item) => sum + item.price * item.quantity, 0)
  const delivery = subtotal >= freeFrom ? 0 : deliveryFee
  return { subtotal, delivery, amount: subtotal + delivery }
}
function openPanel(type, markup, keepPosition = false) {
  const scroller = select('.panel')
  const scrollY = scroller.scrollTop
  dialog.dataset.type = type
  content.innerHTML = markup
  content.querySelectorAll('[data-field]').forEach(input => {
    input.value = fields[input.name] || ''
  })
  if (!dialog.open) dialog.showModal()
  else if (!keepPosition) select('.close').focus({ preventScroll: true })
  scroller.scrollTop = keepPosition ? scrollY : 0
}

function showProduct(id) {
  const product = products.find(item => item.id === id)
  const mixed = typeof product.sizes[0][0] === 'string'
  openPanel('product', `
    <div class="detail-photo"><img src="${product.photo}" alt="${product.name}" /></div>
    <div class="detail">
      <h2 id="panel-title">${product.name}</h2>
      <p class="muted">${product.description}</p>
      <form id="choose-size">
        <fieldset>
          <legend>${mixed ? 'Размер букета' : 'Количество цветов'}</legend>
          <div class="sizes">
            ${product.sizes.map(([count], i) => `<label class="size-option">
              <input type="radio" name="size" value="${id + count}" ${i === 0 ? 'checked' : ''}>
              <span>${mixed ? count : sizeLabel(count)}</span>
            </label>`).join('')}
          </div>
          ${mixed ? '<small class="measure">Диаметр около <output>25</output> см</small>' : ''}
        </fieldset>
        <button type="submit" class="pill">В корзину <span id="price">${money(product.sizes[0][1])}</span></button>
      </form>
    </div>`)
  const form = select('#choose-size')
  form.addEventListener('change', () => {
    const choice = variants.get(form.elements.size.value)
    select('#price').textContent = money(choice.price)
    if (mixed) form.querySelector('output').value = { S: 25, M: 35, L: 45 }[choice.count]
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    updateCart(form.elements.size.value, 1)
    showCart()
  })
}

function cartRow({id, name, count, quantity, price}) {
  const product = variants.get(id)
  return `<li class="cart-row">
    <img width="80" height="100" alt="" src="${product.photo}" />
    <div class="cart-description">
      <h3>${name}</h3>
      <span class="muted">${sizeLabel(count)}</span>
      <div class="quantity">
        <button type="button" aria-label="Уменьшить количество, ${name}" data-id="${id}" data-step="-1">${icon('minus')}</button>
        <span>${quantity}</span>
        <button type="button" aria-label="Увеличить количество, ${name}" data-id="${id}" data-step="1">${icon('plus')}</button>
      </div>
    </div>
    <div class="cart-actions">
      <button aria-label="Удалить из корзины, ${name}" type="button" data-id="${id}" data-step="${-quantity}" data-remove>${icon('plus', 'cross')}</button>
      <span>${money(price * quantity)}</span>
    </div>
  </li>`
}
function showCart(keepPosition = false) {
  if (!cart.size) {
    openPanel('cart', `<div class="empty">
      ${icon('bag')}<h2 id="panel-title">Корзина пуста</h2>
      <p class="muted">Здесь появятся выбранные букеты.</p>
      <a class="pill" href="#collection">Выбрать букет ${icon('arrow')}</a></div>`)
    return
  }
  const { subtotal, delivery, amount } = total()
  openPanel('cart', `
    <h2 id="panel-title">Корзина</h2>
    <ul class="cart-list">${items().map(cartRow).join('')}</ul>
    <label class="field">Открытка к букету
      <textarea name="note" data-field rows="2" placeholder="Напишите пару тёплых слов" maxlength="240"></textarea>
    </label>
    <div class="totals" aria-live="polite">
      <div>Букеты <span>${money(subtotal)}</span></div>
      <div>Доставка в пределах МКАД <span>${delivery ? money(delivery) : 'Бесплатно'}</span></div>
      <div class="sum">Итого <span>${money(amount)}</span></div>
    </div>
    <button class="pill" type="button" data-action="checkout">Оформить заказ ${icon('arrow')}</button>
    <a class="secondary" href="#collection">Продолжить выбор</a>`, keepPosition)
}
function orderMessage() {
  const { amount, delivery } = total()
  return [
    'Здравствуйте! Хочу заказать в MosFlowers', '',
    ...items().map(({name, count, price, quantity}) => `${name}, ${sizeLabel(count)} × ${quantity} — ${money(price * quantity)}`),
    `Доставка — ${delivery ? money(delivery) : 'бесплатно'}`,
    'Итого — ' + money(amount), '',
    'Имя — ' + fields.name,
    'Доставка — ' + fields.time,
    'Адрес — ' + fields.address,
    fields.note?.trim() ? 'Открытка — ' + fields.note : ''
  ].join('\n').trim()
}

function showCheckout() {
  openPanel('checkout', `
    <button class="back" data-action="cart">${icon('arrow', 'reverse')} В корзину</button>
    <h2 id="panel-title">Оформление</h2>
    <p class="muted">Откроем черновик письма на ${email}. Отправьте его, чтобы флорист подтвердил заказ.</p>
    <form id="checkout-form">
      <label class="field">Имя<input required name="name" autocomplete="given-name" data-field placeholder="Как к вам обращаться" maxlength="70"></label>
      <label class="field">Адрес в пределах МКАД<input required name="address" data-field autocomplete="street-address" placeholder="Улица, дом, квартира" maxlength="160"></label>
      <label class="field">День и время доставки<input required name="time" data-field placeholder="Например, завтра с 14 до 16" maxlength="80"></label>
      <div class="sum">Итого с доставкой <span>${money(total().amount)}</span></div>
      <button class="pill" type="submit">Открыть почту ${icon('arrow', 'diagonal')}</button>
      <button class="secondary" type="submit" value="copy">Скопировать заказ</button>
      <p class="feedback" aria-live="polite"></p>
    </form>`)
  const form = select('#checkout-form')
  form.addEventListener('submit', async event => {
    event.preventDefault()
    for (const [field, value] of new FormData(form)) {
      if (!value.trim()) {
        const input = form.elements[field]
        input.setCustomValidity('Заполните это поле')
        input.reportValidity()
        return
      }
      fields[field] = value.trim()
    }
    const message = orderMessage()
    const feedback = form.querySelector('.feedback')
    if (event.submitter?.value === 'copy') {
      feedback.textContent = await copyText(message) ? 'Заказ скопирован' : 'Выделите и скопируйте текст заказа'
      if (feedback.textContent.startsWith('Выделите')) {
        const area = document.createElement('textarea')
        area.value = message
        area.readOnly = true
        feedback.append(area)
        area.select()
      }
    } else {
      feedback.textContent = 'Если почта не открылась, скопируйте заказ и отправьте его на ' + email
      location.href = `mailto:${email}?subject=${encodeURIComponent('Заказ букета MosFlowers')}&body=${encodeURIComponent(message)}`
    }
  })
}
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}
function showMenu() {
  openPanel('menu', `
    <h2 id="panel-title">Меню</h2>
    <nav>${select('.navigation').innerHTML}</nav>
    <a class="mobile-email" href="mailto:${email}">${email} ${icon('arrow', 'diagonal')}</a>`)
}
function showCare() {
  openPanel('care', `
    <h2 id="panel-title">Уход за букетом</h2>
    <div class="care-step"><h3>Подрежьте стебли</h3><p class="muted">Чистым острым ножом укоротите стебли на 1–2 см. Удалите листья, которые окажутся в воде.</p></div>
    <div class="care-step"><h3>Меняйте воду каждый день</h3><p class="muted">Промойте вазу и налейте прохладную воду. Для калл хватит нескольких сантиметров воды на дне.</p></div>
    <div class="care-step"><h3>Выберите прохладное место</h3><p class="muted">Держите букет подальше от батарей, прямых солнечных лучей и спелых фруктов.</p></div>
    <a href="#collection" class="pill">Выбрать букет ${icon('arrow')}</a>`)
}

export function setupShop() {
  select('.products').innerHTML = products.map(({ id, name, sizes, photo }) => `
    <button class="product" type="button" aria-haspopup="dialog" data-product="${id}">
      <span class="product-image"><img src="${photo}" alt="" loading="lazy" width="1122" height="1402" /></span>
      <span class="product-caption">
        <span><span class="product-name">${name}</span><span class="product-price">от ${money(sizes[0][1])}</span></span>
        <span class="circle">${icon('plus')}</span>
      </span>
    </button>`).join('')
  updateCount()
  let clearStatus
  const actions = {
    cart: () => showCart(),
    checkout: showCheckout,
    care: showCare,
    menu: showMenu,
    close: () => dialog.close(),
    copy: async () => {
      const status = select('.copy-status')
      status.textContent = await copyText(email) ? 'Адрес скопирован' : 'Выделите и скопируйте адрес'
      clearTimeout(clearStatus)
      clearStatus = setTimeout(() => { status.textContent = '' }, 3000)
    }
  }
  dialog.addEventListener('input', ({target}) => {
    if (target.matches('[data-field]')) {
      target.setCustomValidity('')
      fields[target.name] = target.value
    }
  })
  document.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('dialog a[href^="#"]')) dialog.close()
    const button = event.target.closest('button')
    if (!button) return
    const { action, product, id, step } = button.dataset
    if (action) actions[action]()
    if (product) showProduct(product)
    if (id) {
      updateCart(id, Number(step))
      showCart(true)
      const focus = select(`[data-id="${id}"][data-step="${step}"]:not([data-remove])`) || select('.close')
      focus.focus({ preventScroll: true })
    }
  })
}
