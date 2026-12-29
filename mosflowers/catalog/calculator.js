// Price preview for the MosFlowers demo catalog.
(function registerFlowerCalculator() {
  "use strict";
  if (customElements.get("flower-calculator")) return;
  const stems = [
    { name: "Садовая роза", price: 350 }, { name: "Пион Корал Шарм", price: 700 },
    { name: "Белая калла", price: 600 }, { name: "Тюльпан Паррот", price: 400 },
    { name: "Сиреневый ирис", price: 260 }, { name: "Ранункулюс", price: 600 }
  ];
  const maxQuantity = 1001;
  const roseAsset = new URL("rose-real.svg?v=1",document.currentScript?.src || "https://nyfybod.github.io/portfolio/mosflowers/catalog/calculator.js").href;
  // Coordinates are in the asset's own viewBox: the bloom and lower tip of the stem.
  const roseSource = {width:512,height:768,headX:258,headY:150,baseX:242,baseY:761};
  const formatMoney = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const formatCount = new Intl.NumberFormat("ru-RU");
  const plural = new Intl.PluralRules("ru-RU");
  const priceText = n => formatMoney.format(n);
  const pieceText = n => formatCount.format(n) + " " + ({ one: "стебель", few: "стебля", many: "стеблей" }[plural.select(n)] || "стеблей");
  // Use integer kopecks in budget mode: never round up the affordable quantity.
  function calculate(mode, raw, unitPrice) {
    const value = raw.trim().replace(/[\s\u00a0\u202f]+/g, "");
    if (mode === "quantity") {
      if (!/^\d{1,4}$/.test(value) || Number(value) < 1 || Number(value)>maxQuantity) return { error: "Введите целое количество от 1 до 1 001." };
      const count = Number(value);
      return { count, title: "Стоимость цветов", total: priceText(count * unitPrice), detail: `${formatCount.format(count)} × ${priceText(unitPrice)} за стебель` };
    }
    const parts = /^(\d{1,9})(?:[,.](\d{1,2}))?$/.exec(value);
    if (!parts) return { error: "Введите бюджет от 0 до 999 999 999,99 ₽." };
    const kopecks = Number(parts[1]) * 100 + Number((parts[2] || "").padEnd(2, "0"));
    const affordable = Math.floor(kopecks / (unitPrice * 100));
    const count = Math.min(maxQuantity, affordable);
    const spent = count * unitPrice;
    const rest = (kopecks - spent * 100) / 100;
    return { count, title: "Поместится в бюджет", total: pieceText(count), detail: `Стоимость: ${priceText(spent)} · Остаток: ${priceText(rest)}${affordable>maxQuantity?" · Лимит букета: 1 001 стебель":""}` };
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
  // One stable central rose; then a balanced left/right fan. Later slots fill
  // the bouquet naturally instead of reshuffling the already visible stems.
  const rosePositions = [
    [160,65],[91,112],[229,112],[56,166],[264,166],[38,212],[282,212],
    [131,127],[189,127],[100,174],[220,174],[160,165],
    [111,62],[209,62],[55,96],[265,96],[35,143],[285,143],
    [83,213],[237,213],[160,211],
    [134,87],[186,87],[80,110],[240,110],[62,143],[258,143],
    [115,154],[205,154],[70,196],[250,196],[140,187],[180,187],
    [47,178],[273,178],[66,226],[254,226],[110,218],[210,218],[139,230],[181,230]
  ];
  function numberOfVisibleRoses(count) {
    if (count<=21) return count;
    const density = Math.log(count/21)/Math.log(maxQuantity/21);
    return Math.min(rosePositions.length,21+Math.ceil((rosePositions.length-21)*density));
  }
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
  function roseGraphic(index) {
    const [x,y]=rosePositions[index];
    const {width,height,headX,headY,baseX,baseY}=roseSource;
    const tieX=160,tieY=260;
    const sx=headX-baseX,sy=headY-baseY,tx=x-tieX,ty=y-tieY;
    const factor=Math.hypot(tx,ty)/Math.hypot(sx,sy);
    const angle=(Math.atan2(ty,tx)-Math.atan2(sy,sx))*180/Math.PI;
    const stem=svgEl("g",{"data-index":index});
    // The full cut-out pivots at the point where all stems are tied. Nothing
    // moves the tip, even while the new rose grows and rotates into place.
    const flower=svgEl("g",{class:"plant-head rose-plant plant-enter","data-index":index,transform:"translate("+tieX+" "+tieY+")"});
    const motion=svgEl("g",{class:"rose-motion"});
    motion.style.setProperty("--rose-entry-turn",index===0?"0deg":(x<tieX?9:-9)+"deg");
    const corolla=svgEl("g",{transform:"rotate("+angle+") scale("+factor+") translate("+(-baseX)+" "+(-baseY)+")"});
    const image=svgEl("image",{href:roseAsset,x:0,y:0,width,height,preserveAspectRatio:"xMidYMid meet"});
    corolla.append(image);motion.append(corolla);flower.append(motion);
    return {stem,flower,corolla,timer:null,leaving:false};
  }
  function plantGraphic(index, kind) {
    if(kind===0)return roseGraphic(index);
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
      const visible = kind===0?numberOfVisibleRoses(count):Math.min(count,positions.length);
      const speciesChanged = kind !== previousKind;
      const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      let newCount=0;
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
        const delay = reduced ? 0 : Math.min(newCount++ * 24, 160);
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
      if (this.shadowRoot) { if(this._outsidePointer)this.ownerDocument.addEventListener("pointerdown",this._outsidePointer,true);return; }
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
          .switch label{position:relative;cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent;z-index:1}
          .switch-indicator{position:absolute;inset:5px auto 5px 5px;width:calc((100% - 14px)/2);border-radius:100px;background:linear-gradient(155deg,#535e70d9 0%,#172431ec 38%,#0e1622e6 77%,#293645d6);border:1px solid #fff4;box-shadow:inset 0 1.5px 2px #ffffff42,inset 0 -2px 3px #ffffff24,0 4px 12px #192f4c38;transition:transform .55s cubic-bezier(.22,1.08,.32,1);z-index:0;pointer-events:none}
          .switch[data-mode="budget"] .switch-indicator{transform:translateX(calc(100% + 4px))}
          .switch input{position:absolute;width:1px;height:1px;opacity:0}
          .switch label span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:clamp(44px,4vw,57px);padding:6px clamp(4px,1vw,14px);border:1px solid transparent;border-radius:999px;font-size:clamp(13px,1.12vw,18px);font-weight:500;line-height:1.15;transition:scale .45s var(--ease),background .35s,color .3s,box-shadow .45s var(--ease)}
          .switch input:checked+span{color:#fff}
          .switch input:focus-visible+span,.flower-trigger:focus-visible,.number:focus-visible,.range:focus-visible{outline:2px solid #326fa2;outline-offset:3px}
          .row{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px}
          .field{display:grid;gap:8px;align-content:start;min-width:0}
          .flower-trigger,.number{width:100%;height:clamp(49px,4.2vw,64px);color:var(--ink,#101114);background:linear-gradient(165deg,#fff7,#fff3 58%,#fff6);border:1px solid #ffffff94;border-radius:999px;font:inherit;font-size:clamp(15px,1.08vw,21px);font-weight:500;padding:0 clamp(12px,1.5vw,20px);box-shadow:inset 0 1.5px 2px #fff9,inset 0 -2px 3px #fff7,0 6px 18px -8px #192f4c30;-webkit-backdrop-filter:saturate(152%) blur(8px);backdrop-filter:saturate(152%) blur(8px);transition:box-shadow .45s var(--ease),background .35s,scale .45s var(--ease)}
          .flower-field{position:relative;z-index:3}
          .flower-trigger{display:flex;align-items:center;text-align:left;gap:8px;cursor:pointer;padding-right:14px}
          .flower-value{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
          .chevron{display:block;width:17px;height:17px;flex-shrink:0;transition:transform .4s var(--ease);color:#363e4a}
          .flower-trigger[aria-expanded="true"] .chevron{transform:rotate(180deg)}
          .flower-menu{position:absolute;top:calc(100% + 8px);left:0;min-width:100%;width:max-content;max-width:min(300px,85vw);max-height:300px;overflow:auto;list-style:none;padding:6px;margin:0;border:1px solid #fffc;border-radius:22px;background:linear-gradient(165deg,#ffffffda,#edf6fbe8 56%,#f8faffef);box-shadow:inset 0 1.5px 2px #fff,inset 0 -2px 5px #fff8,0 16px 38px #192f4c26,0 3px 9px #192f4c1a;-webkit-backdrop-filter:saturate(152%) blur(20px);backdrop-filter:saturate(152%) blur(20px);opacity:0;visibility:hidden;transform:translateY(-8px) scale(.96);transform-origin:top left;pointer-events:none;transition:opacity .24s var(--ease),transform .42s var(--ease),visibility 0s .42s;z-index:10}
          .flower-menu[data-open="true"]{opacity:1;visibility:visible;transform:translateY(0) scale(1);pointer-events:auto;transition-delay:0s}
          .flower-option{display:flex;align-items:center;gap:14px;min-height:43px;padding:10px 12px;white-space:normal;line-height:1.28;border:1px solid transparent;border-radius:15px;cursor:pointer;font-size:15px;font-weight:500;letter-spacing:-.02em;transition:background .22s var(--ease),border-color .22s var(--ease),box-shadow .3s var(--ease)}
          .flower-option[data-active="true"]{background:#ffffffb8;border-color:#fff;box-shadow:inset 0 1px 2px #fff,0 2px 9px #192f4c12}
          .flower-option[aria-selected="true"]{color:#163d67;font-weight:600}
          .option-check{margin-left:auto;width:14px;height:14px;flex-shrink:0;opacity:0;transition:opacity .2s}
          .flower-option[aria-selected="true"] .option-check{opacity:1}
          .range-block{display:grid;gap:4px;min-width:0}
          .range-heading{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
          .range-heading output{font-size:clamp(16px,1.4vw,24px);font-weight:565;color:var(--ink,#101114)}
          .range{--progress:0%;appearance:none;-webkit-appearance:none;width:100%;height:34px;background:transparent;margin:0;cursor:pointer;outline-offset:3px;border-radius:999px;touch-action:pan-y}
          .range::-webkit-slider-runnable-track{height:8px;border-radius:999px;background:linear-gradient(90deg,#364a63d6 0%,#536d8fbc var(--progress),#ffffff99 var(--progress),#ffffff99 100%);box-shadow:inset 0 1px 2px #182d4633,inset 0 -1px 2px #fff8,0 1px 2px #fff7}
          .range::-moz-range-track{height:8px;border-radius:999px;background:linear-gradient(90deg,#364a63d6 0%,#536d8fbc var(--progress),#ffffff99 var(--progress),#ffffff99 100%);box-shadow:inset 0 1px 2px #182d4633,inset 0 -1px 2px #fff8}
          .range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:29px;height:29px;border:1px solid #fffb;border-radius:50%;margin-top:-10.5px;background:radial-gradient(ellipse at 30% 20%,#fff 0%,#ffffffcc 40%,#e0edfcaa 80%);box-shadow:inset 0 1.5px 2px #fff,inset 0 -2px 3px #ffffffbd,0 4px 10px #192f4c38;transition:scale .3s var(--ease)}
          .range::-moz-range-thumb{width:27px;height:27px;border:1px solid #fffb;border-radius:50%;background:radial-gradient(ellipse at 30% 20%,#fff 0%,#ffffffcc 40%,#e0edfcaa 80%);box-shadow:inset 0 1.5px 2px #fff,inset 0 -2px 3px #ffffffbd,0 4px 10px #192f4c38}
          .range:active::-webkit-slider-thumb{scale:1.12}
          .range-limits{display:flex;justify-content:space-between;font-size:12px;letter-spacing:-.016em;color:#44464e}
          .range-note{margin-top:4px;font-size:12px;line-height:1.35;color:#44464e}
          .number[aria-invalid="true"]{border:1px solid #a03e44}
          @media (hover:hover){.switch label:hover span,.flower-trigger:hover,.number:hover{scale:1.025}.switch input:not(:checked)+span:hover{background:#ffffff45}.flower-trigger:hover,.number:hover{background:#ffffff9c}}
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
          .rose-plant.plant-enter > .rose-motion{transform-origin:0 0;transform-box:view-box;animation:roseIn .72s cubic-bezier(.22,1,.36,1) var(--plant-delay,0ms) both}
          @keyframes roseIn{from{opacity:0;transform:rotate(var(--rose-entry-turn,0deg)) scale(.72)}to{opacity:1;transform:rotate(0deg) scale(1)}}
          .plant-exit{animation:plantOut .24s ease both}
          .ribbon{transition:opacity .25s ease}
          .ribbon-hidden{opacity:0}
          @keyframes stemGrow{from{stroke-dashoffset:1;opacity:0}to{stroke-dashoffset:0;opacity:1}}
          @keyframes leafShow{from{opacity:0}to{opacity:1}}
          @keyframes bloomIn{from{opacity:0;transform:translateY(6px) scale(.37)}to{opacity:1;transform:translateY(0) scale(1)}}
          @keyframes plantOut{to{opacity:0}}
          @media (prefers-reduced-motion:reduce){.plant-enter .main-stem,.plant-enter .leaf,.plant-head.plant-enter > g,.plant-exit{animation:none!important}.rose-plant.plant-enter > .rose-motion{animation:none!important}.ribbon,.box,.switch span,.switch-indicator,.flower-trigger,.flower-menu,.chevron,.flower-option,.number,.range{transition:none!important}}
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
              <div class="switch" id="mode-switch" data-mode="quantity">
                <span class="switch-indicator" aria-hidden="true"></span>
                <label><input type="radio" name="calc-mode" value="quantity" checked><span>По количеству</span></label>
                <label><input type="radio" name="calc-mode" value="budget"><span>По бюджету</span></label>
              </div>
            </fieldset>
            <div class="row">
              <div class="field flower-field" id="flower-field">
                <span class="field-title" id="flower-label">Цветок</span>
                <button class="flower-trigger" id="flower" type="button" role="combobox" aria-labelledby="flower-label flower-value" aria-haspopup="listbox" aria-controls="flower-menu" aria-expanded="false">
                  <span class="flower-value" id="flower-value">Садовая роза</span><svg class="chevron" aria-hidden="true" viewBox="0 0 18 18" fill="none"><path d="m4 7 5 5 5-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <ul role="listbox" aria-labelledby="flower-label" aria-hidden="true" class="flower-menu" id="flower-menu" data-open="false"></ul>
              </div>
              <label class="field"><span class="field-title" id="amount-label">Количество, шт.</span><input id="amount" class="number" type="text" inputmode="numeric" value="1" autocomplete="off" aria-describedby="unit"></label>
            </div>
            <div class="range-block">
              <div class="range-heading"><label for="quantity-range" class="field-title">Количество цветов</label><output id="range-value" for="quantity-range">1</output></div>
              <input id="quantity-range" type="range" class="range" min="1" max="1001" step="1" value="1" aria-describedby="range-note">
              <div class="range-limits" aria-hidden="true"><span>1</span><span>1 001</span></div>
              <p id="range-note" class="range-note">Плавно соберите букет от 1 до 1 001 цветка.</p>
            </div>
            <p class="unit" id="unit"></p>
          </div>
          <div class="result">
            <div class="readout" id="readout" role="status" aria-live="polite" aria-atomic="true">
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

      const flower=find("flower"), menu=find("flower-menu"), dropdown=find("flower-field"), amount=find("amount"), range=find("quantity-range");
      let kind=0,active=0,open=false;
      const options=[];
      for(const [index,item] of stems.entries()){
        const option=document.createElement("li");
        option.id="flower-option-"+index;
        option.className="flower-option";
        option.setAttribute("role","option");
        option.setAttribute("aria-selected",String(index===kind));
        option.textContent=item.name;
        const check=svgEl("svg",{class:"option-check","aria-hidden":"true",viewBox:"0 0 16 16",fill:"none"});
        check.innerHTML='<path d="m3 8 3.5 3.5L13 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
        option.append(check);menu.append(option);options.push(option);
        option.addEventListener("pointermove",()=>{if(open)setActive(index)});
        option.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")e.preventDefault()});
        option.addEventListener("click",()=>selectKind(index));
      }
      function setActive(index){
        if(index<0||index>=options.length)return;
        active=index;
        for(const [i,option]of options.entries())option.setAttribute("data-active",String(i===index));
        if(open)flower.setAttribute("aria-activedescendant",options[index].id);
      }
      function toggleMenu(next){
        open=next;
        flower.setAttribute("aria-expanded",String(open));
        menu.setAttribute("aria-hidden",String(!open));
        menu.setAttribute("data-open",String(open));
        if(open)setActive(kind);else flower.removeAttribute("aria-activedescendant");
      }
      function selectKind(index){
        kind=index;find("flower-value").textContent=stems[kind].name;
        for(const [i,option]of options.entries())option.setAttribute("aria-selected",String(i===kind));
        toggleMenu(false);flower.focus({preventScroll:true});update(true);
      }
      flower.addEventListener("click",()=>toggleMenu(!open));
      flower.addEventListener("keydown",event=>{
        const key=event.key;
        if(key==="ArrowDown"||key==="ArrowUp"){
          event.preventDefault();
          if(!open){toggleMenu(true);return;}
          setActive(Math.min(options.length-1,Math.max(0,active+(key==="ArrowDown"?1:-1))));
        }else if(key==="Home"||key==="End"){
          event.preventDefault();if(!open)toggleMenu(true);setActive(key==="Home"?0:options.length-1);
        }else if(key==="Enter"||key===" "){
          event.preventDefault();if(open)selectKind(active);else toggleMenu(true);
        }else if(key==="Escape"&&open){
          event.preventDefault();event.stopPropagation();toggleMenu(false);
        }else if(key==="Tab"&&open)toggleMenu(false);
        else if(open&&key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
          const index=stems.findIndex(item=>item.name.toLocaleLowerCase("ru").startsWith(key.toLocaleLowerCase("ru")));
          if(index>=0){event.preventDefault();setActive(index)}
        }
      });
      dropdown.addEventListener("focusout",event=>{if(open&&!dropdown.contains(event.relatedTarget))toggleMenu(false)});
      this._outsidePointer=event=>{if(open&&!event.composedPath().includes(dropdown))toggleMenu(false)};
      this.ownerDocument.addEventListener("pointerdown",this._outsidePointer,true);

      const drawBouquet = createBouquet(find);
      let previewFrame=0,previewArgs;
      function queuePreview(count,kind,invalid,immediate){
        previewArgs=[count,kind,invalid];
        if(immediate||typeof requestAnimationFrame!=="function"){
          if(previewFrame&&typeof cancelAnimationFrame==="function")cancelAnimationFrame(previewFrame);
          previewFrame=0;drawBouquet(...previewArgs);return;
        }
        if(!previewFrame)previewFrame=requestAnimationFrame(()=>{previewFrame=0;drawBouquet(...previewArgs)});
      }
      const values = { quantity: "1", budget: "3000" };
      let mode = "quantity";
      const update = (immediate=false) => {
        values[mode] = amount.value;
        const { price } = stems[kind];
        find("calc-box").setAttribute("data-flower",String(kind));
        find("unit").textContent = 'Цена за 1 стебель: '+priceText(price);
        const answer = calculate(mode, amount.value, price);
        const count=answer.count||0;
        const thumb=Math.max(1,count);
        if(!answer.error)range.value=String(thumb);
        range.style.setProperty("--progress",((Number(range.value)-1)/(maxQuantity-1)*100)+"%");
        range.setAttribute("aria-valuetext",answer.error?pieceText(Number(range.value)):count===0?"1 стебель (минимум ползунка), сейчас по бюджету 0":pieceText(count));
        find("range-value").textContent=answer.error?"—":formatCount.format(count);
        find("range-note").textContent=mode==="budget"?"Ползунок задаёт бюджет выбранного количества. Максимум — 1 001 цветок.":"Плавно соберите букет от 1 до 1 001 цветка.";
        amount.setAttribute("aria-invalid", String(Boolean(answer.error)));
        find("result-title").textContent = answer.error ? "Проверьте значение" : answer.title;
        find("total").textContent = answer.error ? "—" : answer.total;
        find("detail").textContent = answer.error || answer.detail;
        queuePreview(count,kind,Boolean(answer.error),immediate);
      };
      for (const radio of root.querySelectorAll('input[name="calc-mode"]')) {
        radio.addEventListener("change", () => {
          if (!radio.checked) return;
          mode = radio.value;
          const budget = mode === "budget";
          find("mode-switch").setAttribute("data-mode",mode);
          find("amount-label").textContent = budget ? "Бюджет, ₽" : "Количество, шт.";
          amount.inputMode = budget ? "decimal" : "numeric";
          amount.value = values[mode];
          update(true);
          if(!(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
            for(const element of [find("amount-label"),amount,find("readout")]){
              if(element?.animate)element.animate([{opacity:.42,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:420,easing:"cubic-bezier(.22,1,.36,1)"});
            }
          }
        });
      }
      amount.addEventListener("input",()=>update());
      range.addEventListener("input",()=>{
        const count=Number(range.value);
        amount.value=String(mode==="budget"?count*stems[kind].price:count);
        update();
      });
      update(true);
    }
    disconnectedCallback(){if(this._outsidePointer)this.ownerDocument.removeEventListener("pointerdown",this._outsidePointer,true);}
  }
  customElements.define("flower-calculator", FlowerCalculator);
})();
