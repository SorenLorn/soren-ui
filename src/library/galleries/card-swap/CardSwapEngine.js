// src/lib/motion-core/card-swap.mjs
import { createSurface } from "../../_shared/motion-runtime";
var slot = (index) => `translate3d(${index * 34}px, ${-index * 26}px, ${-index * 70}px) skewY(6deg)`;
var rubberBand = (delta) => 160 * Math.tanh(delta / 160);
function createCardSwap(target, initial, css, defaults) {
  const scope = createSurface(target, {
    css,
    markup: '<div class="csw-scene"><div class="csw-stack" role="group" aria-label="Photo stack"><div class="csw-stage"></div></div></div>',
    width: 360,
    height: 350
  }, initial);
  const { root, on, setTimeout, clearTimeout, reduced } = scope;
  const stack = root.querySelector(".csw-stack");
  const stage = root.querySelector(".csw-stage");
  const doc = target.ownerDocument;
  const browser = doc.defaultView;
  const preference = browser.matchMedia("(prefers-reduced-motion: reduce)");
  let options = { auto: false, every: 4, ...initial };
  let order = [];
  let timer;
  let drag;
  let hovered = false;
  let visible = false;
  let destroyed = false;
  function paint() {
    order.forEach((card, index) => {
      card.style.setProperty("--slot", slot(index));
      card.style.zIndex = String(order.length - index);
      card.toggleAttribute("data-front", index === 0);
      card.tabIndex = index === 0 ? 0 : -1;
      card.setAttribute("aria-hidden", String(index !== 0));
    });
  }
  function cancelDrag() {
    if (!drag) return;
    const { card, pointerId } = drag;
    drag = void 0;
    card.removeAttribute("data-dragging");
    card.style.removeProperty("transform");
    if (card.hasPointerCapture(pointerId)) card.releasePointerCapture(pointerId);
  }
  function rebuild() {
    cancelDrag();
    const items = options.cards?.length === 4 ? options.cards : defaults;
    order = items.map(({ title, src }) => {
      const button = doc.createElement("button");
      button.type = "button";
      button.className = "csw-card";
      button.setAttribute("aria-label", `${title} \xB7 Move to back`);
      const image = doc.createElement("img");
      image.className = "csw-photo";
      image.alt = "";
      image.draggable = false;
      image.src = src;
      const label = doc.createElement("span");
      label.className = "csw-tag";
      label.textContent = title;
      button.append(image, label);
      return button;
    });
    stage.replaceChildren(...order);
    paint();
  }
  function schedule() {
    clearTimeout(timer);
    timer = void 0;
    if (destroyed || !options.auto || reduced() || !visible || doc.hidden || hovered || drag || stack.contains(root.activeElement)) return;
    const seconds = Number.isFinite(options.every) ? Math.max(1.5, options.every) : 4;
    timer = setTimeout(swap, seconds * 1e3);
  }
  function swap() {
    const front = order.shift();
    const restoreFocus = root.activeElement === front;
    order.push(front);
    paint();
    if (restoreFocus) order[0].focus({ preventScroll: true });
    schedule();
  }
  on(stage, "pointerdown", (event) => {
    const card = order[0];
    if (event.target !== card || event.button !== 0 || drag) return;
    const scale = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
    drag = { card, pointerId: event.pointerId, x: event.clientX, y: event.clientY, start: browser.performance.now(), scale };
    card.setPointerCapture(event.pointerId);
    card.setAttribute("data-dragging", "");
    schedule();
  });
  on(stage, "pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const x = rubberBand((event.clientX - drag.x) / drag.scale);
    const y = rubberBand((event.clientY - drag.y) / drag.scale);
    drag.card.style.transform = `${slot(0)} translate(${x}px, ${y}px) rotate(${x * 0.05}deg)`;
  });
  on(stage, "pointerup", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y) / drag.scale;
    const speed = distance / Math.max(1, browser.performance.now() - drag.start);
    cancelDrag();
    if (distance < 6 || distance > 70 || speed > 0.6 && distance > 24) swap();
    else schedule();
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    on(stage, type, (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      cancelDrag();
      schedule();
    });
  }
  on(stage, "click", (event) => {
    if (event.detail === 0 && event.target === order[0]) swap();
  });
  on(stack, "pointerenter", (event) => {
    if (event.pointerType !== "touch") {
      hovered = true;
      schedule();
    }
  });
  on(stack, "pointerleave", () => {
    hovered = false;
    schedule();
  });
  on(stack, "focusin", schedule);
  on(stack, "focusout", () => setTimeout(schedule, 0));
  on(preference, "change", schedule);
  on(doc, "visibilitychange", () => {
    if (doc.hidden) cancelDrag();
    schedule();
  });
  const observer = new scope.IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(scope.element);
  rebuild();
  return {
    ...scope.controller,
    update(next) {
      if (destroyed) return;
      const previousCards = options.cards;
      options = { ...options, ...next };
      scope.controller.update(next);
      if (previousCards !== options.cards) rebuild();
      schedule();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelDrag();
      scope.controller.destroy();
    }
  };
}

// src/lib/motion-core/card-swap-entry.js
function mountCardSwap(target, options = {}) {
  return createCardSwap(target, options, ".csw-scene {\r\n  display: grid;\r\n  min-height: var(--motion-height, 350px);\r\n  place-items: center;\r\n  background: #f4f4f4;\r\n  font-family: Inter, system-ui, sans-serif;\r\n}\r\n\r\n.csw-stack {\r\n  position: relative;\r\n  width: 360px;\r\n  height: 350px;\r\n}\r\n\r\n.csw-stage {\r\n  position: absolute;\r\n  top: 73px;\r\n  left: 31px;\r\n  width: 196px;\r\n  height: 246px;\r\n  perspective: 850px;\r\n  perspective-origin: 149px 102px;\r\n}\r\n\r\n.csw-card {\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  overflow: hidden;\r\n  padding: 0;\r\n  border: 5px solid #fdfbf6;\r\n  border-radius: 15px;\r\n  background: #343a35;\r\n  color: white;\r\n  box-shadow: 0 2px 4px #211b161c, 0 9px 18px #211b1630;\r\n  text-align: left;\r\n  font: inherit;\r\n  transform: var(--slot);\r\n  transition: transform 540ms cubic-bezier(.22, .77, .23, 1);\r\n  pointer-events: none;\r\n  user-select: none;\r\n}\r\n\r\n.csw-card[data-front] {\r\n  pointer-events: auto;\r\n  touch-action: none;\r\n  cursor: grab;\r\n}\r\n\r\n.csw-card[data-dragging] {\r\n  transition: none;\r\n  cursor: grabbing;\r\n}\r\n\r\n.csw-card:focus-visible {\r\n  outline: 2px solid #225cfa;\r\n  outline-offset: 4px;\r\n}\r\n\r\n.csw-photo {\r\n  display: block;\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n  pointer-events: none;\r\n}\r\n\r\n.csw-tag {\r\n  position: absolute;\r\n  inset: auto 0 0;\r\n  padding: 28px 12px 11px;\r\n  background: linear-gradient(transparent, #101711cc);\r\n  font-size: 14px;\r\n  font-weight: 650;\r\n  line-height: 1.25;\r\n  pointer-events: none;\r\n}\r\n", [{ "title": "Mountain", "src": "/media/inline/9bfcc1b252ac.webp" }, { "title": "Bloom", "src": "/media/inline/d48548bef625.webp" }, { "title": "Peak", "src": "/media/inline/11c8e505da61.webp" }, { "title": "Wings", "src": "/media/inline/d80cbaf49d54.webp" }]);
}
export {
  mountCardSwap
};
