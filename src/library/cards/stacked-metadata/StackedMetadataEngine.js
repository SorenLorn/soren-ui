// src/lib/motion-core/stacked-metadata.mjs
import { createSurface } from "../../_shared/motion-runtime";

// src/lib/motion-core/stacked-metadata-spring.mjs
var METADATA_SPRING = { mass: 1, stiffness: 175, damping: 20 };
var decay = METADATA_SPRING.damping / (2 * METADATA_SPRING.mass);
var frequency = Math.sqrt(METADATA_SPRING.stiffness / METADATA_SPRING.mass - decay * decay);
function advanceMetadataSpring(state, seconds) {
  const offset = state.value - state.target;
  const envelope = Math.exp(-decay * seconds);
  const cos = Math.cos(frequency * seconds), sin = Math.sin(frequency * seconds);
  const velocity = state.velocity;
  state.value = state.target + envelope * (offset * cos + (velocity + decay * offset) / frequency * sin);
  state.velocity = envelope * (velocity * cos - (decay * velocity + METADATA_SPRING.stiffness * offset) / frequency * sin);
  if (Math.abs(state.value - state.target) < 1e-4 && Math.abs(state.velocity) < 1e-3) {
    state.value = state.target;
    state.velocity = 0;
  }
}

// src/lib/motion-core/stacked-metadata.mjs
var DEFAULT_METADATA_ROWS = [
  { title: "Checkout Flow Redesign", priority: "High", date: "Mar 31", assignee: "Matt" },
  { title: "Edge Cache Rollout v2", priority: "Medium", date: "Apr 15", assignee: "Infra", team: true },
  { title: "Passkey Login for Teams", priority: "High", date: "Feb 28", assignee: "Alex" }
];
function createStackedMetadata(target, initial, css, markup, icons) {
  const scope = createSurface(target, { css, markup, width: 800, height: 600, responsive: true }, initial);
  const { root, on } = scope, scene = root.querySelector(".sm-scene"), list = root.querySelector(".sm-rows");
  const owner = target.ownerDocument, browser = owner.defaultView, media = browser.matchMedia("(prefers-reduced-motion: reduce)");
  let options = { heading: "In Progress", theme: "dark", expanded: -1, ...initial };
  let rows = [], hovered = -1, focused = -1, pinned = -1, dead = false;
  let frame = 0, lastTime = null, visible = true;
  const reduced = () => options.reducedMotion ?? media.matches;
  const current = () => focused >= 0 ? focused : hovered >= 0 ? hovered : pinned;
  const moving = () => rows.some((row) => row.spring.value !== row.spring.target || row.spring.velocity !== 0);
  function draw(row) {
    const progress = row.spring.value;
    row.node.style.setProperty("--sm-phase", String(progress));
    row.node.style.setProperty("--sm-stack", `${row.fullWidth - 2 * row.overlap * (1 - progress)}px`);
  }
  function stop() {
    if (frame) browser.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = null;
    scene.dataset.running = "false";
  }
  function advance(now) {
    if (lastTime === null) return;
    const seconds = Math.max(0, (now - lastTime) / 1e3);
    lastTime = Math.max(now, lastTime);
    rows.forEach((row) => {
      advanceMetadataSpring(row.spring, seconds);
      draw(row);
    });
  }
  function wake() {
    if (dead || reduced() || !visible || owner.hidden || !moving()) {
      stop();
      return;
    }
    if (frame) return;
    lastTime ?? (lastTime = browser.performance.now());
    scene.dataset.running = "true";
    frame = browser.requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (dead || owner.hidden || !visible) {
      stop();
      return;
    }
    advance(now);
    wake();
  }
  function settle() {
    rows.forEach((row) => {
      row.spring.value = row.spring.target;
      row.spring.velocity = 0;
      draw(row);
    });
    stop();
  }
  function paint(notify = false) {
    if (lastTime !== null) advance(browser.performance.now());
    const active = current(), changed = scene.dataset.active !== String(active);
    scene.dataset.active = String(active);
    rows.forEach((row, index) => {
      const open = active === index;
      row.node.dataset.expanded = String(open);
      row.node.setAttribute("aria-expanded", String(open));
      row.spring.target = open ? 1 : 0;
    });
    if (reduced()) settle();
    else wake();
    if (changed && notify) options.onExpandChange?.(active);
  }
  function measure() {
    rows.forEach((row) => {
      const { node } = row;
      const tags = [...node.querySelectorAll(".sm-tag")];
      const gap = parseFloat(browser.getComputedStyle(node).getPropertyValue("--sm-gap"));
      const overlap = parseFloat(browser.getComputedStyle(node).getPropertyValue("--sm-overlap"));
      const widths = tags.map((tag) => tag.offsetWidth);
      row.fullWidth = widths.reduce((a, b) => a + b, 0) + gap * 2;
      row.overlap = overlap;
      node.style.setProperty("--sm-full", `${row.fullWidth}px`);
      tags.forEach((tag, index) => {
        const right = widths.slice(index + 1).reduce((a, b) => a + b, 0) + gap * (2 - index);
        tag.style.right = `${right}px`;
        tag.style.setProperty("--sm-shift", `${(2 - index) * overlap}px`);
      });
      draw(row);
    });
  }
  function buildRows() {
    stop();
    const data = Array.isArray(options.items) && options.items.length ? options.items.slice(0, 12) : DEFAULT_METADATA_ROWS;
    scene.dataset.ready = "false";
    list.replaceChildren();
    rows = data.map((item, index) => {
      const node = owner.createElement("button");
      node.type = "button";
      node.className = "sm-row";
      node.dataset.index = String(index);
      node.innerHTML = `<span class="sm-progress" aria-hidden="true"><i></i></span><span class="sm-title"></span><span class="sm-tags" aria-hidden="true"><span class="sm-tag sm-priority">${icons.priority}<span></span></span><span class="sm-tag sm-date">${icons.calendar}<span></span></span><span class="sm-tag sm-person">${item.team ? '<i class="sm-team"></i>' : icons.person}<span></span></span></span>`;
      const values = [item.title, item.priority, item.date, item.assignee].map((value) => String(value ?? ""));
      node.querySelector(".sm-title").textContent = values[0];
      [".sm-priority span", ".sm-date span", ".sm-person span"].forEach((selector, i) => {
        node.querySelector(selector).textContent = values[i + 1];
      });
      node.setAttribute("aria-label", values.join(", "));
      node.dataset.priority = values[1].toLowerCase();
      list.append(node);
      return { node, fullWidth: 0, overlap: 0, spring: { value: 0, velocity: 0, target: 0 } };
    });
    hovered = focused = -1;
    pinned = Number.isInteger(options.expanded) && options.expanded >= 0 && options.expanded < rows.length ? options.expanded : -1;
    rows.forEach((row, index) => {
      row.spring.value = row.spring.target = pinned === index ? 1 : 0;
    });
    measure();
    paint();
    scene.dataset.ready = "true";
  }
  function appearance() {
    scene.dataset.theme = options.theme === "light" ? "light" : "dark";
    scene.dataset.reduced = String(reduced());
    root.querySelector(".sm-heading-text").textContent = String(options.heading ?? "In Progress");
    if (reduced()) settle();
    else wake();
  }
  const rowFor = (event) => event.target.closest?.(".sm-row");
  const rowIndex = (event) => Number(rowFor(event)?.dataset.index ?? -1);
  on(list, "pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const row = rowFor(event);
    if (!row || row.contains(event.relatedTarget)) return;
    hovered = rowIndex(event);
    paint(true);
  });
  on(list, "pointerout", (event) => {
    if (event.pointerType === "touch") return;
    const row = rowFor(event);
    if (!row || row.contains(event.relatedTarget)) return;
    hovered = -1;
    paint(true);
  });
  on(list, "focusin", (event) => {
    if (rowFor(event)?.matches(":focus-visible")) {
      focused = rowIndex(event);
      paint(true);
    }
  });
  on(list, "focusout", () => {
    focused = -1;
    paint(true);
  });
  on(list, "click", (event) => {
    const index = rowIndex(event);
    if (index < 0) return;
    pinned = pinned === index ? -1 : index;
    if (event.detail) focused = -1;
    paint(true);
  });
  on(list, "keydown", (event) => {
    const index = rowIndex(event);
    if (index < 0) return;
    let next;
    if (event.key === "ArrowDown") next = (index + 1) % rows.length;
    if (event.key === "ArrowUp") next = (index + rows.length - 1) % rows.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = rows.length - 1;
    if (next !== void 0) {
      event.preventDefault();
      rows[next].node.focus();
      focused = next;
      paint(true);
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      hovered = focused = pinned = -1;
      paint(true);
    }
  });
  on(media, "change", appearance);
  on(owner, "visibilitychange", () => {
    if (owner.hidden) {
      advance(browser.performance.now());
      stop();
    } else wake();
  });
  const visibility = new browser.IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
    else {
      advance(browser.performance.now());
      stop();
    }
  });
  visibility.observe(scope.element);
  const resize = new browser.ResizeObserver(measure);
  resize.observe(scene);
  appearance();
  buildRows();
  owner.fonts.ready.then(() => {
    if (!dead) measure();
  });
  scene.dataset.ready = "true";
  scope.ready();
  return {
    ...scope.controller,
    update(next) {
      if (dead) return;
      options = { ...options, ...next };
      scope.controller.update(next);
      appearance();
      if ("items" in next) buildRows();
      if ("expanded" in next) {
        hovered = focused = -1;
        pinned = Number.isInteger(next.expanded) && next.expanded >= 0 && next.expanded < rows.length ? next.expanded : -1;
        paint();
      }
      measure();
    },
    destroy() {
      if (dead) return;
      dead = true;
      stop();
      visibility.disconnect();
      resize.disconnect();
      scope.controller.destroy();
    }
  };
}

