// src/lib/motion-core/image-compare.mjs
import { createSurface } from "../../_shared/motion-runtime";
var WIDTH = 270;
var HEIGHT = 360;
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
function createImageCompare(host, initial, css, defaultImage) {
  const scope = createSurface(host, {
    css,
    width: WIDTH,
    height: HEIGHT,
    markup: `<div class="cmp-scene"><div class="cmp" role="slider" tabindex="0" aria-label="Image compare" aria-valuemin="0" aria-valuemax="100">
      <img class="cmp-img cmp-after" alt="" draggable="false" />
      <div class="cmp-before"><img class="cmp-img" alt="" draggable="false" /></div>
      <span class="cmp-tag">Before</span><span class="cmp-tag cmp-right">After</span>
      <svg class="cmp-line" width="270" height="360" viewBox="0 0 270 360" aria-hidden="true"><path /></svg>
      <span class="cmp-grip"><span class="cmp-knob"><svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M5 1 1 5l4 4M11 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg></span></span>
    </div></div>`
  }, initial);
  const { root, on, reduced, requestAnimationFrame, cancelAnimationFrame } = scope;
  const slider = root.querySelector(".cmp");
  const after = root.querySelector(".cmp-after");
  const before = root.querySelector(".cmp-before");
  const beforeImage = before.querySelector("img");
  const [leftTag, rightTag] = root.querySelectorAll(".cmp-tag");
  const path = root.querySelector(".cmp-line path");
  const grip = root.querySelector(".cmp-grip");
  const doc = host.ownerDocument;
  const browser = doc.defaultView;
  let options = { labels: true, corner: 20, ...initial };
  let position = 0.5;
  let destination = null;
  let ends = 0.5;
  let velocity = 0;
  let previousTime = 0;
  let frame = 0;
  let drag;
  let destroyed = false;
  function paint() {
    const x = position * WIDTH;
    const bend = clamp((position - ends) * WIDTH * 0.5, -9, 9);
    const top = (x - bend).toFixed(2);
    const segment = `Q ${(x + bend).toFixed(2)} ${HEIGHT / 2} ${top} ${HEIGHT}`;
    path.setAttribute("d", `M ${top} 0 ${segment}`);
    before.style.clipPath = `path("M 0 0 L ${top} 0 ${segment} L 0 ${HEIGHT} Z")`;
    grip.style.left = `${x}px`;
    leftTag.style.opacity = clamp((position - 0.14) * 4, 0, 1);
    rightTag.style.opacity = clamp((0.86 - position) * 4, 0, 1);
    const percentage = String(Math.round(position * 100));
    if (slider.getAttribute("aria-valuenow") !== percentage) slider.setAttribute("aria-valuenow", percentage);
  }
  function settle() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    position = destination ?? position;
    destination = null;
    ends = position;
    velocity = 0;
    paint();
  }
  function step(time) {
    frame = 0;
    const dt = Math.min(0.033, Math.max(0, (time - previousTime) / 1e3));
    previousTime = time;
    if (destination !== null) {
      position += (destination - position) * (1 - Math.pow(4e-4, dt));
      if (Math.abs(destination - position) < 5e-4) {
        position = destination;
        destination = null;
      }
    }
    velocity += ((position - ends) * 620 - velocity * 44) * dt;
    ends += velocity * dt;
    if (destination === null && Math.abs(position - ends) < 6e-4 && Math.abs(velocity) < 2e-3) {
      settle();
      return;
    }
    paint();
    frame = requestAnimationFrame(step);
  }
  function wake() {
    if (reduced() || doc.hidden) {
      settle();
      return;
    }
    if (frame) return;
    previousTime = browser.performance.now();
    frame = requestAnimationFrame(step);
  }
  function glide(to) {
    destination = to;
    wake();
  }
  function at(clientX) {
    const box = slider.getBoundingClientRect();
    return clamp((clientX - box.left) / box.width, 0, 1);
  }
  function endDrag() {
    if (!drag) return;
    const { pointerId } = drag;
    drag = void 0;
    slider.removeAttribute("data-held");
    if (slider.hasPointerCapture(pointerId)) slider.releasePointerCapture(pointerId);
  }
  on(slider, "pointerdown", (event) => {
    if (event.button !== 0 || drag) return;
    const value = at(event.clientX);
    drag = { pointerId: event.pointerId, speed: 0, time: browser.performance.now(), last: value };
    slider.setPointerCapture(event.pointerId);
    slider.setAttribute("data-held", "");
    glide(value);
  });
  on(slider, "pointermove", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const value = at(event.clientX);
    const now = browser.performance.now();
    drag.speed = (value - drag.last) / Math.max(1, now - drag.time);
    drag.last = value;
    drag.time = now;
    destination = null;
    position = value;
    paint();
    wake();
  });
  on(slider, "pointerup", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const { speed, time } = drag;
    endDrag();
    if (browser.performance.now() - time <= 80 && Math.abs(speed) > 25e-4) glide(speed > 0 ? 1 : 0);
  });
  for (const eventName of ["pointercancel", "lostpointercapture"]) {
    on(slider, eventName, (event) => {
      if (drag?.pointerId === event.pointerId) endDrag();
    });
  }
  on(slider, "keydown", (event) => {
    const value = destination ?? position;
    let next;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        next = value - 0.1;
        break;
      case "ArrowRight":
      case "ArrowUp":
        next = value + 0.1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    glide(clamp(next, 0, 1));
  });
  on(browser.matchMedia("(prefers-reduced-motion: reduce)"), "change", () => {
    if (reduced()) settle();
  });
  on(doc, "visibilitychange", () => {
    if (doc.hidden) {
      endDrag();
      settle();
    }
  });
  function applyOptions() {
    slider.style.borderRadius = `${clamp(Number.isFinite(options.corner) ? options.corner : 20, 0, 28)}px`;
    leftTag.hidden = rightTag.hidden = !options.labels;
    const color = options.afterSrc ?? defaultImage;
    const raw = options.beforeSrc ?? color;
    if (after.getAttribute("src") !== color) after.src = color;
    if (beforeImage.getAttribute("src") !== raw) beforeImage.src = raw;
    beforeImage.toggleAttribute("data-monochrome", options.beforeSrc == null);
  }
  applyOptions();
  paint();
  return {
    ...scope.controller,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      scope.controller.update(next);
      applyOptions();
      if (reduced()) settle();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      endDrag();
      scope.controller.destroy();
    }
  };
}

