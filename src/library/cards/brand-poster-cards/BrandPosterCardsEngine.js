// src/lib/motion-core/brand-poster-cards.mjs
import { gsap } from "gsap";
import { createSurface } from "../../_shared/motion-runtime";
function createBrandPosterCards(target, initial, CSS2, markup, defaults) {
  const scope = createSurface(target, { css: CSS2, markup, width: 1200, height: defaults.layout?.height ?? 675 }, initial);
  const { root, on } = scope, scene = root.querySelector(".bp-scene"), row = root.querySelector(".bp-row");
  const cards = [...root.querySelectorAll(".bp-card")], photos = cards.map((card) => card.querySelector(".bp-photo"));
  const animations = /* @__PURE__ */ new Map();
  let options = { ...initial }, selected = -1, hovered = -1, focused = -1, dead = false, loadVersion = 0;
  const reduced = () => scope.reduced();
  function paint() {
    scene.dataset.selected = String(selected);
    cards.forEach((card, index) => {
      const active = index === selected || index === hovered || index === focused, photo = photos[index];
      card.dataset.active = String(active);
      card.setAttribute("aria-pressed", String(index === selected));
      animations.get(photo)?.kill();
      animations.delete(photo);
      const scale = active && !reduced() ? 1.035 : 1;
      if (reduced()) gsap.set(photo, { scale: 1 });
      else {
        const animation = gsap.to(photo, { scale, duration: active ? 0.65 : 0.55, ease: "power2.out", onComplete() {
          if (animations.get(photo) === animation) animations.delete(photo);
        } });
        animations.set(photo, animation);
      }
    });
  }
  function fit() {
    const scale = Math.min(1, Math.max(0.1, (scene.clientHeight - 48) / (defaults.layout?.cardHeight ?? 383.2065)));
    row.style.transform = `scale(${scale})`;
  }
  function render() {
    const images = options.images ?? defaults.images;
    cards.forEach((card, index) => {
      const input = images[index] ?? defaults.images[index], image = typeof input === "string" ? { src: input } : input, photo = photos[index];
      const alt = image.alt ?? defaults.images[index].alt;
      card.setAttribute("aria-label", alt);
      photo.alt = alt;
      photo.style.objectPosition = image.position ?? "center";
      if (photo.getAttribute("src") !== image.src) {
        photo.dataset.state = "loading";
        photo.src = image.src;
      }
      const brand = defaults.brands?.[index];
      card.querySelector(".bp-logo").src = options.logoSrc ?? brand?.logo ?? defaults.logo;
      card.querySelector(".bp-logo").alt = brand?.name ?? "LeiBox";
      card.querySelector(".bp-symbol").src = options.symbolSrc ?? brand?.symbol ?? defaults.symbol;
      card.querySelector(".bp-copy").textContent = options.description ?? brand?.description ?? defaults.description;
    });
    const version = ++loadVersion;
    scene.dataset.ready = "false";
    Promise.all([...scene.querySelectorAll("img")].map((image) => image.decode().catch(() => {
    }))).then(() => {
      if (dead || version !== loadVersion) return;
      const ready = () => {
        if (dead || version !== loadVersion) return;
        scene.dataset.ready = "true";
        scope.body.dataset.motionReady = "true";
      };
      if (reduced()) ready();
      else scope.requestAnimationFrame(ready);
    });
  }
  cards.forEach((card, index) => {
    on(card, "pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovered = index;
      paint();
    });
    on(card, "pointerleave", () => {
      if (hovered === index) hovered = -1;
      paint();
    });
    on(card, "focus", () => {
      focused = index;
      paint();
    });
    on(card, "blur", () => {
      if (focused === index) focused = -1;
      paint();
    });
    on(card, "click", () => {
      selected = selected === index ? -1 : index;
      paint();
    });
    on(card, "keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        card.click();
        return;
      }
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % 3;
      else if (event.key === "ArrowLeft") next = (index + 2) % 3;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = 2;
      else if (event.key === "Escape") {
        event.preventDefault();
        selected = -1;
        focused = -1;
        hovered = -1;
        card.blur();
        paint();
        return;
      } else return;
      event.preventDefault();
      cards[next].focus({ preventScroll: true });
    });
    on(photos[index], "load", () => {
      photos[index].dataset.state = "ready";
    });
    on(photos[index], "error", () => {
      photos[index].dataset.state = "error";
    });
  });
  const media = scope.matchMedia("(prefers-reduced-motion: reduce)");
  on(media, "change", paint);
  const resize = new scope.ResizeObserver(fit);
  resize.observe(scene);
  const update = scope.controller.update;
  scope.controller.update = (next) => {
    if (dead) return;
    const content = ["images", "description", "logoSrc", "symbolSrc"].some((key) => key in next);
    options = { ...options, ...next };
    update(next);
    if (content) render();
    fit();
    paint();
  };
  scope.addCleanup(() => {
    dead = true;
    animations.forEach((animation) => animation.kill());
    animations.clear();
    gsap.killTweensOf(photos);
  });
  render();
  fit();
  paint();
  scope.ready();
  return scope.controller;
}