// src/lib/motion-core/stacked-metadata-entry.js
/*! Lucide icons, ISC: ISC License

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
function mountStackedMetadata(target, options = {}) {
  return createStackedMetadata(target, options, `/* Embedded Inter subset for a self-contained copyable component.\r
Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\r
\r
This Font Software is licensed under the SIL Open Font License, Version 1.1.\r
This license is copied below, and is also available with a FAQ at:\r
https://scripts.sil.org/OFL\r
\r
\r
-----------------------------------------------------------\r
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r
-----------------------------------------------------------\r
\r
PREAMBLE\r
The goals of the Open Font License (OFL) are to stimulate worldwide\r
development of collaborative font projects, to support the font creation\r
efforts of academic and linguistic communities, and to provide a free and\r
open framework in which fonts may be shared and improved in partnership\r
with others.\r
\r
The OFL allows the licensed fonts to be used, studied, modified and\r
redistributed freely as long as they are not sold by themselves. The\r
fonts, including any derivative works, can be bundled, embedded,\r
redistributed and/or sold with any software provided that any reserved\r
names are not used by derivative works. The fonts and derivatives,\r
however, cannot be released under any other type of license. The\r
requirement for fonts to remain under this license does not apply\r
to any document created using the fonts or their derivatives.\r
\r
DEFINITIONS\r
"Font Software" refers to the set of files released by the Copyright\r
Holder(s) under this license and clearly marked as such. This may\r
include source files, build scripts and documentation.\r
\r
"Reserved Font Name" refers to any names specified as such after the\r
copyright statement(s).\r
\r
"Original Version" refers to the collection of Font Software components as\r
distributed by the Copyright Holder(s).\r
\r
"Modified Version" refers to any derivative made by adding to, deleting,\r
or substituting -- in part or in whole -- any of the components of the\r
Original Version, by changing formats or by porting the Font Software to a\r
new environment.\r
\r
"Author" refers to any designer, engineer, programmer, technical\r
writer or other person who contributed to the Font Software.\r
\r
PERMISSION & CONDITIONS\r
Permission is hereby granted, free of charge, to any person obtaining\r
a copy of the Font Software, to use, study, copy, merge, embed, modify,\r
redistribute, and sell modified and unmodified copies of the Font\r
Software, subject to the following conditions:\r
\r
1) Neither the Font Software nor any of its individual components,\r
in Original or Modified Versions, may be sold by itself.\r
\r
2) Original or Modified Versions of the Font Software may be bundled,\r
redistributed and/or sold with any software, provided that each copy\r
contains the above copyright notice and this license. These can be\r
included either as stand-alone text files, human-readable headers or\r
in the appropriate machine-readable metadata fields within text or\r
binary files as long as those fields can be easily viewed by the user.\r
\r
3) No Modified Version of the Font Software may use the Reserved Font\r
Name(s) unless explicit written permission is granted by the corresponding\r
Copyright Holder. This restriction only applies to the primary font name as\r
presented to the users.\r
\r
4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r
Software shall not be used to promote, endorse or advertise any\r
Modified Version, except to acknowledge the contribution(s) of the\r
Copyright Holder(s) and the Author(s) or with their explicit written\r
permission.\r
\r
5) The Font Software, modified or unmodified, in part or in whole,\r
must be distributed entirely under this license, and must not be\r
distributed under any other license. The requirement for fonts to\r
remain under this license does not apply to any document created\r
using the Font Software.\r
\r
TERMINATION\r
This license becomes null and void if any of the above conditions are\r
not met.\r
\r
DISCLAIMER\r
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,\r
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r
OTHER DEALINGS IN THE FONT SOFTWARE.\r
\r
*/\r
@font-face { font-family: "StackedMetadataInter"; src: url("/media/inline/0ac5492f2c6d.woff") format("woff"); font-weight: 100 900; font-style: normal; font-display: swap; }
.sm-scene{--sm-bg:#090909;--sm-fg:#e7e7e7;--sm-muted:#626262;--sm-tag:#393939;--sm-ring:#f6df00;position:relative;display:grid;place-items:center;width:100%;min-height:var(--motion-height,600px);background:var(--sm-bg);color:var(--sm-fg);font-family:StackedMetadataInter,Inter,Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;container-type:inline-size;overflow:hidden}\r
.sm-scene[data-theme=light]{--sm-bg:#f4f4f4;--sm-fg:#242424;--sm-muted:#737373;--sm-tag:#dedede;--sm-ring:#a38d00}\r
.sm-list{width:min(700px,calc(100% - 60px));transform:translate(-10px,15px);padding:0;margin:0}.sm-heading{height:34px;display:flex;align-items:center;gap:14px;color:var(--sm-muted);font-size:28px;font-weight:400;line-height:34px;letter-spacing:-.55px;margin:0 0 16px 6px}.sm-heading svg{width:20px;height:20px;stroke-width:2.8;flex:none}\r
.sm-rows{display:grid;gap:0}.sm-row{--sm-gap:6px;--sm-overlap:55px;--sm-full:350px;--sm-stack:calc(var(--sm-full) - 2 * var(--sm-overlap));position:relative;display:block;width:100%;height:80px;border:0;padding:0;margin:0;background:transparent;text-align:left;font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;outline:none;-webkit-tap-highlight-color:transparent}\r
.sm-row:focus-visible{outline:2px solid var(--sm-muted);outline-offset:3px;border-radius:8px}.sm-title{position:absolute;left:48px;right:calc(var(--sm-stack) + 18px);top:0;display:flex;align-items:center;height:100%;white-space:nowrap;overflow:hidden;mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent 100%);font-size:28px;line-height:36px;font-weight:400;letter-spacing:-.55px;transition:none}\r
.sm-tags{position:absolute;inset:0 0 0 auto;width:var(--sm-full);pointer-events:none}.sm-tag{position:absolute;top:18px;display:flex;align-items:center;gap:7px;height:44px;width:max-content;max-width:215px;box-sizing:border-box;padding:0 16px;border-radius:999px;background:var(--sm-tag);box-shadow:0 0 0 4px var(--sm-bg);font-size:22px;line-height:28px;font-weight:400;letter-spacing:-.3px;white-space:nowrap;transform:translateX(calc(var(--sm-shift,0px) * (1 - var(--sm-phase,0))));transition:none;overflow:hidden}.sm-tag span{min-width:0;overflow:hidden;text-overflow:ellipsis}.sm-tag svg{width:23px;height:23px;flex:none}.sm-priority{z-index:1}.sm-date{z-index:2}.sm-person{z-index:3}.sm-team{width:20px;height:20px;flex:none;border-radius:50%;background:#f20c50}.sm-row[data-priority=medium] .sm-priority svg{opacity:.65}\r
.sm-progress{position:absolute;left:0;top:26px;width:28px;height:28px;border-radius:50%;background:conic-gradient(from 10deg,var(--sm-ring) 0 72deg,transparent 72deg 84deg,var(--sm-ring) 84deg 166deg,transparent 166deg 178deg,var(--sm-ring) 178deg 244deg,transparent 244deg 256deg,color-mix(in srgb,var(--sm-ring) 32%,var(--sm-bg)) 256deg 340deg,transparent 340deg);mask-image:radial-gradient(circle,transparent 56%,#000 59%)}.sm-progress i{display:none}.sm-row:before{content:'';position:absolute;left:9.5px;top:35.5px;width:9px;height:9px;background:var(--sm-ring);border-radius:50%}.sm-row:nth-child(2) .sm-progress{transform:rotate(33deg);background:conic-gradient(from 10deg,var(--sm-ring) 0 72deg,transparent 72deg 84deg,var(--sm-ring) 84deg 166deg,transparent 166deg 178deg,var(--sm-ring) 178deg 256deg,transparent 256deg 268deg,var(--sm-ring) 268deg 340deg,transparent 340deg)}\r
.sm-scene[data-reduced=true] .sm-title,.sm-scene[data-reduced=true] .sm-tag{transition:none}\r
@container(max-width:600px){.sm-list{width:calc(100% - 32px);transform:translateY(8px)}.sm-heading{font-size:20px;letter-spacing:-.5px;gap:10px;margin-left:1px;margin-bottom:12px}.sm-heading svg{width:17px;height:17px}.sm-row{--sm-gap:4px;--sm-overlap:32px;height:64px}.sm-title{left:32px;font-size:17px;line-height:24px;letter-spacing:-.5px;right:calc(var(--sm-stack) + 12px);mask-image:linear-gradient(90deg,#000 calc(100% - 16px),transparent)}.sm-tag{top:17px;height:30px;font-size:14px;line-height:20px;padding:0 9px;gap:4px;max-width:120px;box-shadow:0 0 0 3px var(--sm-bg)}.sm-tag svg{width:15px;height:15px}.sm-team{width:13px;height:13px}.sm-progress{width:18px;height:18px;top:23px}.sm-row:before{width:6px;height:6px;left:6px;top:29px}}\r
\r
.sm-priority svg{stroke-width:4.5}.sm-scene:not([data-ready=true]) .sm-tag,.sm-scene:not([data-ready=true]) .sm-title{transition:none}\r
`, '<section class="sm-scene notranslate" translate="no" aria-label="Task metadata list"><div class="sm-list"><h2 class="sm-heading"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg><span class="sm-heading-text">In Progress</span></h2><div class="sm-rows"></div></div></section>', { "priority": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-no-axes-column-increasing" aria-hidden="true"><path d="M5 21v-6"></path><path d="M12 21V9"></path><path d="M19 21V3"></path></svg>', "calendar": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar-plus" aria-hidden="true"><path d="M16 19h6"></path><path d="M16 2v4"></path><path d="M19 16v6"></path><path d="M21 12.598V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5"></path><path d="M3 10h18"></path><path d="M8 2v4"></path></svg>', "person": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-user-round-arrow-left" aria-hidden="true"><path d="m19 16-3 3"></path><path d="M2 21a8 8 0 0 1 12.664-6.5"></path><path d="M22 19h-6l3 3"></path><circle cx="10" cy="8" r="5"></circle></svg>' });
}
export {
  mountStackedMetadata
};
