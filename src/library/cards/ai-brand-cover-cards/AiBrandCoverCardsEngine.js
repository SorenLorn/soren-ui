// src/lib/motion-core/brand-poster-cards.mjs
import { gsap } from "gsap";
import { createSurface } from "../../_shared/motion-runtime";
function createBrandPosterCards(target, initial, CSS, markup, defaults) {
  const scope = createSurface(target, { css: CSS, markup, width: 1200, height: defaults.layout?.height ?? 675 }, initial);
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

// src/lib/motion-core/ai-brand-cover-cards-entry.js
function mountAiBrandCoverCards(target, options = {}) {
  return createBrandPosterCards(target, options, "html,body{margin:0;width:100%;min-height:100%;background:#fff}*{box-sizing:border-box}.bp-scene{position:relative;display:grid;place-items:center;width:100%;height:var(--motion-height,675px);background:#fff;overflow:hidden;font-family:Arial,'Microsoft YaHei','PingFang SC',sans-serif}.bp-row{display:grid;grid-template-columns:repeat(3,226.666667px);gap:60px;width:800px;transform-origin:center}.bp-card{position:relative;width:226.666667px;aspect-ratio:.5915;margin:0;background:#142522;isolation:isolate;overflow:hidden;outline:none;cursor:default;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.bp-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;transform-origin:center;user-select:none;pointer-events:none}.bp-shade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 68%,#0000002e);pointer-events:none}.bp-symbol{position:absolute;left:6px;top:6px;width:16px;height:16px;object-fit:contain;pointer-events:none;user-select:none}.bp-logo{position:absolute;left:50%;top:50%;width:154px;height:auto;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 7px #0000001f);pointer-events:none;user-select:none}.bp-copy{position:absolute;left:11px;right:11px;bottom:11px;margin:0;color:#fff;font-size:10px;line-height:12.8px;font-weight:400;letter-spacing:0;text-align:left;overflow-wrap:anywhere;pointer-events:none}.bp-card:focus-visible::after{content:'';position:absolute;inset:1px;z-index:2;border:1px solid #fff;outline:1px solid #142522;outline-offset:-3px;pointer-events:none}.bp-photo[data-state=error]{visibility:hidden}.bp-card img{display:block}\r\n\n.bp-scene{height:var(--motion-height,800px)}.bp-row{grid-template-columns:repeat(3,300px);gap:30px;width:960px}.bp-card{width:300px;aspect-ratio:3/5;container-type:inline-size}.bp-shade{background:linear-gradient(180deg,#00000014 0%,#0000000f 25%,#00000052 52%,#00000014 68%,#0000009e 82%,#000000bd 100%)}.bp-symbol{top:14px;left:14px;width:18px;height:18px;filter:brightness(0) invert(1)}.bp-logo{top:51%;width:83%;filter:brightness(0) invert(1) drop-shadow(0 2px 6px #0005)}.bp-copy{left:6%;right:6%;bottom:4.2%;font-size:12px;line-height:1.55;text-wrap:pretty;text-shadow:0 1px 5px #0005}", '<main class="bp-scene" aria-label="AI brand cover cards"><div class="bp-row" role="group" aria-label="Claude, Codex and Cursor"><figure class="bp-card" role="button" tabindex="0" aria-pressed="false" data-index="0"><img class="bp-photo" alt="" draggable="false"><div class="bp-shade"></div><img class="bp-symbol" alt="" aria-hidden="true"><figcaption><img class="bp-logo" alt="Claude"><p class="bp-copy"></p></figcaption></figure><figure class="bp-card" role="button" tabindex="0" aria-pressed="false" data-index="1"><img class="bp-photo" alt="" draggable="false"><div class="bp-shade"></div><img class="bp-symbol" alt="" aria-hidden="true"><figcaption><img class="bp-logo" alt="Codex"><p class="bp-copy"></p></figcaption></figure><figure class="bp-card" role="button" tabindex="0" aria-pressed="false" data-index="2"><img class="bp-photo" alt="" draggable="false"><div class="bp-shade"></div><img class="bp-symbol" alt="" aria-hidden="true"><figcaption><img class="bp-logo" alt="Cursor"><p class="bp-copy"></p></figcaption></figure></div></main>', { "images": [{ "src": "/media/inline/1eb3ddcb933c.webp", "alt": "Claude AI cover" }, { "src": "/media/inline/4dfeb5a3edef.webp", "alt": "Codex AI cover" }, { "src": "/media/inline/4082dfc62a0a.webp", "alt": "Cursor AI cover" }], "brands": [{ "id": "claude", "name": "Claude", "image": "claude-04.webp", "symbol": "/media/inline/a4f5fa488e4a.svg", "logo": "/media/inline/9fbcf98ef4ed.svg", "description": "\u7528\u65E5\u5E38\u7684\u8BDD\u628A\u60F3\u6CD5\u8BF4\u6E05\u695A\uFF0C\u5B83\u5E2E\u4F60\u62C6\u95EE\u9898\u3001\u7406\u601D\u8DEF\u3001\u6539\u6587\u5B57\uFF0C\u9002\u5408\u52A8\u624B\u524D\u5148\u628A\u65B9\u5411\u804A\u660E\u767D\u3002" }, { "id": "codex", "name": "Codex", "image": "codex-01.webp", "symbol": "/media/inline/6c056a07004c.svg", "logo": "/media/inline/355c13316759.svg", "description": "\u4ECE\u4FEE\u4E00\u4E2A\u62A5\u9519\u5230\u8865\u4E00\u6BB5\u529F\u80FD\uFF0C\u8BF4\u6E05\u76EE\u6807\u548C\u8303\u56F4\uFF0C\u5B83\u5728\u4EE3\u7801\u5E93\u91CC\u52A8\u624B\u6267\u884C\uFF0C\u518D\u4EA4\u56DE\u6539\u52A8\u4F9B\u4F60\u68C0\u67E5\u3002" }, { "id": "cursor", "name": "Cursor", "image": "cursor-04.webp", "symbol": "/media/inline/42aa03cc6277.svg", "logo": "/media/inline/85b7e7f8059b.svg", "description": "\u5728\u719F\u6089\u7684\u7F16\u8F91\u5668\u91CC\u5199\u4EE3\u7801\uFF0C\u9009\u4E2D\u4E00\u6BB5\u5C31\u80FD\u63D0\u95EE\u3001\u8865\u5168\u6216\u4FEE\u6539\uFF0C\u601D\u8DEF\u4E0D\u5FC5\u5728\u7A97\u53E3\u4E4B\u95F4\u6765\u56DE\u5207\u6362\u3002" }], "layout": { "height": 800, "cardHeight": 500 } });
}
export {
  mountAiBrandCoverCards
};
/*! MIT License

Copyright (c) 2023 LobeHub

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

Selected AI artwork supplied by Lei Shifu. Claude and Cursor brand marks remain the property of their owners. */