// src/lib/motion-core/brand-poster-cards-entry.js
var CSS = "html,body{margin:0;width:100%;min-height:100%;background:#fff}*{box-sizing:border-box}.bp-scene{position:relative;display:grid;place-items:center;width:100%;height:var(--motion-height,675px);background:#fff;overflow:hidden;font-family:Arial,'Microsoft YaHei','PingFang SC',sans-serif}.bp-row{display:grid;grid-template-columns:repeat(3,226.666667px);gap:60px;width:800px;transform-origin:center}.bp-card{position:relative;width:226.666667px;aspect-ratio:.5915;margin:0;background:#142522;isolation:isolate;overflow:hidden;outline:none;cursor:default;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.bp-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;transform-origin:center;user-select:none;pointer-events:none}.bp-shade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 68%,#0000002e);pointer-events:none}.bp-symbol{position:absolute;left:6px;top:6px;width:16px;height:16px;object-fit:contain;pointer-events:none;user-select:none}.bp-logo{position:absolute;left:50%;top:50%;width:154px;height:auto;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 7px #0000001f);pointer-events:none;user-select:none}.bp-copy{position:absolute;left:11px;right:11px;bottom:11px;margin:0;color:#fff;font-size:10px;line-height:12.8px;font-weight:400;letter-spacing:0;text-align:left;overflow-wrap:anywhere;pointer-events:none}.bp-card:focus-visible::after{content:'';position:absolute;inset:1px;z-index:2;border:1px solid #fff;outline:1px solid #142522;outline-offset:-3px;pointer-events:none}.bp-photo[data-state=error]{visibility:hidden}.bp-card img{display:block}\r\n";
var MARKUP = '<main class="bp-scene notranslate" translate="no" aria-label="LeiBox brand poster cards"><div class="bp-row" role="group" aria-label="Three brand portraits"><figure class="bp-card" tabindex="0" role="button" aria-pressed="false" data-index="0"><img class="bp-photo" draggable="false" width="816" height="1456" alt=""><div class="bp-shade" aria-hidden="true"></div><img class="bp-symbol" alt="" aria-hidden="true" draggable="false"><figcaption><img class="bp-logo" alt="LeiBox" draggable="false"><p class="bp-copy"></p></figcaption></figure><figure class="bp-card" tabindex="0" role="button" aria-pressed="false" data-index="1"><img class="bp-photo" draggable="false" width="816" height="1456" alt=""><div class="bp-shade" aria-hidden="true"></div><img class="bp-symbol" alt="" aria-hidden="true" draggable="false"><figcaption><img class="bp-logo" alt="LeiBox" draggable="false"><p class="bp-copy"></p></figcaption></figure><figure class="bp-card" tabindex="0" role="button" aria-pressed="false" data-index="2"><img class="bp-photo" draggable="false" width="816" height="1456" alt=""><div class="bp-shade" aria-hidden="true"></div><img class="bp-symbol" alt="" aria-hidden="true" draggable="false"><figcaption><img class="bp-logo" alt="LeiBox" draggable="false"><p class="bp-copy"></p></figcaption></figure></div></main>';
var DEFAULTS = { "images": [{ "src": "/media/inline/abd6c5e56063.webp", "alt": "Portrait wearing clear glasses" }, { "src": "/media/inline/803f100e2fc8.webp", "alt": "Portrait wrapped in a blue scarf" }, { "src": "/media/inline/ba353973e790.webp", "alt": "Portrait with orange light trails" }], "logo": "/media/inline/a98e122b2449.svg", "symbol": "/media/inline/5286290d8647.svg", "description": "A personal box of UI ideas, interaction details, and components worth keeping. Curated by Lei Shifu." };
function mountBrandPosterCards(target, options = {}) {
  return createBrandPosterCards(target, options, CSS, MARKUP, DEFAULTS);
}
export {
  mountBrandPosterCards
};
