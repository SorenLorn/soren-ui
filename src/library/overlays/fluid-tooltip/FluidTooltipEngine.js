// src/lib/motion-core/fluid-tooltip.mjs
import { gsap } from "gsap";
import { createSurface } from "../../_shared/motion-runtime";
function createFluidTooltip(target, initial, CSS2, MARKUP2, ITEMS2, LOGO2, PAINTING2) {
  const scope = createSurface(target, { css: CSS2, markup: MARKUP2, width: 1288, height: 1080 }, initial);
  const { root, on } = scope, scene = root.querySelector(".ft-scene"), stage = root.querySelector(".ft-stage");
  const rail = root.querySelector(".ft-rail"), tip = root.querySelector(".ft-tooltip"), track = root.querySelector(".ft-label-track");
  const buttons = [...root.querySelectorAll(".ft-trigger")], rows = [...root.querySelectorAll(".ft-label-row")], logo = root.querySelector(".ft-logo");
  const state = { y: 0, width: 252, opacity: 0 }, centers = [], widths = [];
  scene.style.setProperty("--ft-painting", `url("${PAINTING2}")`);
  const painting = new scope.window.Image();
  painting.src = PAINTING2;
  const paintingReady = painting.decode().catch(() => {
  });
  let options = { ...initial }, active = ITEMS2.some((item) => item.id === initial?.active) ? initial.active : "today";
  let hint = -1, tween = null, hideTimer = 0, dead = false, ready = false;
  tip.id = "ft-tip-" + Math.random().toString(36).slice(2, 10);
  function paint() {
    if (dead) return;
    tip.style.transform = `translateY(${state.y}px)`;
    tip.style.width = state.width + "px";
    tip.style.opacity = String(state.opacity);
    track.style.transform = `translateY(${-state.y}px)`;
    scene.dataset.tooltipY = state.y.toFixed(3);
    scene.dataset.tooltipWidth = state.width.toFixed(3);
  }
  function cancelHide() {
    if (hideTimer) {
      scope.clearTimeout(hideTimer);
      hideTimer = 0;
    }
  }
  function highlight(immediate = false) {
    buttons.forEach((button, index) => {
      const selected = ITEMS2[index].id === active;
      button.setAttribute("aria-current", selected ? "page" : "false");
      const backgroundColor = selected ? "rgba(255,255,255,.11)" : index === hint ? "rgba(255,255,255,.025)" : "rgba(255,255,255,0)";
      if (immediate || scope.reduced()) gsap.set(button, { backgroundColor });
      else gsap.to(button, { backgroundColor, duration: 0.13, overwrite: true });
    });
  }
  function show(index, immediate = false) {
    if (dead || index < 0 || index >= ITEMS2.length) return;
    cancelHide();
    hint = index;
    scene.dataset.hint = ITEMS2[index].id;
    tip.setAttribute("aria-hidden", "false");
    tip.setAttribute("aria-label", rows[index].querySelector(".ft-label").textContent);
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute("aria-describedby", tip.id);
      else button.removeAttribute("aria-describedby");
    });
    if (!ready) return;
    tween?.kill();
    highlight(immediate);
    const next = { y: centers[index] - 43, width: widths[index], opacity: 1 };
    if (immediate || scope.reduced()) {
      Object.assign(state, next);
      paint();
      return;
    }
    const first = state.opacity < 0.01;
    if (first) {
      state.y = next.y;
      state.width = next.width;
      paint();
    }
    tween = gsap.to(state, { ...next, duration: first ? 0.15 : 0.43, ease: first ? "power2.out" : "expo.out", overwrite: true, onUpdate: paint });
  }
  function hide(immediate = false) {
    cancelHide();
    hint = -1;
    scene.dataset.hint = "none";
    tip.setAttribute("aria-hidden", "true");
    buttons.forEach((button) => button.removeAttribute("aria-describedby"));
    tween?.kill();
    highlight(immediate);
    if (immediate || scope.reduced()) {
      state.opacity = 0;
      paint();
    } else tween = gsap.to(state, { opacity: 0, duration: 0.15, ease: "power2.out", onUpdate: paint });
  }
  function leave() {
    cancelHide();
    hideTimer = scope.setTimeout(() => {
      hideTimer = 0;
      const focused = buttons.indexOf(root.activeElement);
      if (focused >= 0) show(focused);
      else hide();
    }, 75);
  }
  function select(index) {
    const next = ITEMS2[index].id, changed = next !== active;
    active = next;
    scene.dataset.active = active;
    highlight();
    show(index);
    if (changed) options.onSelect?.(active);
  }
  function fit() {
    if (dead) return;
    stage.style.setProperty("--ft-fit", String(Math.min(1, scene.clientHeight / 1080)));
    buttons.forEach((button, index) => {
      centers[index] = rail.offsetTop + button.offsetTop + button.offsetHeight / 2;
      rows[index].style.top = centers[index] - 43 + "px";
      widths[index] = Math.ceil(rows[index].offsetWidth + 64);
    });
    if (ready && hint >= 0) {
      tween?.kill();
      Object.assign(state, { y: centers[hint] - 43, width: widths[hint], opacity: 1 });
      tip.setAttribute("aria-label", rows[hint].querySelector(".ft-label").textContent);
    }
    paint();
  }
  function profile() {
    const label = options.profileLabel ?? "LeiBox";
    rows[5].querySelector(".ft-label").textContent = label;
    buttons[5].setAttribute("aria-label", label);
    logo.src = options.logoSrc || LOGO2;
  }
  buttons.forEach((button, index) => {
    on(button, "pointerenter", (event) => {
      if (event.pointerType !== "touch") show(index);
    });
    on(button, "pointerleave", (event) => {
      if (event.pointerType !== "touch") leave();
    });
    on(button, "focus", () => show(index));
    on(button, "blur", leave);
    on(button, "click", () => select(index));
    on(button, "keydown", (event) => {
      let next = index;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % buttons.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index + buttons.length - 1) % buttons.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      else if (event.key === "Escape") {
        event.preventDefault();
        hide(true);
        return;
      } else return;
      event.preventDefault();
      buttons[next].focus();
    });
  });
  on(scene, "pointerdown", (event) => {
    if (!event.target.closest(".ft-trigger")) {
      root.activeElement?.blur();
      hide();
    }
  });
  on(scope.document, "pointerdown", (event) => {
    if (!event.composedPath().includes(scope.element)) hide();
  });
  on(scene, "keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
    const index = Number(event.key) - 1;
    if (index >= 0 && index < 5) {
      event.preventDefault();
      buttons[index].focus();
      select(index);
    }
  });
  on(logo, "error", () => {
    if (logo.src !== LOGO2) logo.src = LOGO2;
  });
  const media = scope.matchMedia("(prefers-reduced-motion: reduce)");
  on(media, "change", () => {
    scope.controller.update({});
    if (scope.reduced()) {
      tween?.kill();
      gsap.killTweensOf(buttons);
      if (hint >= 0) show(hint, true);
      else hide(true);
    }
  });
  on(scope.document, "visibilitychange", () => {
    if (scope.document.hidden) {
      cancelHide();
      tween?.pause();
    } else tween?.resume();
  });
  const resize = new scope.ResizeObserver(fit);
  resize.observe(scene);
  scope.addCleanup(() => resize.disconnect());
  profile();
  fit();
  highlight(true);
  scene.dataset.active = active;
  scene.dataset.hint = "none";
  tip.setAttribute("aria-hidden", "true");
  scope.ready();
  Promise.all([scope.document.fonts.ready, paintingReady]).then(() => {
    if (dead) return;
    ready = true;
    fit();
    scene.dataset.ready = "true";
    scope.body.dataset.motionReady = "true";
  });
  scope.addCleanup(() => {
    dead = true;
    cancelHide();
    tween?.kill();
    gsap.killTweensOf([state, ...buttons]);
  });
  return { ...scope.controller, update(next) {
    if (dead) return;
    options = { ...options, ...next };
    scope.controller.update(next);
    if (next.reducedMotion !== void 0 && scope.reduced()) {
      tween?.kill();
      gsap.killTweensOf(buttons);
      if (hint < 0) state.opacity = 0;
    }
    if (ITEMS2.some((item) => item.id === next.active)) {
      active = next.active;
      scene.dataset.active = active;
      highlight();
    }
    if (next.profileLabel !== void 0 || next.logoSrc !== void 0) profile();
    fit();
  } };
}

