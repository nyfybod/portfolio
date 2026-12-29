/* MosFlowers — shared liquid-glass navigation. Enhances real links without replacing navigation. */
(() => {
  "use strict";
  if (document.getElementById("mf-glass-navigation-style")) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const css = document.createElement("style");
  css.id = "mf-glass-navigation-style";
  css.textContent = `
[data-mf-nav-optic] { display:none; }
.mf-glass-ready { position:relative; isolation:isolate; --mf-nav-fg:#fff; --mf-nav-tint:#0e1622ce; --mf-nav-beam:#ffffff48; --mf-nav-edge:#ffffff8c; --mf-nav-shade:#192f4c38; }
.mf-glass-ready > a { position:relative; z-index:1; color:inherit!important; background:transparent!important; -webkit-tap-highlight-color:transparent; }
.mf-glass-ready > a::after { display:none!important; }
.mf-glass-ready > a:focus-visible { outline:2px solid currentColor; outline-offset:2px; border-radius:100px; }
.header.dark .mf-glass-ready { --mf-nav-tint:#ffffff27; --mf-nav-beam:#ffffff50; --mf-nav-edge:#ffffff9a; --mf-nav-shade:#0005; }
.mf-glass-ready > .mf-nav-lens, .mf-glass-ready > .mf-nav-labels { display:block; position:absolute; pointer-events:none; user-select:none; opacity:0; transition:opacity .22s cubic-bezier(.22,1,.36,1); }
.mf-glass-ready.mf-nav-visible > :is(.mf-nav-lens,.mf-nav-labels) { opacity:1; }
.mf-nav-lens { top:0; left:0; width:0; height:0; border-radius:1000px; z-index:0; --mf-nav-x:24%; --mf-nav-y:-30%; isolation:isolate; }
.mf-nav-lens::before,.mf-nav-lens::after { content:""; position:absolute; inset:0; border-radius:inherit; }
.mf-nav-lens::before {
  background:radial-gradient(ellipse 52% 105% at var(--mf-nav-x) var(--mf-nav-y),var(--mf-nav-beam),transparent 83%),linear-gradient(168deg,#ffffff1a,transparent 52%,#ffffff1a),var(--mf-nav-tint);
  -webkit-backdrop-filter:var(--mf-nav-refract,blur(0px)) saturate(152%) blur(5px);
  backdrop-filter:var(--mf-nav-refract,blur(0px)) saturate(152%) blur(5px);
  box-shadow:inset 0 1.5px 2px #ffffff94,inset 0 -2px 3px #ffffff53,inset 0 -4px 8px #42527916,inset 2px 3px 4px #ffffff2a,0 1px 2px #2239570c,0 6px 20px -4px var(--mf-nav-shade);
  transition:background-color .3s,box-shadow .3s;
}
.mf-nav-lens::after {
  background:linear-gradient(145deg,var(--mf-nav-edge) 3%,#fff5 27%,#ffffff16 39%,#47699121 54%,#fff6 78%,var(--mf-nav-edge) 95%);
  padding:1.2px; -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
  -webkit-mask-composite:xor; mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); mask-composite:exclude;
}
.mf-glass-ready > .mf-nav-labels { inset:0; z-index:2; clip-path:inset(0 100% 100% 0); color:var(--mf-nav-fg); }
.mf-nav-copy { position:absolute; display:block; box-sizing:border-box; margin:0; border:0; white-space:nowrap; color:inherit; }
.panel .mf-glass-ready.mf-nav-mobile { gap:3px; }
.panel .mf-glass-ready.mf-nav-mobile > a { border:0; border-radius:100px; padding:16px 18px; }
@media (prefers-reduced-motion:reduce) {
  .mf-glass-ready > :is(.mf-nav-lens,.mf-nav-labels), .mf-nav-lens::before { transition:none; }
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration:0s!important; }
}
@media (forced-colors:active) {
  .mf-glass-ready > :is(.mf-nav-lens,.mf-nav-labels) { display:none!important; }
  .mf-glass-ready > a:is([aria-current]:not([aria-current="false"]),.catalog-current,.active,:hover,:focus-visible) { outline:2px solid Highlight; outline-offset:0; }
}
@media (prefers-reduced-motion:no-preference) {
  .header .navigation.mf-glass-ready { view-transition-name:mf-navigation-rail; }
  ::view-transition-group(mf-navigation-rail) { animation-duration:.38s; animation-timing-function:cubic-bezier(.22,1,.36,1); }
  ::view-transition-old(mf-navigation-rail), ::view-transition-new(mf-navigation-rail) { animation-duration:.26s; }
  ::view-transition-old(root), ::view-transition-new(root) { animation-duration:.24s; }
}
`;
  // Cross-document transitions may opt in through an early static head rule on both pages.
  // Deferred styles are too late for reliable cross-document opt-in. The real links also work without it.
  document.head.append(css);

  const main = document.querySelector(".header .navigation");
  if (!main) return;

  const NS = "http://www.w3.org/2000/svg";
  const canRefract = !!window.chrome && CSS.supports("backdrop-filter", 'url("#lens")');
  let nextFilter = 0;
  let defs;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  function opticalFilter(w, h, lens, old) {
    if (!canRefract || w < 1 || h < 1) return old;
    w = Math.round(w); h = Math.round(h);
    if (old && old.w === w && old.h === h) return old;
    // The same edge displacement map used by MosFlowers' other .liquid controls.
    // Keep it independent of the original #lenses observer, which owns its own filters.
    try {
      if (!defs) {
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
        svg.setAttribute("aria-hidden", "true");
        svg.style.cssText = "position:absolute;overflow:hidden;pointer-events:none";
        defs = document.createElementNS(NS, "defs"); svg.append(defs); document.body.append(svg);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d"); if (!ctx) return old;
      const img = ctx.createImageData(w, h), radius = h / 2, edge = Math.min(9, radius * .34);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = Math.min(w - radius, Math.max(radius, x + .5)) - x - .5;
        const dy = radius - y - .5, len = Math.hypot(dx, dy);
        const amount = 123 * (1 - clamp((radius - len) / edge, 0, 1)) ** 2 / (len || 1);
        const k = (y * w + x) * 4;
        img.data[k] = 127.5 + dx * amount; img.data[k+1] = 127.5 + dy * amount;
        img.data[k+2] = 128; img.data[k+3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      const filter = document.createElementNS(NS, "filter");
      filter.id = "mf-nav-optic-" + ++nextFilter;
      for (const [k,v] of Object.entries({x:"0",y:"0",width:"100%",height:"100%","color-interpolation-filters":"sRGB"})) filter.setAttribute(k,v);
      const image = document.createElementNS(NS, "feImage");
      for (const [k,v] of Object.entries({href:canvas.toDataURL(),width:"100%",height:"100%",preserveAspectRatio:"none",result:"lens"})) image.setAttribute(k,v);
      const map = document.createElementNS(NS, "feDisplacementMap");
      for (const [k,v] of Object.entries({in:"SourceGraphic",in2:"lens",scale:String(Math.min(26,h*.46)),xChannelSelector:"R",yChannelSelector:"G"})) map.setAttribute(k,v);
      filter.append(image,map); defs.append(filter);
      lens.style.setProperty("--mf-nav-refract", "url(#"+filter.id+")");
      if (old) old.filter.remove();
      return {filter,w,h};
    } catch { return old; } // Plain saturate/blur is also a first-class glass fallback.
  }

  const linksOf = nav => Array.from(nav.children).filter(el => el.matches("a[href]"));
  function activeLink(nav) {
    const links = linksOf(nav);
    return links.find(a => a.matches('[aria-current="page"],.catalog-current')) ||
      links.find(a => a.matches('[aria-current]:not([aria-current="false"]),.active,[data-active="true"]')) || null;
  }

  // A single spring-driven lens per navigation, with a matching text mask. Only the
  // area inside the dark glass is painted white, even while passing another label.
  function enhance(nav, mobile) {
    for (const el of nav.querySelectorAll(":scope > [data-mf-nav-optic]")) el.remove();
    const links = linksOf(nav);
    const lens = document.createElement("span"), labels = document.createElement("span");
    lens.className = "mf-nav-lens"; labels.className = "mf-nav-labels";
    for (const el of [lens, labels]) {
      el.setAttribute("data-mf-nav-optic", "");
      el.setAttribute("aria-hidden", "true");
    }
    const copies = links.map(a => {
      const copy = document.createElement("span");
      copy.className = "mf-nav-copy";
      copy.textContent = a.textContent;
      labels.append(copy);
      return copy;
    });
    nav.append(lens,labels);
    nav.classList.add("mf-glass-ready");
    if (mobile) nav.classList.add("mf-nav-mobile");
    const abort = new AbortController();
    const on = (el,type,fn,opts={}) => el.addEventListener(type,fn,{...opts,signal:abort.signal});
    let geometry = new Map(), current, target, velocity = [0,0,0,0,0];
    let hover=null, focus=null, held=null, pending=null, timer=0, pointer=null;
    let frame=0, refreshFrame=0, when=0, shown=false, ready=false, destroyed=false;
    let optic=null, W=0, H=0, sx=0, sy=0;
    const find = t => t instanceof Element ? links.find(a => a === t || a.contains(t)) || null : null;
    const active = () => {
      if (mobile) {
        const desktop = activeLink(main);
        if (desktop) {
          const corresponding = links.find(a => a.getAttribute("href") === desktop.getAttribute("href"));
          if (corresponding) return corresponding;
        }
      }
      return activeLink(nav);
    };
    function place() {
      if (!current || !W || !H) return;
      const stretchX = mobile ? 0 : Math.min(13,Math.abs(velocity[0])*.012);
      const stretchY = mobile ? Math.min(9,Math.abs(velocity[1])*.012) : 0;
      const pressed = clamp(current[4],0,1);
      const w = clamp(current[2]*(1-.04*pressed)+stretchX,1,W), h = clamp(current[3]*(1-.07*pressed)+stretchY,1,H);
      const x = clamp(current[0]-w/2,0,W-w), y = clamp(current[1]-h/2,0,H-h);
      lens.style.transform = "translate3d("+x.toFixed(2)+"px,"+y.toFixed(2)+"px,0)";
      lens.style.width = w.toFixed(2)+"px"; lens.style.height = h.toFixed(2)+"px";
      labels.style.clipPath = "inset("+y.toFixed(2)+"px "+(W-x-w).toFixed(2)+"px "+(H-y-h).toFixed(2)+"px "+x.toFixed(2)+"px round "+(h/2).toFixed(2)+"px)";
      if (pointer && !reduced.matches) {
        lens.style.setProperty("--mf-nav-x",clamp((pointer[0]-x)/w*100,-25,125).toFixed(1)+"%");
        lens.style.setProperty("--mf-nav-y",clamp((pointer[1]-y)/h*100,-35,135).toFixed(1)+"%");
      } else {
        lens.style.removeProperty("--mf-nav-x"); lens.style.removeProperty("--mf-nav-y");
      }
    }
    function step(now) {
      frame=0;
      if (!target || !current || destroyed) return;
      let seconds = Math.min(.035,Math.max(.001,(now-when)/1000));
      when=now;
      // Substeps keep the lightly underdamped spring stable at 60/120Hz and after stalls.
      while(seconds>0) {
        const dt=Math.min(.008,seconds); seconds-=dt;
        for(let i=0;i<5;i++) {
          velocity[i] += (295*(target[i]-current[i])-25*velocity[i])*dt;
          current[i] += velocity[i]*dt;
        }
      }
      if (current.every((v,i)=>Math.abs(v-target[i])<.08 && Math.abs(velocity[i])<.8)) {
        current=target.slice(); velocity.fill(0); place(); return;
      }
      place(); frame=requestAnimationFrame(step);
    }
    function move(snap=false) {
      if (!ready || destroyed) return;
      const selected=active();
      if (pending && selected===pending) { pending=null; clearTimeout(timer); }
      const link=held || pending || focus || hover || selected;
      const box=link && geometry.get(link);
      if (!box || !box[2] || !box[3]) {
        shown=false; nav.classList.remove("mf-nav-visible");
        target=null; cancelAnimationFrame(frame); frame=0; velocity.fill(0); return;
      }
      const wasShown=shown, previous=target;
      target=box.concat(held?1:0);
      if (!wasShown || !current || snap || reduced.matches) {
        cancelAnimationFrame(frame); frame=0; current=target.slice(); velocity.fill(0); place();
      } else if (!previous || target.some((v,i)=>Math.abs(v-previous[i])>.08)) {
        if (!frame) { when=performance.now(); frame=requestAnimationFrame(step); }
      } else place();
      if (!wasShown || !previous || Math.abs(target[2]-previous[2])>.5 || Math.abs(target[3]-previous[3])>.5)
        optic=opticalFilter(target[2],target[3],lens,optic);
      shown=true; nav.classList.add("mf-nav-visible");
    }
    function measure(snap=false) {
      if (destroyed || !nav.offsetWidth || !nav.offsetHeight) { ready=false; return; }
      // Convert rendered coordinates back to local CSS pixels, including a modal's
      // entrance transform. This avoids a shifted lens in the mobile menu.
      const bounds=nav.getBoundingClientRect();
      W=nav.clientWidth; H=nav.clientHeight;
      sx=bounds.width/nav.offsetWidth || 1; sy=bounds.height/nav.offsetHeight || 1;
      const originX=bounds.left+nav.clientLeft*sx, originY=bounds.top+nav.clientTop*sy;
      links.forEach((a,i)=>{
        const b=a.getBoundingClientRect(), left=(b.left-originX)/sx, top=(b.top-originY)/sy;
        const w=b.width/sx, h=b.height/sy;
        geometry.set(a,[left+w/2,top+h/2,w,h]);
        const st=getComputedStyle(a), copy=copies[i];
        for(const name of ["fontFamily","fontSize","fontWeight","fontStyle","fontStretch","fontVariationSettings","fontOpticalSizing","lineHeight","letterSpacing","textAlign","textTransform","paddingTop","paddingRight","paddingBottom","paddingLeft"]) copy.style[name]=st[name];
        Object.assign(copy.style,{left:left+"px",top:top+"px",width:w+"px",height:h+"px"});
      });
      const first=!ready; ready=true;
      move(snap || first);
    }
    function queueMeasure() {
      if (refreshFrame || destroyed) return;
      refreshFrame=requestAnimationFrame(()=>{ refreshFrame=0; measure(); });
    }
    function point(e) {
      const b=nav.getBoundingClientRect();
      pointer=[(e.clientX-b.left)/((b.width/nav.offsetWidth)||1),(e.clientY-b.top)/((b.height/nav.offsetHeight)||1)];
    }
    function track(e) {
      if (e.pointerType!=="mouse" && e.pointerType!=="pen") return;
      point(e);
      const link=find(e.target);
      const fromKeyboard=!!focus && e.type==="pointermove";
      if(fromKeyboard) focus=null;
      if (link && (link!==hover || fromKeyboard)) { hover=link; move(); }
      else if(shown && !frame) place();
    }
    on(nav,"pointermove",track,{passive:true});
    on(nav,"pointerover",track,{passive:true});
    on(nav,"pointerleave",()=>{ hover=null; pointer=null; move(); });
    on(nav,"focusin",e=>{ const a=find(e.target); focus=a && a.matches(":focus-visible") ? a : null; move(); });
    on(nav,"focusout",e=>{ if (!nav.contains(e.relatedTarget)) { focus=null; move(); } });
    on(nav,"pointerdown",e=>{ if(e.button!==0) return; held=find(e.target); if(held){ point(e); move(); } },{passive:true});
    function release() { if (held) { held=null; move(); } }
    on(window,"pointerup",release,{passive:true});
    on(window,"pointercancel",release,{passive:true});
    on(nav,"click",e=>{
      const a=find(e.target);
      if (!a || e.button!==0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || a.target==="_blank" || a.hasAttribute("download")) return;
      pending=a; held=null; clearTimeout(timer);
      timer=setTimeout(()=>{pending=null;move();},1150);
      move();
    },{capture:true});
    on(window,"resize",queueMeasure,{passive:true});
    on(window,"pageshow",()=>{ pending=null; hover=null; focus=null; held=null; pointer=null; clearTimeout(timer); measure(true); });
    // A native transition may still be skipped by the browser. Always preserve regular navigation.
    on(window,"pageswap",e=>{ if (pending) move(true); e.viewTransition?.ready.catch(()=>{}); });
    on(window,"pagereveal",e=>{ e.viewTransition?.ready.catch(()=>{}); });
    on(reduced,"change",()=>measure(true));
    if (document.fonts) document.fonts.ready.then(()=>{if(!destroyed)measure(true);});
    const ro=typeof ResizeObserver==="function"?new ResizeObserver(queueMeasure):null;
    ro?.observe(nav); links.forEach(a=>ro?.observe(a));
    const mo=new MutationObserver(()=>move());
    // Observe the scrollspy/active state of the real links, not our animation's own styles.
    for(const a of links) mo.observe(a,{attributes:true,attributeFilter:["aria-current","class","data-active"]});
    if (mobile) for(const a of linksOf(main)) mo.observe(a,{attributes:true,attributeFilter:["aria-current","class","data-active"]});
    measure(true);
    return {
      nav, refresh:queueMeasure,
      destroy() {
        destroyed=true; abort.abort(); ro?.disconnect(); mo.disconnect();
        clearTimeout(timer); cancelAnimationFrame(frame); cancelAnimationFrame(refreshFrame);
        optic?.filter.remove(); lens.remove(); labels.remove();
        nav.classList.remove("mf-glass-ready","mf-nav-visible","mf-nav-mobile");
      }
    };
  }

  enhance(main,false);
  // On the main page the existing mobile panel clones .navigation.innerHTML.
  // Remove only copied, inert decorative spans and enhance the real dialog links.
  let panelController=null;
  function refreshMobile() {
    const nav=document.querySelector('dialog[data-type="menu"][open] .panel-content nav, #catalog-menu[open] nav');
    if (panelController && panelController.nav!==nav) {
      panelController.destroy(); panelController=null;
    }
    if (nav && !panelController) panelController=enhance(nav,true);
    else panelController?.refresh();
  }
  for(const dialog of document.querySelectorAll('dialog[aria-labelledby="panel-title"], #catalog-menu')) {
    const observer=new MutationObserver(refreshMobile);
    observer.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:["open","data-type"]});
  }
  refreshMobile();
})();