// src/lib/motion-core/image-compare-entry.js
/*!
MIT License

Copyright (c) 2026 Lorenzo Cabra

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
function mountImageCompare(target, options = {}) {
  return createImageCompare(target, options, "/* Image compare \u2014 adapted from Bencho by Lorenzo Cabra (MIT). */\r\n.cmp-scene {\r\n  display: grid;\r\n  min-height: var(--motion-height, 360px);\r\n  place-items: center;\r\n  background: #f4f4f4;\r\n}\r\n\r\n.cmp {\r\n  --ink: var(--foreground, #17181a);\r\n  --fill-on: var(--card-foreground, var(--ink));\r\n  --fill-slab: var(--card, #fff);\r\n  --font-ui: var(--font-site-sans, system-ui, sans-serif);\r\n  --signal: var(--ring, #2231dd);\r\n  position: relative;\r\n  width: 270px;\r\n  height: 360px;\r\n  overflow: hidden;\r\n  touch-action: none;\r\n  cursor: ew-resize;\r\n  outline: none;\r\n  user-select: none;\r\n  -webkit-user-select: none;\r\n  background: var(--fill-on);\r\n}\r\n\r\n.cmp:focus-visible { box-shadow: 0 0 0 2px var(--signal); }\r\n\r\n.cmp-img {\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n  display: block;\r\n  pointer-events: none;\r\n  -webkit-user-drag: none;\r\n}\r\n\r\n/* No drift: the two states stay exactly in register. */\r\n.cmp-before { position: absolute; inset: 0; pointer-events: none; }\r\n.cmp-before [data-monochrome] { filter: grayscale(1) brightness(.77); }\r\n\r\n.cmp-tag {\r\n  position: absolute;\r\n  top: 12px;\r\n  left: 12px;\r\n  padding: 4px 12px;\r\n  border-radius: 999px;\r\n  background: rgba(23, 24, 26, 0.36);\r\n  backdrop-filter: blur(10px);\r\n  color: #fff;\r\n  font: 500 12px/1.45 var(--font-ui);\r\n  pointer-events: none;\r\n}\r\n\r\n.cmp-tag.cmp-right { left: auto; right: 12px; }\r\n\r\n/* The line is drawn so it can bend: a 2px white curve with a soft glow. */\r\n.cmp-line {\r\n  position: absolute;\r\n  inset: 0;\r\n  overflow: visible;\r\n  pointer-events: none;\r\n  filter: drop-shadow(0 0 6px rgba(255, 255, 255, .5));\r\n}\r\n\r\n.cmp-line path { fill: none; stroke: #fff; stroke-width: 2; }\r\n.cmp-grip { position: absolute; top: 0; bottom: 0; width: 0; pointer-events: none; }\r\n\r\n.cmp-knob {\r\n  position: absolute;\r\n  left: 50%;\r\n  top: 50%;\r\n  width: 36px;\r\n  height: 36px;\r\n  translate: -50% -50%;\r\n  display: grid;\r\n  place-items: center;\r\n  border-radius: 50%;\r\n  background: var(--fill-slab);\r\n  color: var(--fill-on);\r\n  box-shadow: 0 2px 12px rgba(23, 24, 26, .25);\r\n  transition: scale 220ms cubic-bezier(.24, 1.34, .38, 1);\r\n}\r\n\r\n.cmp:hover .cmp-knob { scale: 1.08; }\r\n.cmp[data-held] .cmp-knob { scale: .9; }\r\n", "/media/inline/d5c7a9314e2d.webp");
}
export {
  mountImageCompare
};
