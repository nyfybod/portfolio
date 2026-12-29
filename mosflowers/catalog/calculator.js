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
      return { count, title: "Стоимость цветов", total: priceText(count * unitPrice), detail: `${formatCount.format(count)} × ${priceText(unitPrice)} за стебель` };
    }
    const parts = /^(\d{1,9})(?:[,.](\d{1,2}))?$/.exec(value);
    if (!parts) return { error: "Введите бюджет от 0 до 999 999 999,99 ₽." };
    const kopecks = Number(parts[1]) * 100 + Number((parts[2] || "").padEnd(2, "0"));
    const count = Math.floor(kopecks / (unitPrice * 100));
    const spent = count * unitPrice;
    const rest = (kopecks - spent * 100) / 100;
    return { count, title: "Поместится в бюджет", total: pieceText(count), detail: `Стоимость: ${priceText(spent)} · Остаток: ${priceText(rest)}` };
  }

  // Stable flower positions grow out from the center. A large order is shown as a
  // representative bouquet instead of creating thousands (or millions) of SVG nodes.
  const positions = [
    [160,59,0,1.08],[119,87,-13,1],[202,86,12,1],
    [88,123,-26,.99],[231,125,24,1],[67,163,-36,.98],[253,163,36,.94],
    [137,133,-8,.92],[183,129,9,.92],[109,178,-15,.94],[211,179,16,1],
    [160,171,0,1.1],[107,45,-17,.83],[213,45,17,.83],
    [56,94,-37,.88],[265,95,34,.88],[49,205,-41,.88],
    [271,206,40,.88],[159,215,5,.97]
  ];
  const svgNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs = {}) {
    const element = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    return element;
  }
  const palettes = [
    ["#a94665","#e7a5b1","#f5c5ce","#c86685"],
    ["#b94b63","#eb8d8c","#ffd3ac","#df707a"],
    ["#bcbdb3","#fffef4","#ece9d4","#dcdcc5"],
    ["#bb5261","#f0b0a7","#ffe0cb","#df8181"],
    ["#66558c","#aaa0d2","#e4ddee","#806bae"],
    ["#c18a4d","#f0bf78","#ffe6b7","#dea05a"]
  ];
  // Six drawn, species-specific silhouettes; these are SVG illustrations, not photos.
  function bloomMarkup(kind, index) {
    const [dark,light,pale,mid] = palettes[kind];
    const petal = (d, fill, extra = "") => '<path d="'+d+'" fill="'+fill+'" stroke="'+dark+'" stroke-width=".58" stroke-linejoin="round" '+extra+'/>';
    const radial = (n, d, colors, rotation = 0) => {
      let markup = "";
      for (let j=0;j<n;j++) markup += petal(d, colors[(j+index)%colors.length], 'transform="rotate('+(rotation+j*360/n)+')"');
      return markup;
    };
    if (kind === 0) { // garden rose: broad outer petals and a spiral of inner petals
      return radial(6,"M0,-2 C-15,0 -21,-13 -11,-19 Q-3,-24 5,-17 Q15,-21 18,-10 C21,-1 9,5 0,-2Z",[mid,light,pale],15)
        +radial(5,"M0,2 C-10,2 -13,-8 -7,-12 Q3,-16 10,-9 Q14,-2 3,3Z",[light,pale,mid],30)
        +petal("M-5,0 Q-8,-7 0,-8 Q8,-7 6,-1 Q4,5 -3,4 Q-7,1 -3,-2 Q1,-4 3,-1 Q3,2 0,2",mid)
        +'<path d="M-5,-3 Q1,-8 5,-3 Q6,1 0,3" fill="none" stroke="'+dark+'" stroke-width="1" stroke-linecap="round"/>';
    }
    if (kind === 1) { // peony: ruffled double silhouette and gold stamens
      return radial(8,"M0,0 C-9,1 -20,-5 -18,-13 Q-20,-17 -15,-19 Q-12,-24 -8,-21 Q-4,-24 0,-19 Q7,-22 9,-17 C13,-7 8,-2 0,0Z",[mid,light,pale],13)
        +radial(7,"M0,2 Q-13,1 -12,-9 Q-13,-15 -7,-13 Q-2,-18 3,-13 Q9,-14 10,-8 Q12,-1 0,2Z",[pale,light,mid],25)
        +'<circle r="5.6" fill="#d39a56"/><circle r="3" fill="#8b5951"/>'+radial(8,"M-1,-3 Q-3,-7 0,-8 Q2,-7 1,-3 Z",["#f2c56c"],5);
    }
    if (kind === 2) { // calla: sculptural white funnel and a yellow spadix
      return '<path d="M-1 18 C-3 10 -6 5 -10 -3 C-13 -10 -13 -14 -11 -17 C-3 -21 7 -21 14 -16 Q18 -12 12 -5 C5 4 3 12 1 18Z" fill="#e1e3cc" stroke="#969f87" stroke-width=".8"/>'
        +'<path d="M-2 15 C-4 5 -18 -3 -20 -10 C-23 -20 -7 -23 1 -18 C7 -14 12 -20 16 -18 C18 -11 9 -3 5 1 Q0 8 -2 15Z" fill="'+light+'" stroke="'+dark+'" stroke-width=".7"/>'
        +'<path d="M-17 -12 C-11 -7 -5 -8 2 -12 C8 -16 13 -15 15 -15 C6 -4 1 2 -2 12 C-3 3 -8 -2 -17 -12Z" fill="'+pale+'"/>'
        +'<path d="M-2 1 Q2 -8 4 -14" fill="none" stroke="#d3a94d" stroke-width="3.3" stroke-linecap="round"/>'
        +'<path d="M-2 15 Q-4 4 -15 -10" fill="none" stroke="#bdbf9f" stroke-width=".7"/>';
    }
    if (kind === 3) { // parrot tulip: fluted three-lobed cup
      return petal("M0,15 Q-14,11 -18,0 Q-21,-9 -18,-18 Q-16,-20 -13,-17 Q-9,-22 -6,-18 Q-1,-22 2,-17 Q10,-21 13,-17 Q20,-20 19,-11 Q21,7 0,15Z",mid)
        +petal("M0,14 Q-15,8 -16,-10 Q-14,-19 -8,-15 Q-4,-20 0,-13 Q5,-22 10,-15 Q16,-20 17,-10 Q17,7 0,14Z",light)
        +petal("M0,14 Q-7,7 -9,-7 Q-9,-14 -4,-12 Q0,-18 4,-12 Q10,-16 10,-7 Q8,8 0,14Z",pale)
        +'<path d="M0 11 Q-4 0 -4 -11 M6 6 Q12 0 13 -10 M-7 6 Q-12 0 -13 -9" fill="none" stroke="'+dark+'" stroke-width=".72" opacity=".8"/>';
    }
    if (kind === 4) { // iris: upright standards, three pendant falls, yellow beards
      return radial(3,"M0,-1 Q-14,-8 -10,-19 Q-3,-23 5,-19 Q13,-11 5,-3Z",[mid,light,pale],0)
        +radial(3,"M0,0 Q-8,2 -10,11 Q-9,22 0,23 Q10,21 10,11 Q6,3 0,0Z",[light,mid,light],0)
        +radial(3,"M0,2 Q-2,9 0,15 Q3,11 2,7Z",["#e3bc62"],0)
        +'<circle r="3.5" fill="'+pale+'" stroke="'+dark+'" stroke-width=".65"/>';
    }
    // Ranunculus: nested layers of tightly cupped petals.
    return radial(10,"M0,1 Q-10,-9 -7,-17 Q0,-22 7,-16 Q10,-8 0,1Z",[light,pale,mid],9)
      +radial(8,"M0,1 Q-8,-5 -5,-11 Q0,-16 5,-11 Q8,-5 0,1Z",[pale,light,mid],22)
      +radial(6,"M0,1 Q-6,-3 -3,-7 Q0,-10 4,-7 Q6,-2 0,1Z",[light,mid,pale],8)
      +'<circle r="3.6" fill="'+mid+'" stroke="'+dark+'" stroke-width=".8"/><circle r="1.6" fill="'+dark+'"/>';
  }
  function plantGraphic(index, kind) {
    const [x,y,angle,size] = positions[index];
    const baseX = 160 + ((index%5)-2)*2.5;
    const baseY = 260;
    const bend = (x - 160)*.6;
    const stem = svgEl("g", { class:"plant-stem plant-enter", "data-index": index });
    const main = svgEl("path", { class:"main-stem", d:'M'+baseX+' '+baseY+' Q'+(160+bend*.8)+' 167 '+x+' '+(y+6), pathLength:1, fill:"none", stroke: index % 2 ? "#527a59":"#688861", "stroke-width": 2.1, "stroke-linecap":"round" });
    stem.append(main);
    // Leaves emerge as the stem grows; alternation keeps the silhouette airy.
    for (let l=0;l<2;l++) {
      const t=l === 0 ?.51:.72;
      const lx=(1-t)*(1-t)*baseX+2*(1-t)*t*(160+bend*.8)+t*t*x;
      const ly=(1-t)*(1-t)*baseY+2*(1-t)*t*167+t*t*(y+6);
      const side=(index+l)%2===0 ? -1:1;
      const leaf = svgEl("g", { transform:'translate('+lx+' '+ly+') scale('+side+' 1)' });
      const narrow = kind === 2 || kind === 3 || kind === 4;
      const shape = narrow ? "M0 0 C8,-10 18,-21 16,-35 C7,-27 2,-10 0,0Z" : "M0 0 C10,-17 22,-23 30,-21 Q26,-7 0,0Z";
      const tip = narrow ? "M0 0 Q10,-17 16,-35" : "M0 0 Q15,-13 28,-20";
      leaf.innerHTML = '<path class="leaf" d="'+shape+'" fill="'+(index%2===0?"#81a07a":"#72916d")+'" stroke="#59795b" stroke-width=".45"/><path class="leaf" d="'+tip+'" stroke="#50745a" stroke-width=".48" fill="none"/>';
      stem.append(leaf);
    }
    const flower = svgEl("g", { class:"plant-head plant-enter", "data-index": index, transform:'translate('+x+' '+y+') rotate('+angle+') scale('+size+')' });
    const corolla = svgEl("g");
    corolla.innerHTML = bloomMarkup(kind,index);
    flower.append(corolla);
    return { stem, flower, corolla, timer: null, leaving: false };
  }
  function createBouquet(find) {
    const stemLayer = find("stem-layer"), headLayer = find("head-layer"), caption = find("preview-caption"), ribbon = find("ribbon");
    const slots = new Map();
    let previousKind = -1;
    return function draw(count, kind, isInvalid) {
      const visible = Math.min(count,positions.length);
      const speciesChanged = kind !== previousKind;
      const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (let i=0;i<visible;i++) {
        const old = slots.get(i);
        if (old && !speciesChanged) {
          if (old.leaving) {
            clearTimeout(old.timer); old.leaving=false;
            old.stem.classList.remove("plant-exit"); old.flower.classList.remove("plant-exit");
          }
          continue;
        }
        if (old) { clearTimeout(old.timer); old.stem.remove();old.flower.remove(); }
        const plant = plantGraphic(i,kind);
        const delay = reduced ? 0 : Math.min(i * 42, 340);
        plant.stem.style.setProperty("--plant-delay",delay+"ms");
        plant.flower.style.setProperty("--plant-delay",delay+"ms");
        stemLayer.append(plant.stem);
        headLayer.append(plant.flower);
        slots.set(i,plant);
      }
      for (const [i, plant] of slots) {
        if (i<visible || plant.leaving) continue;
        const remove = () => { if (slots.get(i)===plant) { plant.stem.remove();plant.flower.remove();slots.delete(i); } };
        if (reduced) { remove(); continue; }
        plant.leaving=true;
        plant.stem.classList.add("plant-exit");plant.flower.classList.add("plant-exit");
        plant.timer=setTimeout(remove,270);
      }
      previousKind=kind;
      ribbon.classList.toggle("ribbon-hidden",visible===0);
      if (isInvalid) caption.textContent = "Введите значение для эскиза букета";
      else if(count===0) caption.textContent = "0 стеблей";
      else if(count>visible) caption.textContent = pieceText(count)+" · эскиз из "+visible+" цветов";
      else caption.textContent = pieceText(count);
    };
  }
  class FlowerCalculator extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `
        <style>

          :host{display:block;color:var(--ink,#101114);font-family:inherit;font-weight:450;font-optical-sizing:auto;letter-spacing:-.025em;line-height:1.4;-webkit-font-smoothing:antialiased;container-type:inline-size;--ease:cubic-bezier(.22,1,.36,1)}
          *,*::before,*::after{box-sizing:border-box}
          .box{--sky:#afd8fb;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(22px,4vw,48px);background-color:var(--sky);background-image:radial-gradient(ellipse at 86% 0%,#ffffffa8 0%,#fff5 33%,transparent 65%),linear-gradient(160deg,#ffffff18 20%,#ffffffbb 100%);border-radius:clamp(28px,4vw,46px);padding:clamp(22px,4vw,44px);transition:background-color .8s var(--ease);box-shadow:inset 0 1px 3px #ffffffb0,0 12px 35px -30px #192f4c38}
          .box[data-flower="2"],.box[data-flower="3"]{--sky:#fecaa8}
          .box[data-flower="4"]{--sky:#dfc7fa}
          .box[data-flower="5"]{--sky:#f9d8a7}
          .inputs{min-width:0;display:grid;gap:clamp(16px,2.1vw,25px);align-content:center}
          fieldset{margin:0;padding:0;border:0;min-width:0}
          legend,.field-title,.eyebrow{display:block;color:#44464e;font-size:clamp(14px,1.06vw,19px);font-weight:500;line-height:1.3;letter-spacing:-.02em}
          legend{margin-bottom:10px;padding:0}
          .switch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:5px;border-radius:100px;isolation:isolate;position:relative}
          .switch::before,.switch::after,.result::before,.result::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;z-index:-1}
          .switch::before,.result::before{background:radial-gradient(ellipse 52% 105% at 24% -30%,#ffffff96,transparent 83%),linear-gradient(168deg,#ffffff29,transparent 52%,#ffffff1a),#ffffff36;-webkit-backdrop-filter:saturate(152%) blur(10px);backdrop-filter:saturate(152%) blur(10px);box-shadow:inset 0 1.5px 2px #ffffff94,inset 0 -2px 3px #ffffff7d,inset 0 -4px 8px #42527916,inset 2px 3px 4px #ffffff2a,0 1px 2px #2239570c,0 6px 20px -4px #192f4c21}
          .switch::after,.result::after{padding:1.2px;background:linear-gradient(145deg,#ffffffe0 3%,#fff5 27%,#ffffff16 39%,#47699121 54%,#fff6 78%,#ffffffe0 95%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
          .switch label{position:relative;cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent}
          .switch input{position:absolute;width:1px;height:1px;opacity:0}
          .switch span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:clamp(44px,4vw,57px);padding:6px clamp(4px,1vw,14px);border:1px solid transparent;border-radius:999px;font-size:clamp(13px,1.12vw,18px);font-weight:500;line-height:1.15;transition:scale .45s var(--ease),background .35s,color .3s,box-shadow .45s var(--ease)}
          .switch input:checked+span{background:#0e1622de;color:#fff;box-shadow:inset 0 1px 3px #ffffff26,0 3px 12px #192f4c23}
          .switch input:focus-visible+span,select:focus-visible,.number:focus-visible{outline:2px solid #326fa2;outline-offset:3px}
          .row{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px}
          .field{display:grid;gap:8px;align-content:start;min-width:0}
          select,.number{width:100%;height:clamp(49px,4.2vw,64px);color:var(--ink,#101114);background:linear-gradient(165deg,#fff7,#fff3 58%,#fff6);border:1px solid #ffffff94;border-radius:999px;font:inherit;font-size:clamp(15px,1.08vw,21px);font-weight:500;padding:0 clamp(12px,1.5vw,20px);box-shadow:inset 0 1.5px 2px #fff9,inset 0 -2px 3px #fff7,0 6px 18px -8px #192f4c30;-webkit-backdrop-filter:saturate(152%) blur(8px);backdrop-filter:saturate(152%) blur(8px);transition:box-shadow .45s var(--ease),background .35s,scale .45s var(--ease)}
          select{cursor:pointer;appearance:auto;padding-right:24px}
          select option{background:#fff;color:#101114}
          .number[aria-invalid="true"]{border:1px solid #a03e44}
          @media (hover:hover){.switch label:hover span,select:hover,.number:hover{scale:1.025}.switch input:not(:checked)+span:hover{background:#ffffff64}select:hover,.number:hover{background:#ffffff9c}}
          .unit{margin:0;color:#44464e;font-size:clamp(14px,1.06vw,18px);letter-spacing:-.019em;line-height:1.4}
          .result{position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:clamp(12px,2vw,20px);min-width:0;background:#ffffff25;border-radius:clamp(24px,3vw,34px);padding:clamp(22px,3vw,38px)}
          .result::before{background:radial-gradient(ellipse 75% 100% at 24% -35%,#fff9,transparent 83%),linear-gradient(168deg,#ffffff2e,transparent 52%,#ffffff1a),#ffffff4d}
          .readout{display:grid;gap:clamp(7px,1vw,13px);min-width:0;width:100%;position:relative;z-index:1}
          .bouquet-figure{width:100%;margin:2px 0 0;min-width:0;border-top:1px solid #ffffff80;padding-top:8px}
          .bouquet-scene{display:block;width:100%;height:auto;max-height:270px;overflow:visible}
          .preview-caption{margin-top:0;font-size:13px;letter-spacing:-.016em;line-height:1.35;color:#44464e;text-align:center;font-weight:500}
          .main-stem{stroke-dasharray:1;stroke-dashoffset:0}
          .plant-enter .main-stem{animation:stemGrow .52s cubic-bezier(.15,.55,.3,1) var(--plant-delay,0ms) both}
          .plant-enter .leaf{animation:leafShow .35s ease calc(var(--plant-delay,0ms) + 230ms) both}
          .plant-enter > g{transform-origin:center;transform-box:fill-box}
          .plant-head.plant-enter > g{animation:bloomIn .48s cubic-bezier(.18,.75,.33,1.14) calc(var(--plant-delay,0ms) + 250ms) both}
          .plant-exit{animation:plantOut .24s ease both}
          .ribbon{transition:opacity .25s ease}
          .ribbon-hidden{opacity:0}
          @keyframes stemGrow{from{stroke-dashoffset:1;opacity:0}to{stroke-dashoffset:0;opacity:1}}
          @keyframes leafShow{from{opacity:0}to{opacity:1}}
          @keyframes bloomIn{from{opacity:0;transform:translateY(6px) scale(.37)}to{opacity:1;transform:translateY(0) scale(1)}}
          @keyframes plantOut{to{opacity:0}}
          @media (prefers-reduced-motion:reduce){.plant-enter .main-stem,.plant-enter .leaf,.plant-head.plant-enter > g,.plant-exit{animation:none!important}.ribbon,.box,.switch span,select,.number{transition:none!important}}
          .result strong{display:block;color:var(--ink,#101114);font-size:clamp(31px,4.1vw,64px);font-weight:565;line-height:1.02;letter-spacing:-.055em;overflow-wrap:anywhere}
          .detail{font-size:clamp(14px,1.08vw,18px);line-height:1.4;color:#44464e;letter-spacing:-.018em}
          .hint{display:block;margin:12px 0 0;color:var(--grey,#69696e);font-size:14px;letter-spacing:-.016em;line-height:1.4}
          @container (max-width:620px){.box{grid-template-columns:minmax(0,1fr)}}
          @container (max-width:410px){.row{grid-template-columns:minmax(0,1fr)}}
          @media (max-width:620px){.box{grid-template-columns:minmax(0,1fr)}}
          @media (max-width:410px){.row{grid-template-columns:minmax(0,1fr)}}
        </style>
        <div class="box" id="calc-box" data-flower="0">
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
          <div class="result">
            <div class="readout" role="status" aria-live="polite" aria-atomic="true">
              <span class="eyebrow" id="result-title"></span><strong id="total"></strong><span class="detail" id="detail"></span>
            </div>
            <figure class="bouquet-figure" aria-hidden="true">
              <svg class="bouquet-scene" viewBox="0 0 320 286" focusable="false" xmlns="http://www.w3.org/2000/svg">
                <defs><radialGradient id="scene-glow"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
                <ellipse cx="160" cy="135" rx="150" ry="137" fill="url(#scene-glow)"/>
                <ellipse cx="160" cy="271" rx="47" ry="4" fill="#83999d" opacity=".14"/>
                <g id="stem-layer"></g><g id="head-layer"></g>
                <g class="ribbon ribbon-hidden" id="ribbon">
                  <path d="M157 239 Q146 230 142 236 Q139 244 157 245L163 251M163 240 Q176 231 179 237 Q180 244 163 245L157 251" fill="#e6c6ab" stroke="#b88f76" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
                  <ellipse cx="160" cy="242.5" rx="4" ry="3" fill="#edcfb6" stroke="#b88f76" stroke-width=".8"/>
                </g>
              </svg>
              <figcaption class="preview-caption" id="preview-caption"></figcaption>
            </figure>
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
      const drawBouquet = createBouquet(find);
      const values = { quantity: "7", budget: "3000" };
      let mode = "quantity";
      const update = () => {
        values[mode] = amount.value;
        const kind = Number(flower.value) || 0;
        const { price } = stems[kind] || stems[0];
        find("calc-box").setAttribute("data-flower",String(kind));
        find("unit").textContent = `Цена за 1 стебель: ${priceText(price)}`;
        const answer = calculate(mode, amount.value, price);
        amount.setAttribute("aria-invalid", String(Boolean(answer.error)));
        find("result-title").textContent = answer.error ? "Проверьте значение" : answer.title;
        find("total").textContent = answer.error ? "—" : answer.total;
        find("detail").textContent = answer.error || answer.detail;
        drawBouquet(answer.count || 0, kind, Boolean(answer.error));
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
