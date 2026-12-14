// Native DOM port of the preserved reference HTML. No iframe or runtime eval.
import { createSurface } from "../../_shared/motion-runtime";
export function mountGradientCoverWall(target, options = {}) {
const scope = createSurface(target, {"markup":"\r\n<main class=\"cover-wall\" aria-label=\"Six softly moving gradient covers\">\r\n  <article class=\"cover\" data-theme=\"sunset\" tabindex=\"0\" aria-label=\"Product Teardowns\">\r\n    <div class=\"colour-field\" aria-hidden=\"true\"><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i></div>\r\n    <canvas class=\"grain\" aria-hidden=\"true\"></canvas><div class=\"soft-light\" aria-hidden=\"true\"></div>\r\n    <h2 class=\"cover-title\"><span>Product</span><span>Teardowns</span></h2>\r\n  </article>\r\n  <article class=\"cover\" data-theme=\"earth\" tabindex=\"0\" aria-label=\"Indie Builders Weekly\">\r\n    <div class=\"colour-field\" aria-hidden=\"true\"><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i></div>\r\n    <svg class=\"pattern\" data-pattern=\"rays\" viewBox=\"0 0 320 320\" aria-hidden=\"true\" focusable=\"false\"></svg>\r\n    <canvas class=\"grain\" aria-hidden=\"true\"></canvas><div class=\"soft-light\" aria-hidden=\"true\"></div>\r\n    <h2 class=\"cover-title\"><span>Indie Builders</span><span>Weekly</span></h2>\r\n  </article>\r\n  <article class=\"cover\" data-theme=\"ocean\" tabindex=\"0\" aria-label=\"AI Workflow Handbook\">\r\n    <div class=\"colour-field\" aria-hidden=\"true\"><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i></div>\r\n    <svg class=\"pattern\" data-pattern=\"contours\" viewBox=\"0 0 320 320\" aria-hidden=\"true\" focusable=\"false\"></svg>\r\n    <canvas class=\"grain\" aria-hidden=\"true\"></canvas><div class=\"soft-light\" aria-hidden=\"true\"></div>\r\n    <h2 class=\"cover-title\"><span>AI Workflow</span><span>Handbook</span></h2>\r\n  </article>\r\n  <article class=\"cover\" data-theme=\"forest\" tabindex=\"0\" aria-label=\"Design Notes\">\r\n    <div class=\"colour-field\" aria-hidden=\"true\"><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i></div>\r\n    <svg class=\"pattern\" data-pattern=\"waves\" viewBox=\"0 0 320 320\" aria-hidden=\"true\" focusable=\"false\"></svg>\r\n    <canvas class=\"grain\" aria-hidden=\"true\"></canvas><div class=\"soft-light\" aria-hidden=\"true\"></div>\r\n    <h2 class=\"cover-title\"><span>Design</span><span>Notes</span></h2>\r\n  </article>\r\n  <article class=\"cover\" data-theme=\"violet\" tabindex=\"0\" aria-label=\"Late Night Shipping\">\r\n    <div class=\"colour-field\" aria-hidden=\"true\"><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i></div>\r\n    <svg class=\"pattern\" data-pattern=\"dots\" viewBox=\"0 0 320 320\" aria-hidden=\"true\" focusable=\"false\"></svg>\r\n    <canvas class=\"grain\" aria-hidden=\"true\"></canvas><div class=\"soft-light\" aria-hidden=\"true\"></div>\r\n    <h2 class=\"cover-title\"><span>Late Night</span><span>Shipping</span></h2>\r\n  </article>\r\n  <article class=\"cover\" data-theme=\"ember\" tabindex=\"0\" aria-label=\"Build in Public\">\r\n    <div class=\"colour-field\" aria-hidden=\"true\"><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i><i class=\"bloom\"></i></div>\r\n    <svg class=\"pattern\" data-pattern=\"lenses\" viewBox=\"0 0 320 320\" aria-hidden=\"true\" focusable=\"false\"></svg>\r\n    <canvas class=\"grain\" aria-hidden=\"true\"></canvas><div class=\"soft-light\" aria-hidden=\"true\"></div>\r\n    <h2 class=\"cover-title\"><span>Build in</span><span>Public</span></h2>\r\n  </article>\r\n</main>\r\n\r\n","css":"\r\n/* Embedded Inter subset for a self-contained copyable component.\r\nCopyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttps://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded,\r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n@font-face { font-family: \"Inter\"; src: url(\"/media/inline/0ac5492f2c6d.woff\") format(\"woff\"); font-weight: 100 900; font-style: normal; font-display: swap; }\r\n*{box-sizing:border-box}\r\nhtml{background:#fbfbf9}\r\nbody{margin:0;min-height:100vh;display:grid;place-items:center;padding:48px 32px;background:#fbfbf9;font-family:Inter,Arial,sans-serif;-webkit-font-smoothing:antialiased}\r\n.cover-wall{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;width:min(992px,100%);margin:auto}\r\n.cover{position:relative;aspect-ratio:1;min-width:0;border-radius:20px;overflow:hidden;isolation:isolate;container-type:inline-size;outline:none;background:linear-gradient(180deg,var(--top) 0%,var(--bottom) 100%);--spring-x:0;--spring-y:0;--shine:0;--glow-x:50%;--glow-y:50%}\r\n.cover::after{content:\"\";position:absolute;inset:0;z-index:7;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 0 .5px rgb(0 0 0 / .14)}\r\n.cover:focus-visible{outline:2px solid #333;outline-offset:5px}\r\n.colour-field{position:absolute;inset:-12%;transform:translate3d(calc(var(--spring-x)*1px),calc(var(--spring-y)*1px),0);pointer-events:none}\r\n.bloom{position:absolute;width:102%;height:102%;border-radius:50%;background:radial-gradient(ellipse at center,var(--colour) 0%,transparent 68%);opacity:.85;animation:colour-drift var(--duration) ease-in-out infinite alternate;animation-delay:var(--delay);will-change:transform}\r\n.bloom:nth-child(1){left:-29%;top:-29%;--colour:var(--a);--duration:24s;--delay:-4s}\r\n.bloom:nth-child(2){right:-24%;top:-20%;--colour:var(--b);--duration:28s;--delay:-9s;animation-direction:alternate-reverse}\r\n.bloom:nth-child(3){left:-24%;bottom:-28%;--colour:var(--c);--duration:20s;--delay:-5s;animation-direction:alternate-reverse}\r\n.bloom:nth-child(4){right:-21%;bottom:-27%;--colour:var(--d);--duration:26s;--delay:-12s}\r\n.cover[data-theme=\"sunset\"]{--top:#9993bc;--bottom:#d48c55;--a:#969ac6;--b:#bd82ac;--c:#e56d56;--d:#f4c164}\r\n.cover[data-theme=\"earth\"]{--top:#95acb2;--bottom:#2d151a;--a:#8aa5ad;--b:#759399;--c:#efca81;--d:#df6a38}\r\n.cover[data-theme=\"earth\"] .bloom:nth-child(3){bottom:13%;left:-40%;width:110%;height:90%}\r\n.cover[data-theme=\"earth\"] .bloom:nth-child(4){bottom:0;right:-37%;width:115%;height:80%}\r\n.cover[data-theme=\"ocean\"]{--top:#b9c6cf;--bottom:#062630;--a:#b2c5ce;--b:#b8c7d2;--c:#72ad9c;--d:#155f70}\r\n.cover[data-theme=\"ocean\"] .bloom:nth-child(3){bottom:15%;left:-38%;height:78%}\r\n.cover[data-theme=\"forest\"]{--top:#b5c5cc;--bottom:#11280d;--a:#a6b6b0;--b:#b6c9d1;--c:#a6ad54;--d:#304d1c}\r\n.cover[data-theme=\"forest\"] .bloom:nth-child(3){bottom:-3%;left:-27%}\r\n.cover[data-theme=\"violet\"]{--top:#aba0c9;--bottom:#1d0b25;--a:#b4a7d1;--b:#b397bf;--c:#743682;--d:#cc7ca5}\r\n.cover[data-theme=\"violet\"] .bloom:nth-child(4){bottom:1%;right:-39%;width:120%;height:110%}\r\n.cover[data-theme=\"violet\"] .bloom:nth-child(3){bottom:4%;left:-30%;width:105%;height:90%}\r\n.cover[data-theme=\"ember\"]{--top:#b9c5cd;--bottom:#913d2d;--a:#bac6cd;--b:#c9c7c0;--c:#f16d4c;--d:#e9b27d}\r\n.cover[data-theme=\"ember\"] .bloom:nth-child(3){left:-36%;bottom:-8%}\r\n.cover[data-theme=\"ember\"] .bloom:nth-child(4){right:-29%;bottom:6%;width:114%;height:90%}\r\n.cover:is([data-theme=\"earth\"],[data-theme=\"ocean\"],[data-theme=\"forest\"],[data-theme=\"violet\"])::before{content:\"\";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,transparent 38%,rgb(0 0 0 / .28) 100%)}\r\n.pattern{position:absolute;inset:0;width:100%;height:100%;z-index:2;fill:none;stroke:#fff;stroke-width:.8;opacity:.3;pointer-events:none;transform:translate3d(calc(var(--spring-x)*-.5px),calc(var(--spring-y)*-.5px),0);mask-image:radial-gradient(ellipse 42% 35% at 50% 50%,transparent 7%,rgb(0 0 0 / .12) 35%,#000 100%);-webkit-mask-image:radial-gradient(ellipse 42% 35% at 50% 50%,transparent 7%,rgb(0 0 0 / .12) 35%,#000 100%)}\r\n.pattern *{vector-effect:non-scaling-stroke}\r\n.grain{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;mix-blend-mode:overlay;opacity:.4}\r\n.soft-light{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:var(--shine);background:radial-gradient(circle at var(--glow-x) var(--glow-y),rgb(255 255 255 / .25),rgb(255 255 255 / .07) 22%,transparent 52%);mix-blend-mode:soft-light}\r\n.cover-title{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0;padding:10%;color:#fff;font-family:Inter,Arial,sans-serif;font-size:8cqw;font-weight:400;line-height:1.13;letter-spacing:-.015em;text-align:center;pointer-events:none}\r\n.cover-title span{display:block}\r\n.cover[data-in-view=\"false\"] .bloom,.wall-paused .bloom{animation-play-state:paused}\r\n:host([data-reduced-motion=\"true\"]) .colour-field,:host([data-reduced-motion=\"true\"]) .pattern{transform:none!important}\r\n:host([data-reduced-motion=\"true\"]) .soft-light{opacity:0!important}\r\n@keyframes colour-drift{from{transform:translate3d(-4%,-3%,0) scale(1.03)}to{transform:translate3d(5%,5%,0) scale(1.13)}}\r\n@media(max-width:720px){body{padding:32px 24px}.cover-wall{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}}\r\n@media(max-width:440px){body{padding:28px 24px}.cover-wall{grid-template-columns:minmax(0,1fr);gap:18px}}\r\n@media(prefers-reduced-motion:reduce){.bloom{animation:none!important;will-change:auto}.colour-field,.pattern{transform:none!important}.soft-light{opacity:0!important}}\r\n","width":1200,"height":750,"responsive":true}, options);
const { document, window, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, setInterval, clearInterval, ResizeObserver, IntersectionObserver, matchMedia } = scope;

(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.cover')];
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const omega = Math.sqrt(70), damping = .86, decay = damping * omega;
  const frequency = omega * Math.sqrt(1 - damping * damping);
  let frame = 0, previousTime = 0, noiseDpr = 0, tile = null;
  const states = cards.map(card => ({card, x:0, y:0, vx:0, vy:0, light:0, vl:0, tx:0, ty:0, tl:0, hover:false, focus:false, visible:true}));

  // Exact underdamped spring solution: mass 1, stiffness 70, damping ratio .86.
  function spring(value, velocity, target, dt) {
    const offset = value - target, fade = Math.exp(-decay * dt);
    const c = Math.cos(frequency * dt), s = Math.sin(frequency * dt);
    return [target + fade * (offset * c + (velocity + decay * offset) / frequency * s),
      fade * (velocity * c - (decay * velocity + 70 * offset) / frequency * s)];
  }
  function paint(state) {
    state.card.style.setProperty('--spring-x', state.x.toFixed(4));
    state.card.style.setProperty('--spring-y', state.y.toFixed(4));
    state.card.style.setProperty('--shine', Math.max(0,Math.min(1,state.light)).toFixed(4));
  }
  function animate(now) {
    frame = 0;
    if(media.matches || document.hidden) return;
    const dt = previousTime ? Math.min((now - previousTime) / 1000,.05) : 1/60;
    previousTime = now;
    let moving = false;
    for(const state of states) {
      [state.x,state.vx] = spring(state.x,state.vx,state.tx,dt);
      [state.y,state.vy] = spring(state.y,state.vy,state.ty,dt);
      [state.light,state.vl] = spring(state.light,state.vl,state.tl,dt);
      const settled = Math.abs(state.x-state.tx)+Math.abs(state.y-state.ty)+Math.abs(state.vx)+Math.abs(state.vy)+Math.abs(state.light-state.tl)+Math.abs(state.vl)<.003;
      if(settled){state.x=state.tx;state.y=state.ty;state.light=state.tl;state.vx=state.vy=state.vl=0;}
      else moving = true;
      paint(state);
      state.card.dataset.motionState = media.matches ? 'static' : state.tl ? 'active' : settled ? 'idle' : 'settling';
    }
    if(moving) frame = requestAnimationFrame(animate);
    else previousTime = 0;
  }
  function wake() {
    if(!frame && !media.matches && !document.hidden){previousTime=0;frame=requestAnimationFrame(animate);}
  }
  function neutral(state) {
    state.tx=state.ty=state.tl=0;
    wake();
  }
  function target(state, x, y) {
    if(media.matches || !state.visible) return;
    const px=Math.max(0,Math.min(1,x)),py=Math.max(0,Math.min(1,y));
    state.tx=(px-.5)*28;state.ty=(py-.5)*28;state.tl=1;
    state.card.style.setProperty('--glow-x',(px*100).toFixed(2)+'%');
    state.card.style.setProperty('--glow-y',(py*100).toFixed(2)+'%');
    wake();
  }
  function pointer(state,event) {
    const rect=scope.rect(state.card);
    target(state,(scope.point(event).x-rect.left)/rect.width,(scope.point(event).y-rect.top)/rect.height);
  }
  function drawNoise() {
    const dpr=Math.max(1,window.devicePixelRatio||1);
    if(noiseDpr!==dpr || !tile){
      noiseDpr=dpr;tile=document.createElement('canvas');
      tile.width=tile.height=Math.round(128*dpr);
      const context=tile.getContext('2d'),data=context.createImageData(tile.width,tile.height);
      let seed=928371;
      for(let i=0;i<data.data.length;i+=4){
        seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
        const value=Math.round(128+((seed>>>24)-128)*.32);
        data.data[i]=data.data[i+1]=data.data[i+2]=value;data.data[i+3]=255;
      }
      context.putImageData(data,0,0);
    }
    for(const card of cards){
      const canvas=card.querySelector('.grain'),rect=scope.rect(card);
      const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
      if(canvas.width===width&&canvas.height===height)continue;
      canvas.width=width;canvas.height=height;
      const context=canvas.getContext('2d');
      context.fillStyle=context.createPattern(tile,'repeat');context.fillRect(0,0,width,height);
    }
  }
  function addShape(svg,name,attributes){
    const element=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attributes))element.setAttribute(key,String(value));
    svg.appendChild(element);
  }
  for(const svg of document.querySelectorAll('.pattern')){
    const type=svg.dataset.pattern;
    if(type==='rays')for(let n=0;n<72;n++){
      let path='';
      for(let r=18;r<=370;r+=6){const a=n*Math.PI/36+.15*Math.sin(r/48+n*.15);path+=(r===18?'M':'L')+(151+Math.cos(a)*r).toFixed(2)+','+(154+Math.sin(a)*r).toFixed(2);}
      addShape(svg,'path',{d:path});
    }
    if(type==='contours')for(let radius=16;radius<340;radius+=10){
      let path='';
      for(let step=0;step<=128;step++){const a=step/128*Math.PI*2,r=radius*(1+.025*Math.sin(a*3+radius/80));path+=(step?'L':'M')+(163+Math.cos(a)*r).toFixed(2)+','+(145+Math.sin(a)*r*.94).toFixed(2);}
      addShape(svg,'path',{d:path+'Z'});
    }
    if(type==='waves')for(let row=-2;row<33;row++){
      let path='';
      for(let x=-12;x<=334;x+=4){const a=Math.exp(-Math.pow((x-145)/86,2));const y=row*11+Math.sin(x/32+row*.25)*2+Math.sin(x/12-row*.38)*6*a;path+=(x===-12?'M':'L')+x+','+y.toFixed(2);}
      addShape(svg,'path',{d:path});
    }
    if(type==='dots')for(let y=14;y<320;y+=18)for(let x=14;x<320;x+=18)addShape(svg,'circle',{cx:x,cy:y,r:1.65,fill:'#fff',stroke:'none'});
    if(type==='lenses')for(const [x,y,vertical] of [[80,12,false],[247,13,false],[310,109,true],[79,203,false],[245,203,false],[310,292,true],[77,295,true],[153,213,true],[79,290,false],[248,289,false],[-8,109,true]]){
      const d=vertical?`M${x},${y-43} Q${x-32},${y} ${x},${y+43} Q${x+32},${y} ${x},${y-43}Z`:`M${x-80},${y} Q${x},${y-41} ${x+80},${y} Q${x},${y+41} ${x-80},${y}Z`;
      addShape(svg,'path',{d});
    }
  }
  states.forEach(state=>{
    const card=state.card;
    card.dataset.motionState=media.matches?'static':'idle';
    card.addEventListener('pointerenter',event=>{if(event.pointerType==='touch')return;state.hover=true;pointer(state,event);});
    card.addEventListener('pointermove',event=>{if(event.pointerType!=='touch')pointer(state,event);});
    card.addEventListener('pointerleave',event=>{state.hover=false;if(event.pointerType==='touch'){neutral(state);return;}if(state.focus)target(state,.5,.5);else neutral(state);});
    card.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')pointer(state,event);});
    card.addEventListener('pointerup',event=>{if(event.pointerType==='touch')neutral(state);});
    card.addEventListener('pointercancel',()=>neutral(state));
    card.addEventListener('focus',()=>{state.focus=card.matches(':focus-visible');if(state.focus&&!state.hover)target(state,.5,.5);});
    card.addEventListener('blur',()=>{state.focus=false;if(!state.hover)neutral(state);});
    card.addEventListener('keydown',event=>{
      const directions={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]};
      if(directions[event.key]){event.preventDefault();const [dx,dy]=directions[event.key];target(state,state.tx/28+.5+dx,state.ty/28+.5+dy);}
      if(event.key==='Escape'){event.preventDefault();neutral(state);}
    });
  });
  const resize=new ResizeObserver(drawNoise);cards.forEach(card=>resize.observe(card));
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries){const state=states.find(s=>s.card===entry.target);state.visible=entry.isIntersecting;state.card.dataset.inView=String(state.visible);if(!state.visible)neutral(state);}
  });cards.forEach(card=>visibility.observe(card));
  function preference(){
    if(frame)cancelAnimationFrame(frame);frame=0;previousTime=0;
    for(const state of states){state.x=state.y=state.vx=state.vy=state.light=state.vl=state.tx=state.ty=state.tl=0;paint(state);state.card.dataset.motionState=media.matches?'static':'idle';}
  }
  media.addEventListener('change',preference);
  window.addEventListener('resize',drawNoise,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('wall-paused',document.hidden);
    if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;previousTime=0;}
    else wake();
  });
  drawNoise();
})();


scope.ready();
return scope.controller;
}
