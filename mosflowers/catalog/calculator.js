// Price preview for the MosFlowers demo catalog.
(function registerFlowerCalculator() {
  "use strict";
  if (customElements.get("flower-calculator")) return;
  const stems = [
    { name: "Садовая роза", price: 350 }, { name: "Пион Корал Шарм", price: 700 },
    { name: "Белая калла", price: 600 }, { name: "Тюльпан Паррот", price: 400 },
    { name: "Сиреневый ирис", price: 260 }, { name: "Ранункулюс", price: 600 }
  ];
  const formatMoney = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const formatCount = new Intl.NumberFormat("ru-RU");
  const plural = new Intl.PluralRules("ru-RU");
  const priceText = n => formatMoney.format(n);
  const pieceText = n => formatCount.format(n) + " " + ({ one: "стебель", few: "стебля", many: "стеблей" }[plural.select(n)] || "стеблей");
  // Use integer kopecks in budget mode: never round up the affordable quantity.
  function calculate(mode, raw, unitPrice) {
    const value = raw.trim().replace(/[\s\u00a0\u202f]+/g, "");
    if (mode === "quantity") {
      if (!/^\d{1,6}$/.test(value) || Number(value) < 1) return { error: "Введите целое количество от 1 до 999 999." };
      const count = Number(value);
      return { title: "Стоимость цветов", total: priceText(count * unitPrice), detail: `${formatCount.format(count)} × ${priceText(unitPrice)} за стебель` };
    }
    const parts = /^(\d{1,9})(?:[,.](\d{1,2}))?$/.exec(value);
    if (!parts) return { error: "Введите бюджет от 0 до 999 999 999,99 ₽." };
    const kopecks = Number(parts[1]) * 100 + Number((parts[2] || "").padEnd(2, "0"));
    const count = Math.floor(kopecks / (unitPrice * 100));
    const spent = count * unitPrice;
    const rest = (kopecks - spent * 100) / 100;
    return { title: "Поместится в бюджет", total: pieceText(count), detail: `Стоимость: ${priceText(spent)} · Остаток: ${priceText(rest)}` };
  }
  class FlowerCalculator extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `
        <style>
          :host{display:block;color:#182128;font-family:inherit;line-height:1.4;container-type:inline-size}
          *,*::before,*::after{box-sizing:border-box}
          .box{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:clamp(16px,3vw,34px);border:1px solid #d5dfe6;background:#fff;border-radius:26px;padding:clamp(16px,3vw,32px)}
          .inputs{min-width:0;display:grid;gap:14px;align-content:center}
          fieldset{margin:0;padding:0;border:0;min-width:0}
          legend,.field-title,.eyebrow{display:block;color:#505d66;font-size:13px;font-weight:600;line-height:1.4}
          legend{margin-bottom:6px;padding:0}
          .switch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:4px;border-radius:18px;background:#eef3f6}
          .switch label{position:relative;cursor:pointer;min-width:0}
          .switch input{position:absolute;width:1px;height:1px;opacity:0}
          .switch span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:44px;padding:6px 10px;border:1px solid transparent;border-radius:14px;font-size:14px;font-weight:550;line-height:1.15}
          .switch input:checked+span{background:#20313e;color:#fff}
          .switch input:focus-visible+span,select:focus-visible,.number:focus-visible{outline:3px solid #326fa2;outline-offset:3px}
          .row{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px}
          .field{display:grid;gap:5px;align-content:start;min-width:0}
          select,.number{width:100%;height:46px;color:inherit;background:#fff;border:1px solid #b7c5ce;border-radius:12px;font:inherit;font-size:16px;padding:0 10px}
          .number[aria-invalid="true"]{border-color:#a03e44}
          .unit{margin:0;color:#58626a;font-size:13px;line-height:1.4}
          .result{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:8px;min-width:0;background:#e6f1fa;border-radius:18px;padding:clamp(18px,3vw,30px)}
          .result strong{display:block;font-size:clamp(26px,4vw,47px);font-weight:550;line-height:1.1;letter-spacing:-.045em;overflow-wrap:anywhere}
          .detail{font-size:14px;line-height:1.45;color:#354750}
          .hint{display:block;margin:10px 0 0;color:#58626a;font-size:13px;line-height:1.4}
          @container (max-width:620px){.box{grid-template-columns:minmax(0,1fr)}}
          @container (max-width:410px){.row{grid-template-columns:minmax(0,1fr)}}
          @media (max-width:620px){.box{grid-template-columns:minmax(0,1fr)}}
          @media (max-width:410px){.row{grid-template-columns:minmax(0,1fr)}}
        </style>
        <div class="box">
          <div class="inputs">
            <fieldset><legend>Посчитать</legend>
              <div class="switch">
                <label><input type="radio" name="calc-mode" value="quantity" checked><span>По количеству</span></label>
                <label><input type="radio" name="calc-mode" value="budget"><span>По бюджету</span></label>
              </div>
            </fieldset>
            <div class="row">
              <label class="field"><span class="field-title">Цветок</span><select id="flower"></select></label>
              <label class="field"><span class="field-title" id="amount-label">Количество, шт.</span><input id="amount" class="number" type="text" inputmode="numeric" value="7" autocomplete="off" aria-describedby="unit"></label>
            </div>
            <p class="unit" id="unit"></p>
          </div>
          <div class="result" role="status" aria-live="polite" aria-atomic="true">
            <span class="eyebrow" id="result-title"></span><strong id="total"></strong><span class="detail" id="detail"></span>
          </div>
        </div>
        <small class="hint">Расчёт по демонстрационным ценам за стебель, без упаковки и доставки.</small>`;
      const find = id => root.getElementById(id);
      const flower = find("flower"), amount = find("amount");
      for (const [index, item] of stems.entries()) {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = item.name;
        flower.append(option);
      }
      const values = { quantity: "7", budget: "3000" };
      let mode = "quantity";
      const update = () => {
        values[mode] = amount.value;
        const { price } = stems[Number(flower.value)] || stems[0];
        find("unit").textContent = `Цена за 1 стебель: ${priceText(price)}`;
        const answer = calculate(mode, amount.value, price);
        amount.setAttribute("aria-invalid", String(Boolean(answer.error)));
        find("result-title").textContent = answer.error ? "Проверьте значение" : answer.title;
        find("total").textContent = answer.error ? "—" : answer.total;
        find("detail").textContent = answer.error || answer.detail;
      };
      for (const radio of root.querySelectorAll('input[name="calc-mode"]')) {
        radio.addEventListener("change", () => {
          if (!radio.checked) return;
          mode = radio.value;
          const budget = mode === "budget";
          find("amount-label").textContent = budget ? "Бюджет, ₽" : "Количество, шт.";
          amount.inputMode = budget ? "decimal" : "numeric";
          amount.value = values[mode];
          update();
        });
      }
      amount.addEventListener("input", update);
      flower.addEventListener("change", update);
      update();
    }
  }
  customElements.define("flower-calculator", FlowerCalculator);
})();
