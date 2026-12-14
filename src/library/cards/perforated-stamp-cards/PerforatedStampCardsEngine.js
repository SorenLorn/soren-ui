import {createSurface} from '../../_shared/motion-runtime';
/* Embedded Inter subset for a self-contained copyable component.
Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
/* Supplied card illustrations; no separate image license was supplied or verified. */
const STAMP_IMAGES=[{"src":"/media/inline/a1f421dc785c.jpg","alt":"Coastal pine tree overlooking rocky green islands and blue sea"},{"src":"/media/inline/c812cb00c32d.jpg","alt":"Woodblock illustration of clouds floating across a deep blue sky"},{"src":"/media/inline/73bee0806c20.jpg","alt":"Terraced hillside rice fields with wooden farmhouses"}];

/* Supplied HTML adaptation. Design reference: @devxnuj.
   No separate source or illustration license was supplied or verified. */


function createPerforatedStampCards(scope,initial={}){
  const {document,on,requestAnimationFrame,cancelAnimationFrame}=scope;
  const root=document.getElementById('stampCards'),stage=document.getElementById('stage');
  const slots=[...document.querySelectorAll('.card-slot')];
  let options={...initial},destroyed=false,raf=null,lastTime=null,version=0;
  const reduced=()=>scope.reduced(),running=()=>!options.paused&&!document.hidden&&!reduced();
  const defaults=[
    {headline:'Your calm,\nPersonal co-pilot.',body:'Helping you stay on track without\nthe mental load.'},
    {headline:'Making everyday\nPlanning feel easier.',body:'Organizes your day so nothing slips\nthrough.'},
    {headline:'Taking care of the\nlittle things you forget.',body:"Keeps track of tasks and reminders\nso you don't have to."},
  ];
  const states=slots.map(slot=>({slot,wrap:slot.querySelector('.stamp-wrap'),sheen:slot.querySelector('.stamp-sheen'),image:slot.querySelector('img'),
    hover:false,focus:false,nx:.5,ny:.5,rx:0,ry:0,ty:0,sc:1,sh:0,vrx:0,vry:0,vty:0,vsc:0,vsh:0,trx:0,try_:0,tty:0,tsc:1,tsh:0}));

  // An SVG image with its own luminance mask avoids fragment URLs crossing ShadowRoots.
  const holes=[];
  const hole=(x,y)=>holes.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.45"/>`);
  for(let i=0;i<=20;i++){hole(2.3+i*12.26,-.85);hole(2.3+i*12.26,406.85);}
  for(let i=0;i<33;i++){hole(-.85,9+i*12.26);hole(246.85,9+i*12.26);}
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="246" height="406" viewBox="0 0 246 406"><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="246" height="406"><rect width="246" height="406" fill="white"/><g fill="black">${holes.join('')}</g></mask></defs><rect width="246" height="406" fill="white" mask="url(#m)"/></svg>`;
  root.style.setProperty('--stamp-mask',`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  root.dataset.holes=String(holes.length);

  function resize(){
    if(destroyed)return;
    const stacked=root.clientWidth<=560&&!options.preview;
    root.dataset.layout=stacked?'stack':'row';
    if(stacked){stage.style.transform='none';return;}
    const scale=Math.min(root.clientWidth/1024,root.clientHeight/576,1.45);
    stage.style.transform=Math.abs(scale-1)<.002?'none':`scale(${scale.toFixed(4)})`;
  }
  function stepSpring(value,velocity,target,stiffness,damping,dt){
    velocity=(velocity+(target-value)*stiffness*dt)*Math.exp(-damping*dt);
    return [value+velocity*dt,velocity];
  }
  function paint(state){
    const {wrap}=state;
    if(state.rx===0&&state.ry===0&&state.ty===0&&state.sc===1&&state.sh===0){wrap.style.transform='';wrap.style.filter='drop-shadow(0 0 0 rgba(0,0,0,0))';}
    else{
      wrap.style.transform=`translateY(${state.ty.toFixed(2)}px) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) scale(${state.sc.toFixed(4)})`;
      const shadow=Math.max(0,state.sh);
      wrap.style.filter=`drop-shadow(0 ${(shadow*22).toFixed(1)}px ${(shadow*28).toFixed(1)}px rgba(0,0,0,${Math.min(1,shadow*.55).toFixed(3)}))`;
    }
  }
  function moving(state){
    return Math.abs(state.rx-state.trx)>=.01||Math.abs(state.vrx)>=.01||Math.abs(state.ry-state.try_)>=.01||Math.abs(state.vry)>=.01||
      Math.abs(state.ty-state.tty)>=.01||Math.abs(state.vty)>=.01||Math.abs(state.sc-state.tsc)>=.0005||Math.abs(state.vsc)>=.0005||
      Math.abs(state.sh-state.tsh)>=.005||Math.abs(state.vsh)>=.005;
  }
  function snap(state){
    state.rx=state.trx;state.ry=state.try_;state.ty=state.tty;state.sc=state.tsc;state.sh=state.tsh;
    state.vrx=0;state.vry=0;state.vty=0;state.vsc=0;state.vsh=0;paint(state);
  }
  function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;lastTime=null;}
  function schedule(){if(!destroyed&&running()&&raf===null&&states.some(moving)){root.dataset.animating='true';raf=requestAnimationFrame(tick);}}
  function tick(now){
    raf=null;if(destroyed||!running())return;
    const dt=lastTime===null?0:Math.max(0,Math.min(.05,(now-lastTime)/1000));lastTime=now;
    for(const state of states){
      [state.rx,state.vrx]=stepSpring(state.rx,state.vrx,state.trx,180,14,dt);
      [state.ry,state.vry]=stepSpring(state.ry,state.vry,state.try_,180,14,dt);
      [state.ty,state.vty]=stepSpring(state.ty,state.vty,state.tty,200,15,dt);
      [state.sc,state.vsc]=stepSpring(state.sc,state.vsc,state.tsc,200,15,dt);
      [state.sh,state.vsh]=stepSpring(state.sh,state.vsh,state.tsh,160,14,dt);
      if(moving(state))paint(state);else snap(state);
    }
    if(states.some(moving))schedule();else{lastTime=null;root.dataset.animating='false';}
  }
  function targets(state){
    const active=state.hover||state.focus;
    state.slot.dataset.engaged=String(active);
    state.sheen.style.setProperty('--mx',`${(state.nx*100).toFixed(1)}%`);state.sheen.style.setProperty('--my',`${(state.ny*100).toFixed(1)}%`);
    state.trx=reduced()?0:state.hover?(.5-state.ny)*7.5:0;state.try_=reduced()?0:state.hover?(state.nx-.5)*7.5:0;
    state.tty=reduced()?0:state.hover?-6:state.focus?-5:0;
    state.tsc=reduced()?1:state.hover?1.022:state.focus?1.018:1;state.tsh=reduced()?0:state.hover?1:state.focus ? .85 : 0;
    if(reduced())snap(state);else schedule();
  }
  function playback(){
    if(destroyed)return;stop();root.dataset.paused=String(Boolean(options.paused)||document.hidden);root.dataset.reduced=String(reduced());
    states.forEach(targets);if(!running())root.dataset.animating='false';schedule();
  }
  function content(){
    const current=++version;root.dataset.ready='false';
    states.forEach((state,index)=>{
      const card=options.cards?.[index]??{},fallback=defaults[index],art=STAMP_IMAGES[index];
      const headline=card.headline??fallback.headline,body=card.body??fallback.body;
      state.slot.querySelector('.headline').textContent=headline;state.slot.querySelector('.body-copy').textContent=body;
      state.slot.setAttribute('aria-label',`${String(index+1).padStart(2,'0')} ${headline.replaceAll('\n',' ')}`);
      state.image.alt=card.imageAlt??art.alt;const src=card.imageSrc??art.src;
      if(state.image.getAttribute('src')!==src)state.image.src=src;
    });
    Promise.allSettled(states.map(state=>state.image.decode())).then(results=>{
      if(destroyed||current!==version)return;
      root.dataset.imageErrors=String(results.filter(result=>result.status==='rejected').length);root.dataset.ready='true';
    });
  }
  states.forEach((state,index)=>{
    on(state.slot,'pointermove',event=>{
      if(destroyed||event.pointerType==='touch')return;
      const rect=state.slot.getBoundingClientRect();state.nx=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));state.ny=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
      state.hover=true;targets(state);
    });
    on(state.slot,'pointerleave',()=>{if(!destroyed){state.hover=false;targets(state);}});
    on(state.slot,'focus',()=>{if(!destroyed){state.focus=true;targets(state);}});
    on(state.slot,'blur',()=>{if(!destroyed){state.focus=false;targets(state);}});
    on(state.slot,'keydown',event=>{
      if(destroyed)return;
      let next=index;
      if(['ArrowRight','ArrowDown'].includes(event.key))next=(index+1)%3;else if(['ArrowLeft','ArrowUp'].includes(event.key))next=(index+2)%3;
      else if(event.key==='Home')next=0;else if(event.key==='End')next=2;
      else if(event.key==='Escape'){event.preventDefault();state.hover=false;state.focus=false;state.slot.blur();targets(state);return;}else return;
      event.preventDefault();states[next].slot.focus({preventScroll:root.dataset.layout!=='stack'});
    });
  });
  on(document,'visibilitychange',playback);on(scope.matchMedia('(prefers-reduced-motion:reduce)'),'change',playback);
  const observer=new scope.ResizeObserver(resize);observer.observe(root);
  root.dataset.theme=options.preview?'light':'dark';root.dataset.animating='false';resize();content();playback();
  return {
    update(next={}){
      if(destroyed)return;options={...options,...next};
      if(Object.hasOwn(next,'cards'))content();resize();playback();
    },
    destroy(){
      if(destroyed)return;destroyed=true;version++;stop();observer.disconnect();
      root.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
      states.forEach(state=>{state.wrap.style.transform='';state.wrap.style.filter='';});
    },
  };
}