// src/lib/motion-core/fluid-tooltip-entry.js
/*!
 Embedded Inter subset for a self-contained copyable component.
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


Lucide icon license
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
var CSS = '@font-face { font-family: "FluidTooltipInter"; src: url("/media/inline/0ac5492f2c6d.woff") format("woff"); font-weight: 100 900; font-style: normal; font-display: swap; }\n.ft-scene{position:relative;width:100%;height:var(--motion-height,1080px);overflow:hidden;isolation:isolate;background:#35363a;color:#f2f2f3;font-family:FluidTooltipInter,Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased}\r\n.ft-stage{position:absolute;left:50%;top:50%;width:1288px;height:1080px;background:var(--ft-painting,none) center/cover no-repeat;transform:translate(-50%,-50%) scale(var(--ft-fit,1));transform-origin:center;isolation:isolate}\r\n.ft-panel{position:absolute;inset:0 0 0 194px;border-left:2px solid #ffffff20;background:#35363a;box-shadow:-20px 0 46px #00000030}\r\n.ft-grain{position:absolute;inset:0;pointer-events:none;opacity:.024;z-index:4;background-image:var(--ft-grain)}\r\n.ft-rail{position:absolute;left:236px;top:218px;display:flex;flex-direction:column;gap:9px;width:100px}\r\n.ft-trigger{position:relative;display:grid;place-items:center;flex:0 0 100px;width:100px;height:100px;padding:0;border:0;border-radius:35px;background:transparent;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}\r\n.ft-trigger:focus-visible{outline:3px solid #e9edf7;outline-offset:5px}.ft-trigger svg{width:44px;height:44px;pointer-events:none}.ft-trigger[data-item=tasks] svg path:first-child{fill:currentColor;stroke:none}.ft-trigger[data-item=tasks] svg path:last-child{stroke-dasharray:36 3 1.7 3 1.7 3}.ft-trigger[data-item=focus] svg circle:last-child{fill:currentColor}\r\n.ft-logo{display:block;width:66px;height:66px;object-fit:contain;border:1px solid #ffffff50;border-radius:50%;background:#fff;padding:4px;pointer-events:none}\r\n.ft-tooltip{position:absolute;left:356px;top:0;width:252px;height:86px;overflow:hidden;border-radius:43px;background:#1e1e23;box-shadow:0 6px 22px #1b203a12;pointer-events:none;opacity:0;will-change:transform,width,opacity}\r\n.ft-label-track{position:absolute;left:32px;top:0;will-change:transform}.ft-label-row{position:absolute;left:0;display:flex;align-items:center;gap:18px;height:86px;width:max-content;white-space:nowrap;font-size:38px;font-weight:600;line-height:46px;letter-spacing:-.8px}\r\n.ft-label-row kbd{min-width:75px;padding:0;background:none;border:0;font:600 38px/46px FluidTooltipInter,Arial,Helvetica,sans-serif;letter-spacing:-1.2px;color:#89898e}\r\n.ft-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\r\n\n.ft-scene{--ft-grain:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22180%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%22.8%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%20seed%3D%2217%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23n)%22%20opacity%3D%22.7%22%2F%3E%3C%2Fsvg%3E")}\n';
var MARKUP = '<main class="ft-scene notranslate" translate="no" aria-label="Fluid navigation tooltips"><div class="ft-stage"><div class="ft-panel" aria-hidden="true"></div><nav class="ft-rail" aria-label="Workspace shortcuts"><button type="button" class="ft-trigger" data-item="today" aria-label="Today" aria-keyshortcuts="Meta+1 Control+1"><svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun-medium" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 3v1"></path><path d="M12 20v1"></path><path d="M3 12h1"></path><path d="M20 12h1"></path><path d="m18.364 5.636-.707.707"></path><path d="m6.343 17.657-.707.707"></path><path d="m5.636 5.636.707.707"></path><path d="m17.657 17.657.707.707"></path></svg></button><button type="button" class="ft-trigger" data-item="tasks" aria-label="Tasks" aria-keyshortcuts="Meta+2 Control+2"><svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-pie" aria-hidden="true"><path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"></path><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path></svg></button><button type="button" class="ft-trigger" data-item="calendar" aria-label="Calendar" aria-keyshortcuts="Meta+3 Control+3"><svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar" aria-hidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg></button><button type="button" class="ft-trigger" data-item="focus" aria-label="Focus" aria-keyshortcuts="Meta+4 Control+4"><svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-dot" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="1"></circle></svg></button><button type="button" class="ft-trigger" data-item="settings" aria-label="Settings" aria-keyshortcuts="Meta+5 Control+5"><svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings" aria-hidden="true"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"></path><circle cx="12" cy="12" r="3"></circle></svg></button><button type="button" class="ft-trigger" data-item="profile" aria-label="LeiBox"><img class="ft-logo" src="/media/inline/042d103fd6c0.svg" alt="" draggable="false"/></button></nav><div class="ft-tooltip" role="tooltip" aria-hidden="true"><div class="ft-label-track"><div class="ft-label-row" data-label="today" aria-hidden="true"><span class="ft-label">Today</span><kbd>\u23181</kbd></div><div class="ft-label-row" data-label="tasks" aria-hidden="true"><span class="ft-label">Tasks</span><kbd>\u23182</kbd></div><div class="ft-label-row" data-label="calendar" aria-hidden="true"><span class="ft-label">Calendar</span><kbd>\u23183</kbd></div><div class="ft-label-row" data-label="focus" aria-hidden="true"><span class="ft-label">Focus</span><kbd>\u23184</kbd></div><div class="ft-label-row" data-label="settings" aria-hidden="true"><span class="ft-label">Settings</span><kbd>\u23185</kbd></div><div class="ft-label-row" data-label="profile" aria-hidden="true"><span class="ft-label">LeiBox</span></div></div></div><div class="ft-grain" aria-hidden="true"></div></div></main>';
var ITEMS = [{ "id": "today", "label": "Today", "shortcut": "\u23181" }, { "id": "tasks", "label": "Tasks", "shortcut": "\u23182" }, { "id": "calendar", "label": "Calendar", "shortcut": "\u23183" }, { "id": "focus", "label": "Focus", "shortcut": "\u23184" }, { "id": "settings", "label": "Settings", "shortcut": "\u23185" }, { "id": "profile", "label": "LeiBox", "shortcut": "" }];
var LOGO = "/media/inline/042d103fd6c0.svg";
var PAINTING = "/media/inline/bcc24ac4c23f.webp";
function mountFluidTooltip(target, options = {}) {
  return createFluidTooltip(target, options, CSS, MARKUP, ITEMS, LOGO, PAINTING);
}
export {
  mountFluidTooltip
};
