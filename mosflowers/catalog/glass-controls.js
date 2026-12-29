"use strict";
(function(){
const CONTROL_STYLES="\n/* Native controls remain as the form's source of truth. */\n#catalog-controls .glass-field.mf-select-enhanced select,#catalog-controls .glass-field.mf-select-enhanced>.select-icon{display:none!important}\n#catalog-controls .mf-select-enhanced{--tint:#ffffff57}\n#catalog-controls .mf-select-trigger{width:100%;height:100%;min-width:0;padding:0 2.5em 0 1.15em;position:relative;display:flex;align-items:center;text-align:left;border:0;border-radius:inherit;background:transparent;font:inherit;font-weight:500;line-height:1.25;font-size:clamp(15px,1.07vw,20px);color:var(--ink,#101114);-webkit-tap-highlight-color:transparent;transition:scale .45s var(--ease,cubic-bezier(.22,1,.36,1))}\n#catalog-controls .mf-select-trigger:active{scale:.97 .94}\n#catalog-controls .mf-select-trigger:focus-visible{outline:2px solid #0064cd;outline-offset:3px}\n#catalog-controls .mf-select-trigger[aria-expanded=true]{outline:none}\n#catalog-controls .mf-select-trigger .mf-select-value{display:block;width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transform-origin:left center}\n#catalog-controls .mf-select-trigger .mf-select-chevron{position:absolute;right:1.1em;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7px;stroke-linecap:round;stroke-linejoin:round;transition:rotate .45s cubic-bezier(.22,1.16,.36,1)}\n#catalog-controls .mf-select-trigger[aria-expanded=true] .mf-select-chevron{rotate:180deg}\n#catalog-controls .mf-select-enhanced:has(.mf-select-trigger[aria-expanded=true]){--tint:#ffffff8a;--beam:#ffffff94}\n.mf-glass-menu{position:fixed!important;z-index:20;isolation:isolate;box-sizing:border-box;overflow:clip;display:flex;flex-direction:column;margin:0;padding:6px;border:0;border-radius:clamp(22px,1.9vw,30px)!important;background:none!important;color:var(--ink,#101114);--tint:#ffffff9a;--mist:24px;--sun:-22%;--beam:#ffffffd8;--edge:#fffffff4;--shade:#22223f30;box-shadow:0 16px 38px -13px #1a203a35;transform:translate3d(0,var(--lift,-8px),0) scale(.965,.92);opacity:0;pointer-events:none;transform-origin:var(--menu-origin,top center);transition:transform .39s cubic-bezier(.22,1.22,.36,1),opacity .24s var(--ease,cubic-bezier(.22,1,.36,1))}\n.mf-glass-menu[hidden]{display:none!important}\n.mf-glass-menu:before{background:radial-gradient(ellipse 75% 72% at var(--shine,24%) var(--sun,-22%),#ffffffe2,transparent 83%),linear-gradient(160deg,#ffffff30 0%,#f7f1ff36 50%,#dcecff35 100%),var(--tint)!important;-webkit-backdrop-filter:var(--refract,blur(0px)) saturate(152%) blur(var(--mist))!important;backdrop-filter:var(--refract,blur(0px)) saturate(152%) blur(var(--mist))!important}\n.mf-glass-menu:after{padding:1.35px!important}\n.mf-glass-menu[data-open=true]{opacity:1;transform:translate3d(0,0,0) scale(1,1);pointer-events:auto}\n.mf-glass-menu .mf-option-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#b9b8cb66 transparent;position:relative;border-radius:inherit}\n.mf-glass-menu .mf-option{padding:.78em 2.4em .78em 1em;min-height:44px;display:flex;align-items:center;position:relative;white-space:normal;overflow-wrap:anywhere;border-radius:20px;letter-spacing:-.02em;line-height:1.18;font-weight:500;font-size:clamp(15px,1.06vw,19px);color:#101114;cursor:pointer;transition:background .22s var(--ease,cubic-bezier(.22,1,.36,1)),color .22s,scale .33s var(--ease,cubic-bezier(.22,1,.36,1));-webkit-tap-highlight-color:transparent}\n.mf-glass-menu .mf-option[aria-disabled=true]{opacity:.45;cursor:default}\n.mf-glass-menu .mf-option[data-active=true]:not([aria-disabled=true]):not([aria-selected=true]),.mf-glass-menu .mf-option:not([aria-disabled=true]):not([aria-selected=true]):hover{background:#ffffffa8}\n.mf-glass-menu .mf-option[data-active=true]{outline:1px solid #ffffffbe;outline-offset:-1px}\n.mf-glass-menu .mf-option[aria-selected=true]{color:white;background:#0e1622de;box-shadow:inset 0 1px 3px #ffffff28,inset 0 -2px 6px #0000000e,0 3px 8px #192f4c18}\n.mf-glass-menu .mf-option:active:not([aria-disabled=true]){scale:.97}\n.mf-glass-menu .mf-option svg{position:absolute;right:1em;width:1em;height:1em;opacity:0;scale:.7;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:scale .34s cubic-bezier(.22,1.22,.36,1),opacity .22s}\n.mf-glass-menu .mf-option[aria-selected=true] svg{opacity:1;scale:1}\n#catalog-controls .tabs.mf-segmented{position:relative;isolation:isolate}\n#catalog-controls .tabs.mf-segmented .mf-segment-indicator{position:absolute;top:0;left:0;display:block;z-index:0;pointer-events:none;border-radius:999px;background:#0e1622de;box-shadow:inset 0 1.5px 3px #ffffff30,inset 0 -2px 5px #00000016,0 3px 10px #192f4c23;will-change:transform,width,height}\n#catalog-controls .tabs.mf-segmented[data-animated=true] .mf-segment-indicator{transition:transform .56s cubic-bezier(.22,1.26,.36,1),width .56s cubic-bezier(.22,1.18,.36,1),height .48s cubic-bezier(.22,1,.36,1)}\n#catalog-controls .tabs.mf-segmented label{z-index:1}\n#catalog-controls .tabs.mf-segmented[data-ready=true] input:checked+span{background:transparent!important;color:#fff}\n#catalog-controls .tabs.mf-segmented[data-ready=true] input:not(:checked)+span{color:inherit;background:transparent}\n@media(hover:hover){#catalog-controls .tabs.mf-segmented[data-ready=true] input:not(:checked)+span:hover{background:#ffffff45}}\n@media(max-width:680px){#catalog-controls .mf-select-trigger{font-size:16px}.mf-glass-menu .mf-option{min-height:45px;font-size:16px}.mf-glass-menu{border-radius:24px!important;padding:5px}}\n@media(prefers-reduced-motion:reduce){.mf-glass-menu,.mf-glass-menu .mf-option,.mf-glass-menu .mf-option svg,#catalog-controls .mf-select-trigger,#catalog-controls .mf-select-chevron,#catalog-controls .tabs.mf-segmented .mf-segment-indicator{transition:none!important;animation:none!important}}\n";
function initGlassControls(){
  "use strict";
  if(document.documentElement.dataset.mfGlassControls==="true")return;
  const form=document.querySelector("#catalog-controls");
  if(!form)return;
  document.documentElement.dataset.mfGlassControls="true";
  const style=document.createElement("style");style.id="mf-glass-controls-styles";style.textContent=CONTROL_STYLES;document.head.append(style);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const svgNS="http://www.w3.org/2000/svg";
  const canWarp=typeof CSS!=="undefined"&&CSS.supports("backdrop-filter",'url("#lens")')&&!!window.chrome;
  const normalize=s=>String(s).toLocaleLowerCase("ru").replace(/ё/g,"е").trim();
  const states=[];
  let opened=null,resizeFrame=0;
  let filterCounter=0;
  function glyph(path,cls){
    const svg=document.createElementNS(svgNS,"svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");if(cls)svg.setAttribute("class",cls);
    const p=document.createElementNS(svgNS,"path");p.setAttribute("d",path);svg.append(p);return svg
  }
  // The same canvas displacement technique as the main MosFlowers pill controls,
  // adjusted for tall rounded-rectangle menus rather than only capsules.
  function applyWarp(state){
    if(!canWarp)return;
    const menu=state.menu,defs=document.getElementById("lenses");
    if(!defs)return;
    const w=menu.offsetWidth,h=menu.offsetHeight,sig=w+"x"+h;
    if(w<2||h<2||w*h>360000)return;
    if(state.warpSig===sig&&state.warpFilter?.isConnected)return;
    try{
      const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");if(!ctx)return;
      const image=ctx.createImageData(w,h),r=Math.min(25,w/2,h/2),ring=Math.min(10,r*.36);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const dx=Math.min(w-r,Math.max(r,x+.5))-x-.5,dy=Math.min(h-r,Math.max(r,y+.5))-y-.5,d=Math.hypot(dx,dy),p=(y*w+x)*4;
        const f=123*(1-Math.max(0,Math.min(1,(r-d)/ring)))**2/(d||1);
        image.data[p]=127.5+dx*f;image.data[p+1]=127.5+dy*f;image.data[p+2]=128;image.data[p+3]=255;
      }
      ctx.putImageData(image,0,0);
      const f=document.createElementNS(svgNS,"filter");f.id="mf-menu-lens-"+(++filterCounter);f.setAttribute("x","0");f.setAttribute("y","0");f.setAttribute("width","100%");f.setAttribute("height","100%");f.setAttribute("color-interpolation-filters","sRGB");
      const imageNode=document.createElementNS(svgNS,"feImage");imageNode.setAttribute("href",c.toDataURL());imageNode.setAttribute("width","100%");imageNode.setAttribute("height","100%");imageNode.setAttribute("preserveAspectRatio","none");imageNode.setAttribute("result","lens");
      const displacement=document.createElementNS(svgNS,"feDisplacementMap");displacement.setAttribute("in","SourceGraphic");displacement.setAttribute("in2","lens");displacement.setAttribute("scale","20");displacement.setAttribute("xChannelSelector","R");displacement.setAttribute("yChannelSelector","G");f.append(imageNode,displacement);defs.append(f);
      state.warpFilter?.remove();state.warpFilter=f;state.warpSig=sig;
      menu.style.setProperty("--refract","url(#"+f.id+")");
    }catch(_){/* blur and highlight remain available without SVG support */}
  }
  function viewport(){
    const visual=window.visualViewport;
    return visual?{left:visual.offsetLeft,top:visual.offsetTop,width:visual.width,height:visual.height}:{left:0,top:0,width:window.innerWidth,height:window.innerHeight};
  }
  function positionMenu(state){
    const rect=state.trigger.getBoundingClientRect(),v=viewport(),menu=state.menu;
    const header=document.querySelector(".catalog-header")?.getBoundingClientRect();
    const topLimit=Math.max(v.top+12,header?Math.min(v.top+v.height*.28,header.bottom+8):v.top+12);
    const bottomLimit=v.top+v.height-12;
    if(rect.bottom<topLimit-8||rect.top>=bottomLimit){close(state,false);return false;}
    const width=Math.min(v.width-24,Math.max(238,rect.width));
    const left=Math.round(Math.max(v.left+12,Math.min(rect.left,v.left+v.width-width-12)));
    menu.style.width=width+"px";menu.style.left=left+"px";
    menu.style.maxHeight="none";
    const desired=menu.offsetHeight;
    const below=bottomLimit-rect.bottom-8,above=rect.top-topLimit-8;
    const abovePreferred=below<Math.min(desired,275)&&above>below;
    const room=Math.max(60,abovePreferred?above:below);
    menu.style.maxHeight=Math.min(desired,room,410)+"px";
    const h=menu.offsetHeight;
    const top=Math.max(topLimit,Math.min(abovePreferred?rect.top-8-h:rect.bottom+8,bottomLimit-h));
    menu.style.top=Math.round(top)+"px";
    menu.style.setProperty("--menu-origin",abovePreferred?"bottom center":"top center");
    menu.style.setProperty("--lift",abovePreferred?"8px":"-8px");
    applyWarp(state);return true;
  }
  function focusOption(state,i,scroll){
    if(i<0||i>=state.options.length||state.options[i].disabled)return;
    state.active=i;state.rows.forEach((row,n)=>{row.dataset.active=String(n===i)});
    if(state.menu.dataset.open==="true"||opened===state)state.trigger.setAttribute("aria-activedescendant",state.rows[i].id);
    if(scroll){
      const row=state.rows[i],box=state.scroller;
      const top=row.offsetTop,bottom=top+row.offsetHeight;
      if(top<box.scrollTop)box.scrollTop=top;
      else if(bottom>box.scrollTop+box.clientHeight)box.scrollTop=bottom-box.clientHeight;
    }
  }
  function sync(state,animate){
    const i=state.select.selectedIndex,option=state.options[i],label=option?.textContent?.trim()||"—";
    const changed=state.value.textContent!==label;
    state.value.textContent=label;state.trigger.disabled=state.select.disabled;
    state.rows.forEach((row,n)=>{row.setAttribute("aria-selected",String(n===i));row.setAttribute("aria-disabled",String(state.options[n].disabled));});
    if(!state.menu.hidden&&i>=0)focusOption(state,i,true);
    if(changed&&animate&&!reduce.matches&&state.value.animate)state.value.animate([{opacity:.25,transform:"translateY(7px) scale(.98)"},{opacity:1,transform:"translateY(0) scale(1)"}],{duration:290,easing:"cubic-bezier(.22,1,.36,1)"});
  }
  function close(state,focus){
    if(!state)return;
    const wasOpen=opened===state;
    if(wasOpen)opened=null;
    state.trigger.setAttribute("aria-expanded","false");state.trigger.removeAttribute("aria-activedescendant");
    state.menu.dataset.open="false";state.search="";clearTimeout(state.searchTimer);clearTimeout(state.hideTimer);cancelAnimationFrame(state.openFrame);
    state.hideTimer=setTimeout(()=>{if(opened!==state)state.menu.hidden=true},reduce.matches?0:280);
    if(focus)state.trigger.focus({preventScroll:true});
  }
  function open(state){
    if(state.select.disabled||!state.options.some(o=>!o.disabled))return;
    if(opened&&opened!==state)close(opened,false);
    clearTimeout(state.hideTimer);
    opened=state;state.trigger.setAttribute("aria-expanded","true");
    state.menu.hidden=false;state.menu.dataset.open="false";state.scroller.scrollTop=0;sync(state,false);
    if(!positionMenu(state))return;
    let active=state.select.selectedIndex;
    if(active<0||state.options[active].disabled)active=state.options.findIndex(o=>!o.disabled);
    focusOption(state,active,true);
    // Flush initial state so the popup grows from the glass trigger.
    state.menu.getBoundingClientRect();
    state.openFrame=requestAnimationFrame(()=>{if(opened===state){state.menu.dataset.open="true";focusOption(state,state.active,true);}});
  }
  function choose(state,i){
    if(i<0||i>=state.options.length||state.options[i].disabled)return;
    const changed=state.select.selectedIndex!==i;
    state.select.selectedIndex=i;
    sync(state,true);
    if(changed){
      state.select.dispatchEvent(new Event("input",{bubbles:true}));
      state.select.dispatchEvent(new Event("change",{bubbles:true}));
    }
    close(state,true);
  }
  function moveOption(state,direction,edge){
    let i=edge==="start"?-1:edge==="end"?state.options.length:state.active;
    for(let n=0;n<state.options.length;n++){
      i+=direction;if(i<0||i>=state.options.length)return;
      if(!state.options[i].disabled){focusOption(state,i,true);return;}
    }
  }
  function keydown(state,event){
    const key=event.key,active=opened===state;
    if(key==="Escape"&&active){event.preventDefault();event.stopPropagation();close(state,true);return;}
    if(key==="Tab"&&active){close(state,false);return;}
    if(key==="Enter"||key===" "){
      event.preventDefault();
      if(active)choose(state,state.active);else open(state);
      return;
    }
    if(["ArrowDown","ArrowUp","Home","End","PageUp","PageDown"].includes(key)){
      event.preventDefault();
      if(!active){open(state);if(key==="Home")moveOption(state,1,"start");if(key==="End")moveOption(state,-1,"end");return;}
      if(key==="Home")moveOption(state,1,"start");
      else if(key==="End")moveOption(state,-1,"end");
      else if(key==="PageUp"||key==="PageDown")for(let k=0;k<5;k++)moveOption(state,key==="PageUp"?-1:1);
      else moveOption(state,key==="ArrowUp"?-1:1);
      return;
    }
    if(key.length===1&&!event.ctrlKey&&!event.altKey&&!event.metaKey){
      if(!active)open(state);event.preventDefault();
      const char=normalize(key);if(!char)return;
      state.search+=char;clearTimeout(state.searchTimer);state.searchTimer=setTimeout(()=>state.search="",650);
      const find=q=>{for(let k=1;k<=state.options.length;k++){const i=(Math.max(-1,state.active)+k)%state.options.length;if(!state.options[i].disabled&&normalize(state.options[i].textContent).startsWith(q))return i;}return -1;};
      let i=find(state.search);if(i<0&&state.search.length>1){state.search=char;i=find(char);}
      if(i>=0)focusOption(state,i,true);
    }
  }
  function enhance(select){
    const wrapper=select.closest(".glass-field"),control=select.closest(".control");
    if(!wrapper||!control||select.multiple||select.size>1||wrapper.classList.contains("mf-select-enhanced"))return;
    const label=control.querySelector("label"),options=Array.from(select.options);
    if(!label||!options.length)return;
    const prefix="mf-custom-"+select.id;
    if(!label.id)label.id=prefix+"-label";
    const trigger=document.createElement("button");trigger.type="button";trigger.id=prefix+"-trigger";trigger.className="mf-select-trigger";trigger.setAttribute("role","combobox");trigger.setAttribute("aria-haspopup","listbox");trigger.setAttribute("aria-expanded","false");trigger.setAttribute("aria-controls",prefix+"-menu");trigger.setAttribute("aria-labelledby",label.id);
    const value=document.createElement("span");value.className="mf-select-value";trigger.append(value,glyph("m5 9 7 7 7-7","mf-select-chevron"));
    const menu=document.createElement("div");menu.id=prefix+"-menu";menu.className="mf-glass-menu liquid";menu.setAttribute("role","listbox");menu.setAttribute("aria-labelledby",label.id);menu.hidden=true;menu.dataset.open="false";
    const scroller=document.createElement("div");scroller.className="mf-option-scroll";scroller.setAttribute("role","presentation");menu.append(scroller);
    const rows=options.map((option,i)=>{
      const row=document.createElement("div");row.id=prefix+"-option-"+i;row.className="mf-option";row.setAttribute("role","option");row.setAttribute("aria-selected","false");row.setAttribute("aria-disabled",String(option.disabled));row.textContent=option.textContent;row.append(glyph("m5 12 4 4 10-10","mf-option-check"));scroller.append(row);return row;
    });
    const state={select,trigger,value,menu,scroller,options,rows,label,active:-1,search:""};
    wrapper.append(trigger);document.body.append(menu);sync(state,false);
    select.tabIndex=-1;select.setAttribute("aria-hidden","true");label.htmlFor=trigger.id;wrapper.classList.add("mf-select-enhanced");states.push(state);
    trigger.addEventListener("click",()=>opened===state?close(state,true):open(state));
    trigger.addEventListener("keydown",event=>keydown(state,event));
    select.addEventListener("input",()=>sync(state,false));select.addEventListener("change",()=>sync(state,false));
    rows.forEach((row,i)=>{
      row.addEventListener("click",()=>choose(state,i));row.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&!options[i].disabled)focusOption(state,i,false)});
    });
    menu.addEventListener("pointermove",e=>{if(!reduce.matches&&e.pointerType==="mouse"){const r=menu.getBoundingClientRect();menu.style.setProperty("--shine",(e.clientX-r.left)/r.width*100+"%");menu.style.setProperty("--sun",(e.clientY-r.top)/r.height*100+"%");}});
    menu.addEventListener("pointerleave",()=>{menu.style.removeProperty("--shine");menu.style.removeProperty("--sun")});
  }
  for(const id of ["flower-type","budget","sort"]){const select=form.querySelector("#"+id);if(select)enhance(select);}
  document.addEventListener("pointerdown",e=>{if(opened&&!opened.menu.contains(e.target)&&!opened.trigger.contains(e.target)&&!opened.label.contains(e.target))close(opened,false)},true);
  document.addEventListener("focusin",e=>{if(opened&&!opened.menu.contains(e.target)&&!opened.trigger.contains(e.target))close(opened,false)});
  function reposition(e){
    if(!opened||(e?.target instanceof Node&&opened.menu.contains(e.target)))return;
    cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(opened)positionMenu(opened);});
  }
  window.addEventListener("scroll",reposition,{passive:true,capture:true});window.addEventListener("resize",reposition,{passive:true});
  window.visualViewport?.addEventListener("resize",reposition,{passive:true});window.visualViewport?.addEventListener("scroll",reposition,{passive:true});
  const tabs=form.querySelector(".tabs");
  let updateSegment=()=>{};
  if(tabs&&!tabs.classList.contains("mf-segmented")){
    const track=document.createElement("span");track.className="mf-segment-indicator";track.setAttribute("aria-hidden","true");tabs.insertBefore(track,tabs.firstElementChild.nextSibling);
    tabs.classList.add("mf-segmented");
    updateSegment=()=>{
      const active=tabs.querySelector("input:checked+span");if(!active)return;
      const t=tabs.getBoundingClientRect(),a=active.getBoundingClientRect();
      if(!a.width||!a.height)return;
      track.style.width=a.width+"px";track.style.height=a.height+"px";track.style.transform="translate3d("+(a.left-t.left)+"px,"+(a.top-t.top)+"px,0)";
      if(tabs.dataset.ready!=="true"){tabs.dataset.ready="true";requestAnimationFrame(()=>requestAnimationFrame(()=>tabs.dataset.animated="true"))}
    };
    tabs.addEventListener("change",updateSegment);tabs.addEventListener("input",updateSegment);window.addEventListener("resize",updateSegment,{passive:true});
    if("ResizeObserver"in window){const ro=new ResizeObserver(updateSegment);ro.observe(tabs);tabs.querySelectorAll("label").forEach(l=>ro.observe(l));}
    updateSegment();document.fonts?.ready?.then(updateSegment).catch(()=>{});
  }
  form.addEventListener("reset",()=>{queueMicrotask(()=>{states.forEach(s=>sync(s,false));updateSegment();if(opened)close(opened,false);});});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initGlassControls,{once:true});else initGlassControls();
})();