export function mountPerforatedStampCards(target,options={}){
  const surface=createSurface(target,{"markup":"\r\n  <!-- Procedural Postage Stamp Perforation Mask (246 x 406) -->\r\n  \r\n\r\n  <main class=\"viewport\" id=\"stampCards\" aria-label=\"Three perforated illustration cards\">\r\n    <div class=\"stage\" id=\"stage\">\r\n      <div class=\"cards-row\">\r\n        <!-- Card 01 -->\r\n        <article class=\"card-slot card-1\" data-card=\"0\" tabindex=\"0\" aria-label=\"01 Your calm, Personal co-pilot.\">\r\n          <div class=\"stamp-wrap\">\r\n            <div class=\"stamp-card\">\r\n              <div class=\"stamp-sheen\"></div>\r\n              <div class=\"panel-paper\">\r\n                <svg class=\"brand-logo\" viewBox=\"0 0 33 19\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\r\n                  <polygon points=\"0.5,8.2 15.2,0 15.2,8.2\" fill=\"#13130e\" />\r\n                  <polygon points=\"17.8,0 32.5,8.2 17.8,8.2\" fill=\"#13130e\" />\r\n                  <polygon points=\"0,10.8 15.2,10.8 0,19\" fill=\"#13130e\" />\r\n                  <polygon points=\"17.8,10.8 33,10.8 33,19\" fill=\"#13130e\" />\r\n                </svg>\r\n                <span class=\"card-index\">01</span>\r\n                <div class=\"text-block\">\r\n                  <h2 class=\"headline\">Your calm,<br />Personal co-pilot.</h2>\r\n                  <p class=\"body-copy\">Helping you stay on track without<br />the mental load.</p>\r\n                </div>\r\n              </div>\r\n              <div class=\"panel-art\">\r\n                <img draggable=\"false\" alt=\"Coastal pine tree overlooking rocky green islands and blue sea\" />\r\n              </div>\r\n            </div>\r\n          </div>\r\n        </article>\r\n\r\n        <!-- Card 02 -->\r\n        <article class=\"card-slot card-2\" data-card=\"1\" tabindex=\"0\" aria-label=\"02 Making everyday Planning feel easier.\">\r\n          <div class=\"stamp-wrap\">\r\n            <div class=\"stamp-card\">\r\n              <div class=\"stamp-sheen\"></div>\r\n              <div class=\"panel-art\">\r\n                <img draggable=\"false\" alt=\"Woodblock illustration of clouds floating across a deep blue sky\" />\r\n              </div>\r\n              <div class=\"panel-paper\">\r\n                <div class=\"text-block\">\r\n                  <h2 class=\"headline\">Making everyday<br />Planning feel easier.</h2>\r\n                  <p class=\"body-copy\">Organizes your day so nothing slips<br />through.</p>\r\n                </div>\r\n                <svg class=\"brand-logo\" viewBox=\"0 0 33 19\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\r\n                  <polygon points=\"0.5,8.2 15.2,0 15.2,8.2\" fill=\"#13130e\" />\r\n                  <polygon points=\"17.8,0 32.5,8.2 17.8,8.2\" fill=\"#13130e\" />\r\n                  <polygon points=\"0,10.8 15.2,10.8 0,19\" fill=\"#13130e\" />\r\n                  <polygon points=\"17.8,10.8 33,10.8 33,19\" fill=\"#13130e\" />\r\n                </svg>\r\n                <span class=\"card-index\">02</span>\r\n              </div>\r\n            </div>\r\n          </div>\r\n        </article>\r\n\r\n        <!-- Card 03 -->\r\n        <article class=\"card-slot card-3\" data-card=\"2\" tabindex=\"0\" aria-label=\"03 Taking care of the ittle things you forget.\">\r\n          <div class=\"stamp-wrap\">\r\n            <div class=\"stamp-card\">\r\n              <div class=\"stamp-sheen\"></div>\r\n              <div class=\"panel-paper\">\r\n                <svg class=\"brand-logo\" viewBox=\"0 0 33 19\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\r\n                  <polygon points=\"0.5,8.2 15.2,0 15.2,8.2\" fill=\"#13130e\" />\r\n                  <polygon points=\"17.8,0 32.5,8.2 17.8,8.2\" fill=\"#13130e\" />\r\n                  <polygon points=\"0,10.8 15.2,10.8 0,19\" fill=\"#13130e\" />\r\n                  <polygon points=\"17.8,10.8 33,10.8 33,19\" fill=\"#13130e\" />\r\n                </svg>\r\n                <span class=\"card-index\">03</span>\r\n                <div class=\"text-block\">\r\n                  <h2 class=\"headline\">Taking care of the<br />ittle things you forget.</h2>\r\n                  <p class=\"body-copy\">Keeps track of tasks and reminders<br />so you don&#39;t have to.</p>\r\n                </div>\r\n              </div>\r\n              <div class=\"panel-art\">\r\n                <img draggable=\"false\" alt=\"Terraced hillside rice fields with wooden farmhouses\" />\r\n              </div>\r\n            </div>\r\n          </div>\r\n        </article>\r\n      </div>\r\n    </div>\r\n  </main>\r\n\r\n  ","css":"/* Embedded Inter subset for a self-contained copyable component.\r\nCopyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttps://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded,\r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\n@font-face { font-family: \"StampInter\"; src: url(\"/media/inline/0ac5492f2c6d.woff\") format(\"woff\"); font-weight: 100 900; font-style: normal; font-display: swap; }\n\r\n    *, *::before, *::after {\r\n      box-sizing: border-box;\r\n      margin: 0;\r\n      padding: 0;\r\n    }\r\n\r\n    html, body {\r\n      width: 100%;\r\n      min-height: 100%;\r\n      background-color: #111111;\r\n      color: #12120d;\r\n      font-family: 'StampInter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;\r\n      -webkit-font-smoothing: antialiased;\r\n      -moz-osx-font-smoothing: grayscale;\r\n      overflow: hidden;\r\n      user-select: none;\r\n    }\r\n\r\n    .viewport {\r\n      width: 100%;\r\n      height: var(--motion-height,100dvh);\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      background-color: #111111;\r\n      perspective: 1400px;\r\n    }\r\n\r\n    /* Exact 1024x576 design canvas, scaled cleanly to fit any viewport */\r\n    .stage {\r\n      width: 1024px;\r\n      height: 576px;\r\n      position: relative;\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      transform-origin: center center;\r\n      flex-shrink: 0;\r\n    }\r\n\r\n    .cards-row {\r\n      display: flex;\r\n      align-items: center;\r\n      gap: 56px;\r\n      /* Exact vertical offset: y=85 to y=490 -> 85 top, 86 bottom -> -0.5px from exact center */\r\n      transform: translateY(-0.5px);\r\n    }\r\n\r\n    .card-slot {\r\n      width: 246px;\r\n      height: 406px;\r\n      position: relative;\r\n      perspective: 1000px;\r\n      cursor: pointer;\r\n    }\r\n\r\n    .stamp-wrap {\r\n      width: 246px;\r\n      height: 406px;\r\n      position: relative;\r\n      transform-style: preserve-3d;\r\n      will-change: transform, filter;\r\n      filter: drop-shadow(0 0 0 rgba(0, 0, 0, 0));\r\n    }\r\n\r\n    .stamp-card {\r\n      width: 246px;\r\n      height: 406px;\r\n      position: relative;\r\n      background-color: #f3f3e7;\r\n      display: flex;\r\n      flex-direction: column;\r\n      overflow: hidden;\r\n      mask-image: var(--stamp-mask);\r\n      -webkit-mask-image: var(--stamp-mask);\r\n      mask-size: 246px 406px;\r\n      -webkit-mask-size: 246px 406px;\r\n      mask-repeat: no-repeat;\r\n      -webkit-mask-repeat: no-repeat;\r\n    }\r\n\r\n    /* Subtle paper grain & tactile sheen (invisible at rest, emerges subtly on hover) */\r\n    .stamp-sheen {\r\n      position: absolute;\r\n      inset: 0;\r\n      pointer-events: none;\r\n      z-index: 5;\r\n      opacity: 0;\r\n      background: radial-gradient(\r\n        circle at var(--mx, 50%) var(--my, 50%),\r\n        rgba(255, 255, 245, 0.22) 0%,\r\n        rgba(255, 255, 245, 0.0) 62%\r\n      );\r\n      transition: opacity 0.35s ease;\r\n    }\r\n\r\n    .card-slot:hover .stamp-sheen {\r\n      opacity: 1;\r\n    }\r\n\r\n    .panel-paper {\r\n      width: 246px;\r\n      height: 203px;\r\n      position: relative;\r\n      background-color: #f3f3e7;\r\n      flex-shrink: 0;\r\n    }\r\n\r\n    .panel-art {\r\n      width: 246px;\r\n      height: 203px;\r\n      position: relative;\r\n      overflow: hidden;\r\n      flex-shrink: 0;\r\n      background-color: #222222;\r\n    }\r\n\r\n    .panel-art img {\r\n      width: 100%;\r\n      height: 100%;\r\n      display: block;\r\n      object-fit: cover;\r\n      pointer-events: none;\r\n    }\r\n\r\n    /* Brand Logo SVG */\r\n    .brand-logo {\r\n      position: absolute;\r\n      width: 33px;\r\n      height: 19px;\r\n      display: block;\r\n    }\r\n\r\n    /* Card 1 & 3 top bar */\r\n    .card-1 .brand-logo,\r\n    .card-3 .brand-logo {\r\n      left: 20px;\r\n      top: 29px;\r\n    }\r\n\r\n    /* Card 2 bottom bar */\r\n    .card-2 .brand-logo {\r\n      left: 20px;\r\n      bottom: 30px;\r\n    }\r\n\r\n    /* Index number 01 / 02 / 03 */\r\n    .card-index {\r\n      position: absolute;\r\n      font-family: 'StampInter', 'Helvetica Neue', Arial, sans-serif;\r\n      font-size: 26.5px;\r\n      font-weight: 300;\r\n      line-height: 1;\r\n      letter-spacing: -0.02em;\r\n      color: #242420;\r\n      font-variant-numeric: tabular-nums;\r\n    }\r\n\r\n    .card-1 .card-index,\r\n    .card-3 .card-index {\r\n      right: 21px;\r\n      top: 26px;\r\n    }\r\n\r\n    .card-2 .card-index {\r\n      right: 21px;\r\n      bottom: 27px;\r\n    }\r\n\r\n    /* Text blocks */\r\n    .text-block {\r\n      position: absolute;\r\n    }\r\n\r\n    .card-1 .text-block {\r\n      left: 21px;\r\n      top: 104px;\r\n    }\r\n\r\n    .card-2 .text-block {\r\n      left: 15px;\r\n      top: 19px;\r\n    }\r\n\r\n    .card-3 .text-block {\r\n      left: 21px;\r\n      top: 101px;\r\n    }\r\n\r\n    .headline {\r\n      font-size: 19.6px;\r\n      font-weight: 600;\r\n      line-height: 23.2px;\r\n      letter-spacing: -0.028em;\r\n      color: #13130e;\r\n      margin-bottom: 6.5px;\r\n    }\r\n\r\n    .card-2 .headline {\r\n      font-size: 20px;\r\n      line-height: 23.5px;\r\n      margin-bottom: 7.5px;\r\n    }\r\n\r\n    .card-3 .headline {\r\n      font-size: 20px;\r\n      line-height: 23.2px;\r\n      margin-bottom: 8px;\r\n    }\r\n\r\n    .body-copy {\r\n      font-size: 11.4px;\r\n      font-weight: 400;\r\n      line-height: 14px;\r\n      letter-spacing: -0.012em;\r\n      color: #6b6b5e;\r\n    }\r\n\r\n    .card-2 .body-copy {\r\n      line-height: 14.2px;\r\n    }\r\n\r\n    .card-3 .body-copy {\r\n      line-height: 14.2px;\r\n    }\r\n\r\n    /* Hidden SVG defs */\r\n    .svg-defs {\r\n      position: absolute;\r\n      width: 0;\r\n      height: 0;\r\n      pointer-events: none;\r\n      overflow: hidden;\r\n    }\r\n\r\n\r\n    .viewport {position:relative;isolation:isolate;overflow:hidden;}\r\n    .headline,.body-copy {white-space:pre-line;}\r\n    .card-slot {outline:none;}\r\n    .card-slot:focus-visible {outline:2px solid #d8d8bc;outline-offset:8px;}\r\n    .card-slot[data-engaged=true] .stamp-sheen {opacity:1;}\r\n    .viewport[data-layout=stack] {height:auto;min-height:var(--motion-height,100dvh);padding:32px 16px;}\r\n    [data-layout=stack] .stage {width:auto;height:auto;transform:none!important;}\r\n    [data-layout=stack] .cards-row {flex-direction:column;gap:32px;transform:none;}\r\n    [data-reduced=true] * {transition:none!important;animation:none!important;}\r\n    .viewport[data-theme=light] {background:#f4f4f4;}\r\n\r\n    @media(max-width:560px){html,body{overflow-y:auto;}}\r\n","width":1024,"height":576,"responsive":true},options);
  const cards=createPerforatedStampCards(surface,options);
  return {
    ...surface.controller,
    update(next){surface.controller.update(next);cards.update(next);},
    destroy(){cards.destroy();surface.controller.destroy();},
  };
}
