// src/lib/motion-core/belief-card-deck.mjs
import { createSurface } from "../../_shared/motion-runtime";
var EN = [
  "What would the world lose if your company disappeared?",
  "Which rule in your industry is ready to be rewritten?",
  "What do your customers wish you understood?",
  "What questions are your competitors most scared to ask?",
  "What belief would you keep even if it cost you business?",
  "Who will feel the biggest difference when you get this right?",
  "What promise can only your team keep?",
  "What are you willing to change your mind about?",
  "What would you build if you started again today?"
];
var ZH = [
  "\u5982\u679C\u4F60\u7684\u516C\u53F8\u6D88\u5931\uFF0C\u4E16\u754C\u4F1A\u5931\u53BB\u4EC0\u4E48\uFF1F",
  "\u4F60\u6240\u5728\u884C\u4E1A\u7684\u54EA\u6761\u89C4\u5219\uFF0C\u5E94\u8BE5\u88AB\u91CD\u5199\uFF1F",
  "\u5BA2\u6237\u6700\u5E0C\u671B\u4F60\u7406\u89E3\u7684\uFF0C\u662F\u4EC0\u4E48\uFF1F",
  "\u4F60\u7684\u7ADE\u4E89\u5BF9\u624B\u6700\u5BB3\u6015\u63D0\u51FA\u4EC0\u4E48\u95EE\u9898\uFF1F",
  "\u54EA\u4E00\u79CD\u4FE1\u5FF5\uFF0C\u503C\u5F97\u4F60\u653E\u5F03\u773C\u524D\u7684\u751F\u610F\uFF1F",
  "\u5982\u679C\u8FD9\u4EF6\u4E8B\u505A\u5BF9\u4E86\uFF0C\u8C01\u7684\u751F\u6D3B\u4F1A\u6539\u53D8\u6700\u591A\uFF1F",
  "\u6709\u4EC0\u4E48\u627F\u8BFA\uFF0C\u53EA\u6709\u4F60\u7684\u56E2\u961F\u80FD\u591F\u5151\u73B0\uFF1F",
  "\u5BF9\u4E8E\u4EC0\u4E48\u4E8B\u60C5\uFF0C\u4F60\u613F\u610F\u6539\u53D8\u81EA\u5DF1\u7684\u60F3\u6CD5\uFF1F",
  "\u5982\u679C\u4ECA\u5929\u91CD\u65B0\u5F00\u59CB\uFF0C\u4F60\u4F1A\u521B\u9020\u4EC0\u4E48\uFF1F"
];
var PALETTES = [
  ["#fbefbe", "#589bd1", "#292c2a", "#ffdb46"],
  ["#c9e1cd", "#58ae78", "#ff704a", "#292c2a"],
  ["#cdddED", "#589bd1", "#ffdb46", "#292c2a"],
  ["#fbd0c3", "#ff7045", "#ffdb46", "#30312d"],
  ["#cdddED", "#589bd1", "#ff7045", "#292c2a"],
  ["#fbefbe", "#292c2a", "#56aa77", "#ffdb46"],
  ["#c9e1cd", "#589bd1", "#292c2a", "#58ae78"],
  ["#cdddED", "#589bd1", "#58ae78", "#cdddED"],
  ["#fbd0c3", "#ff7045", "#fbd0c3", "#ff7045"]
];
var mod = (n, count) => (n % count + count) % count;
var clamp = (n, min, max) => Math.max(min, Math.min(max, n));
var spring = (state, target, k, c, dt) => {
  state.v += ((target - state.x) * k - c * state.v) * dt;
  state.x += state.v * dt;
  if (Math.abs(state.x - target) < 5e-5 && Math.abs(state.v) < 1e-4) {
    state.x = target;
    state.v = 0;
  }
};
function paintInk(context, variant, time) {
  const palette = PALETTES[variant], w = 52, h = 74;
  context.fillStyle = palette[0];
  context.fillRect(0, 0, w, h);
  const phase = time * 0.42 + variant * 0.83;
  for (let row = 0; row < h / 2; row++) {
    const y = (h / 2 - row - 0.5) / (h / 2);
    for (let col = 0; col < w / 2; col++) {
      const x = (w / 2 - col - 0.5) / (w / 2);
      const edge = Math.sin(col * 127.1 + row * 311.7 + variant * 37) * 43758.5453;
      const grain = (edge - Math.floor(edge) - 0.5) * 0.13;
      const wave = Math.sin(x * 12 + Math.sin(phase) * 0.8) * Math.cos(y * 13 + Math.cos(phase * 0.7)) * 0.055;
      const r = Math.sqrt((x / 0.93) ** 2 + (y / 0.72) ** 2);
      let color = 0;
      if (variant === 0) {
        const f = Math.cos(x * 8.5 + Math.cos(y * 7 + Math.sin(phase)) * 0.9) * Math.cos(y * 10.2 + Math.cos(x * 9 + phase * 0.2) * 0.65) + Math.cos(x * 17) * Math.cos(y * 19) * 0.18 + wave + grain;
        if (x < 0.95 && y < 0.94) color = f > 0.32 ? 3 : f > -0.3 ? 1 : 2;
      } else if (variant === 1) {
        const f = Math.cos(x * 8 + Math.cos(y * 10) * 0.95 + Math.sin(phase) * 0.5) + Math.cos(y * 11 + Math.cos(x * 9) * 0.85 + Math.cos(phase) * 0.4) + Math.cos(x * 17) * Math.cos(y * 22) * 0.3 + grain * 3;
        if (x < 0.94 + wave && y < 0.8 + wave) color = f > 1.05 ? 0 : f > -0.3 ? 1 : f > -1 ? 2 : 3;
      } else if (variant === 2) {
        const a = Math.atan2(y * 1.7, x), rim = 0.76 + Math.sin(a * 6 + Math.sin(phase) * 0.4) * 0.16 + wave + grain;
        if (r < rim) color = r < 0.29 + wave ? 0 : x > 0.65 || y > 0.5 ? 2 : 1;
        if (r < rim && x < 0.3 && y > 0.43) color = 3;
      } else if (variant === 3) {
        const outer = ((x - 0.49) / 0.41) ** 2 + ((y - 0.25) / 0.56) ** 2;
        if (outer < 1 + wave * 4 + grain * 2) color = 3;
        const core = 0.36 - y * 0.26 + Math.cos(y * 13 + phase) * 0.055 + wave;
        if (x < core + 0.12 + grain && y < 0.9 + grain) color = 2;
        if (x < core + grain && y < 0.8 + grain) color = 1;
        if (x < 0.08 && (Math.abs(y - 0.49) < 0.08 || y < 0.08)) color = 0;
      } else if (variant === 4) {
        if (r < 0.76 + wave + grain) color = 1;
        if (x < 0.12 + wave && y < 0.3 + grain) color = 2;
        if (x < 0.06 && Math.abs(y - 0.15) < 0.035) color = 3;
      } else if (variant === 5) {
        const rr = Math.sqrt((x / 0.96) ** 2 + (y / 0.58) ** 2);
        if (rr < 0.88 + wave + grain) color = 1;
        if ((x - 0.24) ** 2 + (y - 0.16) ** 2 < 0.025 + wave * 0.2) color = 2;
        if (x < 0.11 + wave && y < 0.2 + grain) color = 3;
      } else if (variant === 6) {
        const rr = Math.sqrt((x / 0.86) ** 2 + (y / 0.82) ** 2);
        if (rr < 0.9 + wave + grain) color = 1;
        if (rr < 0.59 + wave + grain) color = 3;
        if (x < 0.35 + wave && y < 0.55 && Math.cos(y * 13 + Math.sin(phase) * 0.8) * Math.cos(x * 12) > -0.1) color = 2;
      } else if (variant === 7) {
        if (r < 0.89 + wave + grain && r > 0.47 + wave + grain) color = 1;
        if (x < 0.65 && x > 0.45 && y < 0.12 + wave) color = 2;
      } else {
        const f = Math.cos(x * 10 + Math.sin(phase) * 0.4) + Math.cos(y * 12 + Math.cos(phase) * 0.6);
        if (r < 0.83 + grain && f > 0.6 + wave) color = 1;
      }
      if (!color) continue;
      context.fillStyle = palette[color];
      context.fillRect(col, row, 1, 1);
      context.fillRect(w - col - 1, row, 1, 1);
      context.fillRect(col, h - row - 1, 1, 1);
      context.fillRect(w - col - 1, h - row - 1, 1, 1);
    }
  }
}
function paintFrontInk(context, back, variant, time) {
  if (variant !== 3) {
    context.drawImage(back, 0, 0, 52, 26, 0, 0, 52, 26);
    return;
  }
  const palette = PALETTES[variant];
  context.fillStyle = palette[0];
  context.fillRect(0, 0, 52, 26);
  for (let row = 0; row < 26; row++) {
    const y = row / 25;
    for (let col = 0; col < 26; col++) {
      const x = (25.5 - col) / 26;
      const grain = Math.sin(row * 53.31 + col * 71.17) * 43291.1 % 1 * 0.025;
      const edge = 0.6 + 0.35 * Math.sin(Math.PI * (y + 0.1)) + Math.cos(y * 17 + time * 0.4) * 0.025 + grain;
      const core = Math.max(0, y - 0.15) ** 1.7 * 0.65 + Math.sin(y * 13 + time * 0.5) * 0.018;
      let color = x < edge ? 3 : 0;
      if (x < core + 0.055 && y > 0.1) color = 2;
      if (x < core - 0.035 && y > 0.25) color = 1;
      if (y > 0.88 && Math.abs(x - 0.13) < 0.045) color = 0;
      context.fillStyle = palette[color];
      context.fillRect(col, row, 1, 1);
      context.fillRect(51 - col, row, 1, 1);
    }
  }
}
function createBeliefCardDeck(target, initial, css, icons) {
  const scope = createSurface(target, {
    width: 1200,
    height: 675,
    responsive: true,
    css,
    markup: `<section class="bd-scene" tabindex="0" role="region" aria-label="Brand belief cards"><div class="bd-grid"></div><header class="bd-header"><span aria-hidden="true">${icons.mark}</span><span>leibox.design</span></header><div class="bd-rail"></div><button type="button" class="bd-dismiss" hidden>${icons.close}</button><nav class="bd-nav"><button type="button" class="bd-control" data-step="-1">${icons.left}</button><button type="button" class="bd-control" data-step="1">${icons.right}</button></nav><p class="bd-sr" role="status" aria-live="polite"></p></section>`
  }, initial);
  const { root, on } = scope;
  const doc = target.ownerDocument, browser = doc.defaultView;
  const scene = root.querySelector(".bd-scene"), rail = root.querySelector(".bd-rail");
  const grid = root.querySelector(".bd-grid"), nav = root.querySelector(".bd-nav");
  const dismiss = root.querySelector(".bd-dismiss"), status = root.querySelector("[role=status]");
  const preference = browser.matchMedia("(prefers-reduced-motion: reduce)");
  let options = { index: 2, active: null, locale: "en", paused: false, ...initial };
  let index = clamp(Math.round(options.index), 0, 8), active = options.active == null ? null : clamp(Math.round(options.active), 0, 8);
  let orbit = { x: index, v: 0 }, destination = index;
  let width = 1200, height = 675, frame = 0, previousTime = 0, inkTime = options.time ?? 0, lastInk = -1;
  let visible = true, destroyed = false, drag = null, skipClick = false;
  const cards = Array.from({ length: 9 }, (_, i) => {
    const card = doc.createElement("button");
    card.type = "button";
    card.className = "bd-card";
    card.dataset.index = String(i);
    card.innerHTML = `<span class="bd-face bd-back" aria-hidden="true"><canvas class="bd-ink" width="52" height="74"></canvas></span><span class="bd-face bd-front" aria-hidden="true"><span class="bd-copy"><span class="bd-category"></span><span class="bd-question"></span></span><span class="bd-art"><canvas class="bd-ink" width="52" height="26"></canvas></span></span>`;
    rail.append(card);
    const canvases = [...card.querySelectorAll("canvas")];
    return { card, canvases, contexts: canvases.map((c) => c.getContext("2d")), lift: { x: active === i ? 1 : 0, v: 0 } };
  });
  const reduced = () => scope.reduced();
  const questions = () => options.questions ?? (options.locale === "zh" ? ZH : EN);
  function copy() {
    const zh = options.locale === "zh";
    scene.setAttribute("aria-label", zh ? "\u54C1\u724C\u4FE1\u5FF5\u5361\u724C" : "Brand belief cards");
    dismiss.setAttribute("aria-label", zh ? "\u6536\u8D77\u5361\u724C" : "Close card");
    nav.setAttribute("aria-label", zh ? "\u5207\u6362\u5361\u724C" : "Browse cards");
    nav.querySelector('[data-step="-1"]').setAttribute("aria-label", zh ? "\u4E0A\u4E00\u5F20\u5361\u724C" : "Previous card");
    nav.querySelector('[data-step="1"]').setAttribute("aria-label", zh ? "\u4E0B\u4E00\u5F20\u5361\u724C" : "Next card");
    cards.forEach(({ card }, i) => {
      const question = questions()[i] ?? (zh ? ZH[i] : EN[i]);
      card.querySelector(".bd-question").textContent = question;
      card.querySelector(".bd-category").textContent = zh ? "\u5173\u4E8E\u54C1\u724C\u7684\u63D0\u95EE" : "Foundational Questions";
      card.setAttribute("aria-label", question);
    });
    status.textContent = active === null ? "" : questions()[active] ?? EN[active];
  }
  function snap() {
    orbit = { x: destination, v: 0 };
    cards.forEach(({ lift }, i) => {
      lift.x = active === i ? 1 : 0;
      lift.v = 0;
    });
  }
  function render(forceInk = false) {
    const scale = Math.max(width / 1920, 0.46), smallW = 292 * scale, smallH = 408 * scale;
    const largeW = Math.min(width - 48, 538 * Math.max(width / 1920, 0.56), (height - 92) * 538 / 754), largeH = largeW * 754 / 538;
    const radius = 1650 * scale, openness = clamp(Math.max(...cards.map((c) => c.lift.x)), 0, 1);
    const drawInk = forceInk || Math.abs(inkTime - lastInk) >= 0.08 || lastInk < 0;
    cards.forEach(({ card, contexts, lift }, i) => {
      const delta = mod(i - orbit.x + 4.5, 9) - 4.5, angle = delta * Math.PI / 12;
      const p = clamp(lift.x, 0, 1), x = Math.sin(angle) * radius * (1 - p), y = (1 - Math.cos(angle)) * radius * (1 - p);
      const w = smallW + (largeW - smallW) * p, h = smallH + (largeH - smallH) * p;
      const inView = Math.abs(delta) < 4.3 || p > 1e-3;
      card.hidden = !inView;
      card.style.width = `${w}px`;
      card.style.height = `${h}px`;
      card.style.borderRadius = `${(12 + 8 * p) * Math.max(scale, 0.65)}px`;
      card.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotateZ(${angle * 180 / Math.PI * (1 - p)}deg) rotateY(${180 * p}deg)`;
      card.style.zIndex = String(Math.round(p > 1e-3 ? 100 + p * 100 : 20 - Math.abs(delta)));
      const blur = Math.max(0, openness - p) * 18 * scale;
      card.style.filter = blur > 0.01 ? `blur(${blur}px)` : "none";
      card.style.setProperty("--bd-type", `${largeW * (options.locale === "zh" ? 0.087 : 0.093)}px`);
      card.style.setProperty("--bd-small", `${Math.max(9, largeW * 0.034)}px`);
      card.querySelector(".bd-back").style.padding = `${14 * scale}px`;
      card.querySelector(".bd-back .bd-ink").style.borderRadius = `${5 * scale}px`;
      card.setAttribute("aria-expanded", String(active === i));
      card.tabIndex = active === null ? i === index ? 0 : -1 : active === i ? 0 : -1;
      card.inert = active !== null && active !== i;
      if (drawInk && inView) {
        paintInk(contexts[0], i, inkTime);
        paintFrontInk(contexts[1], contexts[0].canvas, i, inkTime);
      }
    });
    if (drawInk) lastInk = inkTime;
    grid.style.opacity = String(1 - openness);
    nav.hidden = active !== null || openness > 0.1;
    dismiss.hidden = active === null;
    if (active !== null) {
      dismiss.style.left = `${width / 2 + largeW / 2 - 48}px`;
      dismiss.style.top = `${height / 2 - largeH / 2 + 10}px`;
    }
    scene.dataset.active = active === null ? "" : String(active);
    scene.dataset.index = String(index);
    scene.dataset.time = inkTime.toFixed(3);
    scene.dataset.ready = "true";
  }
  function stop() {
    if (frame) browser.cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }
  function tick(now) {
    frame = 0;
    const elapsed = previousTime ? Math.min((now - previousTime) / 1e3, 0.05) : 0;
    previousTime = now;
    inkTime += elapsed;
    let remaining = elapsed;
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120);
      spring(orbit, destination, 150, 24, dt);
      cards.forEach(({ lift }, i) => spring(lift, active === i ? 1 : 0, 240, 29, dt));
      remaining -= dt;
    }
    render();
    start();
  }
  function start() {
    if (!frame && !destroyed && visible && !doc.hidden && !options.paused && !reduced()) frame = browser.requestAnimationFrame(tick);
  }
  function refresh() {
    stop();
    if (reduced()) snap();
    render(true);
    start();
  }
  function choose(next, emit = true, restore = false) {
    if (next === active) return;
    const previous = active;
    active = next;
    copy();
    if (reduced() || options.paused) snap();
    render();
    start();
    if (restore && previous !== null) cards[previous].card.focus({ preventScroll: true });
    if (emit) options.onActiveChange?.(active);
  }
  function move(next, emit = true) {
    destination = next;
    index = mod(Math.round(next), 9);
    if (active !== null) choose(null, emit);
    if (reduced() || options.paused) snap();
    render();
    start();
    if (emit) options.onIndexChange?.(index);
  }
  on(rail, "click", (event) => {
    if (skipClick) {
      skipClick = false;
      return;
    }
    const button = event.target.closest(".bd-card");
    if (button) choose(active === Number(button.dataset.index) ? null : Number(button.dataset.index));
    else if (active !== null) choose(null, true, true);
  });
  on(dismiss, "click", () => choose(null, true, true));
  on(nav, "click", (event) => {
    const button = event.target.closest("[data-step]");
    if (button) move(Math.round(destination) + Number(button.dataset.step));
  });
  on(scene, "keydown", (event) => {
    if (event.key === "Escape" && active !== null) {
      event.preventDefault();
      choose(null, true, true);
    } else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      move(event.key === "Home" ? 0 : event.key === "End" ? 8 : Math.round(destination) + (event.key === "ArrowLeft" ? -1 : 1));
      cards[index].card.focus({ preventScroll: true });
    } else if ((event.key === "Enter" || event.key === " ") && event.target === scene) {
      event.preventDefault();
      choose(index);
    }
  });
  on(scene, "wheel", (event) => {
    if (active !== null || !event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1;
    move(destination + (event.deltaX || event.deltaY) * unit / (292 * Math.max(width / 1920, 0.46) * 1.5));
  }, { passive: false });
  on(rail, "pointerdown", (event) => {
    if (active !== null || event.button !== 0 || drag) return;
    skipClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: destination, moved: false };
  });
  on(rail, "pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
      drag = null;
      return;
    }
    if (!drag.moved && Math.abs(dx) < 7) return;
    if (!drag.moved) {
      rail.setPointerCapture(event.pointerId);
      drag.moved = true;
      rail.dataset.dragging = "true";
    }
    destination = drag.from - dx / (292 * Math.max(width / 1920, 0.46) * 1.4);
    start();
  });
  function finishDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.moved;
    drag = null;
    rail.dataset.dragging = "false";
    if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    if (moved) {
      skipClick = true;
      move(Math.round(destination));
    }
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) on(rail, type, finishDrag);
  on(doc, "visibilitychange", refresh);
  on(preference, "change", refresh);
  const resize = new scope.ResizeObserver(() => {
    width = scene.clientWidth;
    height = scene.clientHeight;
    render(true);
  });
  resize.observe(scene);
  const visibility = new scope.IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  visibility.observe(scope.element);
  copy();
  if (reduced()) snap();
  refresh();
  return {
    ...scope.controller,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      scope.controller.update(next);
      if (Object.hasOwn(next, "index") && Number.isFinite(next.index)) move(orbit.x + (clamp(Math.round(next.index), 0, 8) - mod(Math.round(orbit.x), 9)), false);
      if (Object.hasOwn(next, "active")) choose(next.active == null ? null : clamp(Math.round(next.active), 0, 8), false);
      if (Object.hasOwn(next, "time") && Number.isFinite(next.time)) inkTime = Math.max(0, next.time);
      copy();
      refresh();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      resize.disconnect();
      visibility.disconnect();
      scope.controller.destroy();
    }
  };
}

// src/lib/motion-core/belief-card-deck-entry.js
function mountBeliefCardDeck(target, options = {}) {
  return createBeliefCardDeck(target, options, ".bd-scene{position:relative;width:100%;height:var(--motion-height,675px);min-height:360px;overflow:hidden;isolation:isolate;background:#cfcec6;color:#20211c;font-family:Arial,Helvetica,sans-serif;touch-action:pan-y;user-select:none;container-type:inline-size}\r\n.bd-grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(#777b6e12 1px,transparent 1px),linear-gradient(90deg,#777b6e12 1px,transparent 1px);background-size:3.125cqw 3.125cqw;mask-image:radial-gradient(ellipse at center,#000 20%,#0007 95%)}\r\n.bd-header{position:absolute;z-index:30;inset:6.1% 3.5% auto;display:flex;align-items:center;justify-content:space-between;pointer-events:none;font-size:clamp(13px,1.65cqw,24px);font-weight:600;letter-spacing:-.04em}\r\n.bd-header svg{width:clamp(22px,2.5cqw,38px);height:clamp(22px,2.5cqw,38px);stroke-width:1.8}\r\n.bd-rail{position:absolute;inset:0;perspective:1600px;cursor:grab}\r\n.bd-rail[data-dragging=true]{cursor:grabbing}\r\n.bd-card{position:absolute;left:50%;top:50%;padding:0;border:0;background:transparent;color:inherit;transform-style:preserve-3d;cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none;text-align:left}\r\n.bd-card:focus-visible{outline:3px solid #20211c;outline-offset:6px;border-radius:12px}\r\n.bd-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;border-radius:inherit}\r\n.bd-back{background:#faf9f6}\r\n.bd-ink{display:block;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}\r\n.bd-front{background:#faf9f6;transform:rotateY(180deg);display:flex;flex-direction:column;box-shadow:0 20px 42px -26px #24251b48}\r\n.bd-copy{position:relative;flex:0 0 64%;padding:7.3%;overflow:hidden}\r\n.bd-category{display:block;padding-right:22px;font-size:var(--bd-small);line-height:1.3;letter-spacing:-.025em}\r\n.bd-question{display:block;max-width:95%;margin-top:12.5%;font-family:Georgia,'Times New Roman',serif;font-size:var(--bd-type);font-weight:400;line-height:1.045;letter-spacing:-.05em;text-wrap:pretty;overflow-wrap:break-word}\r\n.bd-front .bd-art{flex:1;min-height:0;overflow:hidden}\r\n.bd-front .bd-ink{height:100%}\r\n.bd-dismiss{position:absolute;z-index:1200;display:grid;place-items:center;width:40px;height:40px;border:0;border-radius:50%;padding:0;background:transparent;color:#20211c;cursor:pointer}\r\n.bd-dismiss svg{width:14px;height:14px;stroke-width:1.5}\r\n.bd-dismiss:hover{background:#24251b0c}\r\n.bd-dismiss:focus-visible,.bd-control:focus-visible,.bd-scene:focus-visible{outline:2px solid #20211c;outline-offset:4px}\r\n.bd-nav{position:absolute;z-index:40;bottom:4.2%;left:50%;transform:translateX(-50%);display:flex;gap:8px}\r\n.bd-control{display:grid;place-items:center;width:40px;height:40px;padding:0;border:1px solid #20211c2b;border-radius:50%;background:#cfcec699;color:#303127;cursor:pointer;transition:background .15s}\r\n.bd-control:hover{background:#e4e3da}\r\n.bd-control svg{width:16px;height:16px;stroke-width:1.5}\r\n.bd-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\r\n@container(max-width:560px){.bd-header{inset:24px 22px auto}.bd-grid{background-size:28px 28px}.bd-nav{bottom:22px}.bd-question{letter-spacing:-.045em}}\r\n", { "mark": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path><path d="M20 2v4"></path><path d="M22 4h-4"></path><circle cx="4" cy="20" r="2"></circle></svg>', "close": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>', "left": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>', "right": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>' });
}
export {
  mountBeliefCardDeck
};
/*! Lucide icons: ISC License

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
