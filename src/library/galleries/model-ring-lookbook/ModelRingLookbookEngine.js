/* Independent DOM lookbook implementation. Design reference: Filatov Design OFFLINE. Embedded demonstration portraits were generated for LeiBox. */
// src/lib/motion-core/model-ring-lookbook.ts
import { createSurface } from "../../_shared/motion-runtime";

// src/lib/motion-core/model-ring-lookbook-data.ts
var apparel = ["S", "M", "L", "XL"];
var shoes = ["40", "41", "42", "43", "44", "45"];
var rows = [
  ["Do Not Disturb", 0.0406, [[74, 32], [30, 47], [50, 57]], [["Washed Boxy Tee", "Top", 44, apparel], ["Ringer Long Sleeve", "Top", 38, apparel], ["Studded Belt", "Accessory", 34, ["One size"]]]],
  ["Shuffle", 0.095, [[80, 35], [41, 67], [38, 85]], [["Nylon Harrington", "Outerwear", 138, apparel], ["Track Trousers", "Bottom", 88, apparel], ["Silver Runners", "Shoes", 132, shoes]]],
  ["Repeat One", 0.0506, [[80, 38], [27, 74], [72, 91]], [["Brushed Cardigan", "Top", 96, apparel], ["Faded Baggy Jeans", "Bottom", 112, apparel], ["Trail Runners", "Shoes", 128, shoes]]],
  ["Signal Lost", 0.0813, [[72, 32], [42, 62], [20, 86]], [["Cobalt Track Jacket", "Outerwear", 112, apparel], ["Cargo Trousers", "Bottom", 98, apparel], ["Chrome Runners", "Shoes", 124, shoes]]],
  ["Off Grid", 0.0506, [[62, 32], [45, 74], [43, 92]], [["Cable Knit Sweater", "Top", 124, apparel], ["Utility Cargo", "Bottom", 102, apparel], ["Canvas Skate Shoes", "Shoes", 72, shoes]]],
  ["Static", 0.0125, [[80, 38], [72, 66], [35, 83]], [["Metallic Bomber", "Outerwear", 164, apparel], ["Dirty Wash Jeans", "Bottom", 118, apparel], ["Mesh Runners", "Shoes", 126, shoes]]],
  ["Side A", 0.0919, [[63, 32], [29, 69], [73, 86]], [["Cropped Sweatshirt", "Top", 68, apparel], ["Wide Cord Trousers", "Bottom", 96, apparel], ["Leather Court Shoes", "Shoes", 110, shoes]]],
  ["Airplane Mode", 0.0462, [[20, 34], [37, 74], [56, 90]], [["Panel Camp Shirt", "Top", 78, apparel], ["Parachute Pants", "Bottom", 92, apparel], ["White Trainers", "Shoes", 112, shoes]]],
  ["Slow Hours", 0.0619, [[72, 36], [40, 66], [40, 90]], [["Knit Polo", "Top", 82, apparel], ["Pleated Chinos", "Bottom", 90, apparel], ["Suede Trainers", "Shoes", 138, shoes]]]
];
var tones = ["#728176", "#cd6633", "#983f33", "#2365a7", "#ded8c4", "#a7a8a8", "#ead581", "#93b3c9", "#665044"];
var portraits = ["/media/inline/e2803a0fe95f.webp", "/media/inline/454f2b411130.webp", "/media/inline/4b6fbfe4941a.webp", "/media/inline/7c12107a102b.webp", "/media/inline/be1da71e6521.webp", "/media/inline/cbc35279ecd6.webp", "/media/inline/ede7bc53f7ff.webp", "/media/inline/b860eb17918c.webp", "/media/inline/57af81e9e6a9.webp"];
function productIcon(kind, color) {
  const shape = kind === "Bottom" ? '<path d="M29 14h42l4 68H57L50 43l-7 39H25z"/>' : kind === "Shoes" ? '<path d="M20 48h25l12 13 22 6q7 3 5 13H15V67z"/>' : kind === "Accessory" ? '<path fill="none" stroke="currentColor" stroke-width="9" d="m20 38 60 24-9 14-50-23z"/><rect x="34" y="35" width="25" height="28" rx="3" fill="none" stroke="#222" stroke-width="4"/>' : '<path d="m30 20 12-5q8 10 16 0l12 5 20 16-12 19-10-7v36H32V48l-10 7-12-19z"/>';
  return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="${color}" color="${color}" stroke="#0002" stroke-width="1">${shape}</g></svg>`);
}
var demoLooks = rows.map(([name, , pins, pieces], index) => ({
  id: `look-${index + 1}`,
  name,
  foot: 0,
  image: portraits[index],
  pieces: pieces.map(([title, kind, price, sizes], p) => ({ id: `piece-${index + 1}-${p + 1}`, name: title, kind, price, sizes, image: productIcon(kind, tones[index]), hotspot: pins[p] }))
}));

// src/lib/motion-core/model-ring-lookbook.ts
var TAU = Math.PI * 2;
var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
var modulo = (n, size) => size ? (n % size + size) % size : 0;
var angle = (n) => modulo(n + Math.PI, TAU) - Math.PI;
var pad = (n) => String(n).padStart(2, "0");
function createModelRingLookbook(target, initial, css) {
  let options = { brand: "LEIBOX", tagline: "A little less screen time.", dropName: "Drop 01", receiptLine: "Studio collection", currency: "USD", bundleDiscount: 0.1, autoplayInterval: 5e3, background: "#ececec", ...initial };
  let looks = options.looks ?? demoLooks;
  const scope = createSurface(target, { markup: '<section class="ml-scene notranslate" translate="no"></section>', css, width: 1440, height: 900, responsive: true }, options);
  const root = scope.root.querySelector(".ml-scene");
  const doc = target.ownerDocument;
  const win = doc.defaultView;
  const make = (tag, className = "", text) => {
    const node = doc.createElement(tag);
    node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  };
  const button = (name, className, action, text = name) => {
    const node = make("button", className, text);
    node.type = "button";
    node.setAttribute("aria-label", name);
    node.dataset.action = action;
    return node;
  };
  const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: options.currency, minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(value);
  const key = (look, piece) => JSON.stringify([look.id, piece.id]);
  const choices = /* @__PURE__ */ new Map();
  let cart = [];
  let active = modulo(Math.round(options.active ?? 0), looks.length);
  let view = options.view ?? "ring";
  let position = active, destination = active, velocity = 0, frame = 0, lastTime = 0, visible = true, destroyed = false;
  let autoRequested = options.autoplay ?? true, autoTimer = 0, morphTimer = 0, toastTimer = 0;
  let modal = null, returnFocus = null, hot = -1;
  let width = 1440, height = 900, modelHeight = 560, mobile = false, baseWidth = 320;
  let models = [];
  let drag = null;
  let suppressClickUntil = 0, wheelAmount = 0, wheelUntil = 0;
  const animations = /* @__PURE__ */ new Set();
  const top = make("header", "ml-top");
  const signal = make("span", "ml-signal ml-cap");
  const clock = make("span", "ml-clock");
  const bars = make("span", "ml-bars");
  bars.setAttribute("aria-hidden", "true");
  for (let n = 0; n < 4; n++) bars.append(make("i"));
  signal.append(clock, bars, make("span", "ml-service", "NO SERVICE"));
  const brand = button("Return to first look", "ml-logo", "home");
  const battery = make("span", "ml-battery ml-cap", "\u25B0 12%");
  battery.setAttribute("aria-hidden", "true");
  const bagButton = button("Bag", "ml-pill ml-bag-button", "bag", "BAG (0)");
  top.append(signal, brand, battery, bagButton);
  const stage = make("div", "ml-stage");
  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-roledescription", "carousel");
  stage.setAttribute("aria-label", "Looks \u2014 arrow keys turn the ring, Enter opens a look");
  const bodies = make("div", "ml-bodies"), captions = make("div", "ml-captions");
  stage.append(bodies, captions);
  const controls = make("footer", "ml-controls"), now = make("div", "ml-now"), nowTop = make("div", "ml-now-top");
  const count = make("span", "ml-cap");
  const auto = button("Autoplay", "ml-auto", "autoplay");
  const title = make("span", "ml-title");
  nowTop.append(count, auto);
  now.append(nowTop, title);
  const mini = make("ul", "ml-mini");
  mini.setAttribute("aria-label", "Pieces in this look");
  const shop = button("Shop the look", "ml-shop", "open", "");
  shop.append(make("span", "ml-cap", "SHOP THE LOOK"), make("span", "ml-plus", "\uFF0B"));
  controls.append(now, mini, shop);
  const indexButton = button("Index", "ml-pill ml-index-button", "index", "INDEX");
  indexButton.setAttribute("aria-expanded", "false");
  const viewButtons = make("div", "ml-views");
  viewButtons.setAttribute("role", "group");
  viewButtons.setAttribute("aria-label", "View");
  viewButtons.append(button("Ring", "ml-view", "ring", "RING"), button("Grid", "ml-view", "grid", "GRID"));
  const cursor = make("span", "ml-cursor ml-cap", "DRAG");
  cursor.setAttribute("aria-hidden", "true");
  const live = make("span", "ml-sr");
  live.setAttribute("aria-live", "polite");
  const empty = make("p", "ml-empty", "No looks yet");
  empty.hidden = looks.length > 0;
  const overlay = make("div", "ml-overlay");
  overlay.inert = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-hidden", "true");
  const toast = make("span", "ml-toast ml-cap");
  toast.setAttribute("role", "status");
  root.append(top, stage, controls, indexButton, viewButtons, cursor, empty, overlay, live, toast);
  function figure(look, large = false) {
    const fig = make("div", "ml-figure");
    fig.style.setProperty("--foot", String(look.foot ?? 0));
    if (look.shadow) {
      const image2 = make("img", "ml-cast");
      image2.src = look.shadow;
      image2.alt = "";
      image2.draggable = false;
      fig.append(image2);
    }
    const image = make("img", "ml-person");
    image.src = large ? look.image : look.thumbnail ?? look.image;
    image.alt = "";
    image.draggable = false;
    image.decoding = "async";
    image.addEventListener("error", () => fig.classList.add("ml-image-error"), { once: true });
    fig.append(image);
    return fig;
  }
  function paintModels() {
    bodies.replaceChildren();
    captions.replaceChildren();
    models = looks.map((look, index) => {
      const body = make("div", "ml-model"), fig = figure(look, index === active), hit = button(`Look ${pad(index + 1)}: ${look.name}`, "ml-hit", "look", "");
      hit.dataset.index = String(index);
      hit.tabIndex = -1;
      fig.append(hit);
      body.append(fig);
      const caption = make("span", "ml-caption ml-cap", `${pad(index + 1)}  ${look.name}`);
      caption.style.setProperty("--i", String(index));
      bodies.append(body);
      captions.append(caption);
      return { body, figure: fig, hit, caption };
    });
    empty.hidden = !!looks.length;
    stage.hidden = controls.hidden = indexButton.hidden = viewButtons.hidden = !looks.length;
  }
  function applyAppearance() {
    brand.textContent = options.brand;
    root.setAttribute("aria-label", options.tagline);
    root.style.setProperty("--ml-bg", options.background);
    root.dataset.view = view;
    root.style.height = `${options.height ?? 900}px`;
    root.classList.toggle("is-grid", view === "grid");
    viewButtons.querySelectorAll("button").forEach((node) => node.setAttribute("aria-pressed", String(node.dataset.action === view)));
    auto.setAttribute("aria-pressed", String(autoRequested && !scope.reduced()));
    auto.textContent = autoRequested && !scope.reduced() ? "\u2161" : "\u25B6";
  }
  function choice(look, piece) {
    const id = key(look, piece);
    let state = choices.get(id);
    if (!state) {
      state = { size: piece.sizes[Math.min(1, piece.sizes.length - 1)] ?? "One size", touched: piece.sizes.length <= 1 };
      choices.set(id, state);
    }
    return state;
  }
  function isAdded(piece) {
    return cart.some((item) => item.lookId === looks[active]?.id && item.piece.id === piece.id);
  }
  function announce(message) {
    toast.textContent = message;
    toast.classList.add("is-on");
    scope.clearTimeout(toastTimer);
    toastTimer = scope.setTimeout(() => toast.classList.remove("is-on"), 2500);
  }
  function updateNow(notify = false) {
    const look = looks[active];
    count.textContent = `${pad(looks.length ? active + 1 : 0)} / ${pad(looks.length)}`;
    title.textContent = look?.name ?? "";
    const selectedImage = models[active]?.figure.querySelector(".ml-person");
    if (look && selectedImage && selectedImage.getAttribute("src") !== look.image) selectedImage.src = look.image;
    models.forEach((item, index) => {
      item.hit.tabIndex = view === "grid" || index === active ? 0 : -1;
      item.hit.setAttribute("aria-current", String(index === active));
      item.caption.classList.toggle("is-current", index === active);
    });
    mini.replaceChildren();
    look?.pieces.forEach((piece, index) => {
      const item = make("li"), control = button(`${piece.name}, ${money(piece.price)}`, "ml-mini-piece", "piece", "");
      control.dataset.piece = String(index);
      const icon = make("span", "ml-mini-image");
      if (piece.image) {
        const image = make("img");
        image.src = piece.image;
        image.alt = "";
        image.loading = "lazy";
        icon.append(image);
      }
      const label = make("span", "ml-mini-text");
      label.append(make("span", "ml-cap", piece.name), make("i", "", money(piece.price)));
      control.append(icon, label);
      item.append(control);
      mini.append(item);
    });
    if (notify && look) {
      live.textContent = `Look ${active + 1}: ${look.name}`;
      options.onSelect?.(look, active);
    }
  }
  function renderRing() {
    if (view === "grid") return;
    const radius = width * (mobile ? 0.84 : 0.44), perspective = width * (mobile ? 1.1 : 0.8);
    const frontY = height - (mobile ? 168 : 120) - 40, backY = 136 + (height - 136) * 0.06 - 40;
    models.forEach(({ body }, index) => {
      const theta = angle((index - position) * TAU / looks.length), distance = Math.abs(theta) / (TAU / looks.length);
      const depth = perspective / (perspective + radius * (1 - Math.cos(theta))), emphasis = clamp(1 - distance, 0, 1);
      const scale = depth * (1 + ((mobile ? 1.12 : 1.165) - 1) * emphasis);
      const x = width / 2 + Math.sin(theta) * radius * depth, y = backY + (frontY - backY) * depth + (mobile ? 0 : height * 0.03) * emphasis;
      const blur = distance <= 1 ? distance * 1.8 : Math.min(1.8 + (distance - 1) * 2, 6.5);
      body.style.transform = `translate3d(${x.toFixed(1)}px,${(y - height).toFixed(1)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;
      body.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : "";
      body.style.zIndex = String(Math.round(scale * 1e3));
      const outside = x + baseWidth * scale / 2 < 0 || x - baseWidth * scale / 2 > width;
      body.style.opacity = outside ? "0" : "1";
      body.inert = outside;
    });
  }
  function renderGrid() {
    const rows2 = Math.ceil(looks.length / 3), top2 = mobile ? 72 : 80, cellHeight = (height - (mobile ? 104 : 96) - top2) / Math.max(1, rows2), cellWidth = width / 3;
    const scale = Math.max(0.03, Math.min(cellHeight - 40, cellWidth * 7 / 4 * 0.92) / modelHeight);
    models.forEach(({ body, caption }, index) => {
      const x = cellWidth * (index % 3 + 0.5), bottom = top2 + cellHeight * (Math.floor(index / 3) + 1) - 32;
      body.style.transform = `translate3d(${x.toFixed(1)}px,${(bottom - height).toFixed(1)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;
      body.style.filter = "";
      body.style.opacity = "1";
      body.style.zIndex = String(10 + Math.floor(index / 3));
      body.inert = false;
      caption.style.transform = `translate3d(${x.toFixed(1)}px,${(bottom + 12).toFixed(1)}px,0) translateX(-50%)`;
    });
  }
  function measure() {
    width = root.clientWidth || 1440;
    height = root.clientHeight || 900;
    mobile = width < 810;
    modelHeight = Math.max(200, Math.round((height - (mobile ? 168 : 120) - 18 - 136) / 1.12));
    baseWidth = modelHeight * 4 / 7;
    root.style.setProperty("--model-h", `${modelHeight}px`);
    root.classList.toggle("is-mobile", mobile);
    root.classList.toggle("is-compact", width < 1200);
    if (view === "grid") renderGrid();
    else renderRing();
  }
  function cancelFrame() {
    if (frame) scope.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }
  function tick(time) {
    frame = 0;
    if (destroyed || !visible || doc.hidden) return;
    const dt = lastTime ? Math.min(0.034, (time - lastTime) / 1e3) : 1 / 60;
    lastTime = time;
    if (scope.reduced()) {
      position = destination;
      velocity = 0;
    } else for (let i = 0; i < 3; i++) {
      const step = dt / 3;
      velocity += (-95 * (position - destination) - 2 * Math.sqrt(95) * velocity) * step;
      position += velocity * step;
    }
    const moving = Math.abs(position - destination) > 5e-4 || Math.abs(velocity) > 5e-4;
    if (!moving) {
      position = destination;
      velocity = 0;
    }
    renderRing();
    root.classList.toggle("is-moving", moving || !!drag?.moving);
    root.dataset.position = position.toFixed(5);
    if (moving || drag?.moving) frame = scope.requestAnimationFrame(tick);
    else lastTime = 0;
  }
  function startMotion() {
    if (scope.reduced()) {
      cancelFrame();
      position = destination;
      velocity = 0;
      renderRing();
      root.dataset.position = String(position);
      return;
    }
    if (!frame && visible && !doc.hidden && view === "ring") frame = scope.requestAnimationFrame(tick);
  }
  function stopAuto() {
    scope.clearTimeout(autoTimer);
    autoTimer = 0;
  }
  function scheduleAuto() {
    stopAuto();
    if (!autoRequested || scope.reduced() || looks.length < 2 || modal || view === "grid" || !visible || doc.hidden || drag) return;
    autoTimer = scope.setTimeout(() => {
      select(destination + 1);
    }, Math.max(1e3, options.autoplayInterval));
  }
  function pauseAuto() {
    autoRequested = false;
    applyAppearance();
    stopAuto();
  }
  function select(next, shortest = false) {
    if (!looks.length) return;
    let value = looks.length === 1 ? 0 : Math.round(next);
    if (shortest) {
      let delta = modulo(value - active, looks.length);
      if (delta > looks.length / 2) delta -= looks.length;
      value = Math.round(destination) + delta;
    }
    destination = value;
    const index = modulo(value, looks.length);
    const changed = index !== active;
    if (changed && modal === "look") closeModal();
    active = index;
    root.dataset.active = String(active);
    if (changed) updateNow(true);
    startMotion();
    scheduleAuto();
  }
  function changeView(next) {
    if (view === next || modal) return;
    pauseAuto();
    cancelFrame();
    scope.clearTimeout(morphTimer);
    const snapshots = models.map(({ body }) => win.getComputedStyle(body).transform);
    root.classList.remove("is-morphing");
    models.forEach(({ body }, i) => body.style.transform = snapshots[i]);
    void root.offsetWidth;
    view = next;
    applyAppearance();
    models.forEach(({ body }, i) => {
      const quarter = Math.round(Math.abs(angle((i - position) * TAU / looks.length)) / Math.PI * 4);
      body.style.setProperty("--delay", `${quarter * (next === "grid" ? 0.32 : 0.24)}s`);
    });
    if (!scope.reduced()) root.classList.add("is-morphing");
    if (view === "grid") renderGrid();
    else renderRing();
    updateNow();
    options.onViewChange?.(view);
    morphTimer = scope.setTimeout(() => {
      root.classList.remove("is-morphing");
      if (view === "ring") startMotion();
    }, scope.reduced() ? 0 : 2600);
  }
  function closeModal() {
    if (!modal) return;
    const was = modal;
    modal = null;
    root.dataset.modal = "";
    overlay.className = "ml-overlay";
    overlay.inert = true;
    overlay.setAttribute("aria-hidden", "true");
    top.inert = stage.inert = controls.inert = indexButton.inert = viewButtons.inert = false;
    indexButton.setAttribute("aria-expanded", "false");
    if (was === "look") {
      const zoom = overlay.querySelector(".ml-zoom-model"), targetModel = models[active]?.figure;
      if (zoom && targetModel && !scope.reduced()) animateBetween(zoom, targetModel.getBoundingClientRect(), false);
    }
    returnFocus?.focus({ preventScroll: true });
    scheduleAuto();
  }
  function beginModal(kind, label) {
    if (!modal) returnFocus = scope.root.activeElement;
    modal = kind;
    pauseAuto();
    drag = null;
    root.dataset.modal = kind;
    cursor.classList.remove("is-on");
    overlay.replaceChildren();
    overlay.className = `ml-overlay is-open ml-${kind}-overlay`;
    overlay.inert = false;
    overlay.setAttribute("aria-hidden", "false");
    overlay.setAttribute("aria-label", label);
    top.inert = stage.inert = controls.inert = indexButton.inert = viewButtons.inert = true;
  }
  function trackAnimation(node, keyframes, settings) {
    const animation = node.animate(keyframes, settings);
    animations.add(animation);
    animation.finished.catch(() => {
    }).finally(() => animations.delete(animation));
    return animation;
  }
  function animateBetween(node, other, opening) {
    const box = node.getBoundingClientRect(), transform = `translate(${other.left - box.left}px,${other.bottom - box.bottom}px) scale(${other.height / Math.max(1, box.height)})`;
    trackAnimation(node, opening ? [{ transform }, { transform: "none" }] : [{ transform: "none" }, { transform }], { duration: 950, easing: "cubic-bezier(.16,1,.3,1)", fill: opening ? "none" : "forwards" });
  }
  function openLook(pieceIndex) {
    const look = looks[active];
    if (!look) return;
    const from = models[active].figure.getBoundingClientRect();
    beginModal("look", `Look ${pad(active + 1)}: ${look.name}`);
    hot = -1;
    const heading = make("div", "ml-look-heading");
    heading.append(make("h2", "", `${pad(active + 1)}. ${look.name}`), button("Close look", "ml-close", "close", "\xD7"));
    const zoomStage = make("div", "ml-zoom-stage"), zoom = make("div", "ml-zoom-model"), fig = figure(look, true), pins = make("div", "ml-pins");
    look.pieces.forEach((piece, index) => {
      if (!piece.hotspot) return;
      const pin = button(`${pad(index + 1)}: ${piece.name}, ${money(piece.price)}`, "ml-pin", "hotspot", pad(index + 1));
      pin.dataset.piece = String(index);
      pin.style.left = `${piece.hotspot[0]}%`;
      pin.style.top = `${piece.hotspot[1]}%`;
      pin.style.setProperty("--i", String(index));
      const tip = make("span", "ml-tip");
      tip.append(make("span", "", piece.name), make("i", "", money(piece.price)));
      pin.append(tip);
      pins.append(pin);
    });
    fig.append(pins);
    zoom.append(fig);
    zoomStage.append(zoom);
    const receipt = make("aside", "ml-receipt");
    receipt.setAttribute("aria-label", "In this look");
    overlay.append(heading, zoomStage, make("p", "ml-look-hint ml-cap", "TAP A DOT TO SHOP THE PIECE"), receipt);
    renderReceipt();
    heading.querySelector("button").focus({ preventScroll: true });
    if (!scope.reduced()) animateBetween(zoom, from, true);
    if (pieceIndex !== void 0) activatePiece(pieceIndex, true);
    options.onLookOpen?.(look);
  }
  function renderReceipt() {
    const receipt = overlay.querySelector(".ml-receipt");
    if (!receipt || !looks[active]) return;
    const focused = scope.root.activeElement, hadFocus = !!focused && receipt.contains(focused);
    const openPickers = new Set([...receipt.querySelectorAll(".ml-picker")].filter((node) => !node.hidden).map((node) => node.parentElement?.dataset.piece));
    const look = looks[active], oldScroll = receipt.querySelector(".ml-items")?.scrollTop ?? 0;
    receipt.replaceChildren();
    const head = make("div", "ml-receipt-head");
    head.append(make("span", "ml-receipt-logo", options.brand), make("span", "ml-cap", `${options.dropName} \xB7 ${options.receiptLine}`), make("span", "ml-cap", `LOOK ${pad(active + 1)} \u2014 ${look.name}`));
    const items = make("ul", "ml-items");
    look.pieces.forEach((piece, index) => {
      const state = choice(look, piece), added = isAdded(piece), row = make("li", "ml-receipt-item");
      row.dataset.piece = String(index);
      row.append(make("span", "ml-item-number ml-cap", pad(index + 1)), make("span", "ml-item-name ml-cap", piece.name), make("span", "ml-item-price ml-cap", money(piece.price)), make("span", "ml-item-kind ml-cap", piece.kind ?? "Piece"));
      const add = button(`${added ? "In bag" : "Add to bag"}: ${piece.name}`, "ml-item-add", "pick", added ? "IN BAG" : "ADD");
      add.disabled = added;
      add.dataset.piece = String(index);
      add.setAttribute("aria-expanded", "false");
      row.append(add);
      const picker = make("div", "ml-picker");
      picker.hidden = true;
      const sizes = make("div", "ml-sizes");
      sizes.setAttribute("role", "group");
      sizes.setAttribute("aria-label", `Size for ${piece.name}`);
      (piece.sizes.length ? piece.sizes : ["One size"]).forEach((size) => {
        const item = button(size, "ml-size", "size", size);
        item.dataset.piece = String(index);
        item.dataset.size = size;
        item.setAttribute("aria-pressed", String(state.size === size));
        sizes.append(item);
      });
      const confirm = button(`Confirm ${piece.name}`, "ml-confirm", "add", "ADD TO BAG");
      confirm.dataset.piece = String(index);
      picker.append(sizes, confirm);
      row.append(picker);
      items.append(row);
    });
    const subtotal = look.pieces.reduce((sum, piece) => sum + piece.price, 0), discount = clamp(options.bundleDiscount, 0, 1), bundle2 = make("div", "ml-bundle");
    const message = make("p", "ml-message ml-cap");
    message.setAttribute("role", "status");
    const totals = make("dl", "ml-totals");
    for (const [label, value] of [["SUBTOTAL", money(subtotal)], [`FULL LOOK \u2212${Math.round(discount * 100)}%`, "\u2212" + money(subtotal * discount)], ["TOTAL", money(subtotal * (1 - discount))]]) {
      const line = make("div", label === "TOTAL" ? "ml-total" : "ml-cap");
      line.append(make("dt", "", label), make("dd", "", value));
      totals.append(line);
    }
    const complete = look.pieces.length > 0 && look.pieces.every(isAdded), addAll = button("Add full look to bag", "ml-cta", "bundle", complete ? "FULL LOOK IN BAG \u2713" : "ADD FULL LOOK TO BAG \u27F6");
    addAll.disabled = complete || !look.pieces.length;
    bundle2.append(message, totals, addAll);
    const foot = make("div", "ml-receipt-foot");
    foot.append(make("span", "ml-barcode"), make("span", "ml-cap", "THANK YOU FOR LOGGING OFF"));
    receipt.append(head, items, bundle2, foot);
    items.scrollTop = oldScroll;
    if (hot >= 0) activatePiece(hot);
    receipt.querySelectorAll(".ml-receipt-item").forEach((row) => {
      const add = row.querySelector(".ml-item-add");
      if (openPickers.has(row.dataset.piece) && !add.disabled) {
        row.querySelector(".ml-picker").hidden = false;
        add.textContent = "CLOSE";
        add.setAttribute("aria-expanded", "true");
      }
    });
    if (hadFocus) {
      const match = [...receipt.querySelectorAll("button")].find((node) => !node.disabled && node.getClientRects().length && !node.closest("[hidden]") && node.dataset.action === focused?.dataset.action && node.dataset.piece === focused?.dataset.piece && node.dataset.size === focused?.dataset.size);
      (match ?? receipt.querySelector(".ml-item-add:not(:disabled)") ?? overlay.querySelector(".ml-close"))?.focus({ preventScroll: true });
    }
  }
  function togglePicker(index, force) {
    const row = overlay.querySelector(`.ml-receipt-item[data-piece="${index}"]`);
    if (!row) return;
    const picker = row.querySelector(".ml-picker"), open = force ?? picker.hidden;
    if (mobile) overlay.querySelectorAll(".ml-picker").forEach((node) => {
      if (node !== picker) {
        node.hidden = true;
        node.parentElement?.querySelector("button")?.setAttribute("aria-expanded", "false");
      }
    });
    picker.hidden = !open;
    const add = row.querySelector(".ml-item-add");
    add.textContent = open ? "CLOSE" : "ADD";
    add.setAttribute("aria-expanded", String(open));
    if (open) {
      activatePiece(index, true);
      row.querySelector(".ml-size[aria-pressed=true]")?.focus({ preventScroll: true });
    }
  }
  function activatePiece(index, scroll = false) {
    hot = index;
    overlay.querySelectorAll("[data-piece]").forEach((node) => node.classList.toggle("is-hot", Number(node.dataset.piece) === index));
    const pin = overlay.querySelector(`.ml-pin[data-piece="${index}"]`), tip = pin?.querySelector(".ml-tip");
    if (pin && tip) {
      pin.classList.toggle("is-left", pin.getBoundingClientRect().right + tip.offsetWidth > root.getBoundingClientRect().right - 24);
    }
    const row = overlay.querySelector(`.ml-receipt-item[data-piece="${index}"]`);
    if (scroll && row) {
      const list = row.parentElement;
      const y = row.offsetTop - list.offsetTop;
      if (y < list.scrollTop || y + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTo({ top: y, behavior: scope.reduced() ? "instant" : "smooth" });
    }
  }
  function addPieces(indices) {
    const look = looks[active];
    for (const index of indices) {
      const piece = look.pieces[index];
      if (!piece || isAdded(piece)) continue;
      cart.push({ lookId: look.id, lookName: look.name, piece, size: choice(look, piece).size });
    }
    bagButton.textContent = `BAG (${cart.length})`;
    options.onCartChange?.(cart.map((item) => ({ ...item })));
    renderReceipt();
    announce(`${indices.length === 1 ? "Piece" : "Pieces"} added to bag`);
  }
  function bundle() {
    const look = looks[active], remaining = look.pieces.map((_, i) => i).filter((i) => !isAdded(look.pieces[i]));
    const unchosen = remaining.filter((i) => !choice(look, look.pieces[i]).touched);
    if (unchosen.length) {
      unchosen.forEach((i, n) => {
        if (!mobile || n === 0) togglePicker(i, true);
      });
      const message = overlay.querySelector(".ml-message");
      message.textContent = "Pick a size for: " + unchosen.map((i) => look.pieces[i].name).join(", ");
      return;
    }
    addPieces(remaining);
  }
  function openIndex() {
    beginModal("index", "Look index");
    indexButton.setAttribute("aria-expanded", "true");
    const scrim = button("Close index", "ml-scrim", "close", ""), panel = make("div", "ml-index-panel"), head = make("div", "ml-panel-head");
    head.append(make("span", "ml-cap", options.dropName), button("Close index", "ml-pill", "close", "CLOSE \xD7"));
    const list = make("ol", "ml-index-list");
    looks.forEach((look, index) => {
      const li = make("li"), item = button(`Look ${pad(index + 1)}: ${look.name}`, "ml-index-item", "index-select", "");
      item.dataset.index = String(index);
      item.setAttribute("aria-current", String(index === active));
      item.style.setProperty("--i", String(index));
      item.append(make("span", "ml-cap", pad(index + 1)), make("span", "ml-index-name", look.name), make("span", "ml-index-meta ml-cap", `${look.pieces.length} pieces \xB7 ${money(look.pieces.reduce((sum, piece) => sum + piece.price, 0))}`));
      li.append(item);
      list.append(li);
    });
    panel.append(head, list);
    overlay.append(scrim, panel);
    list.querySelector("[aria-current=true]")?.focus({ preventScroll: true });
  }
  function openBag() {
    beginModal("bag", "Shopping bag");
    const scrim = button("Close bag", "ml-scrim", "close", ""), panel = make("div", "ml-bag-panel"), head = make("div", "ml-panel-head");
    head.append(make("h2", "ml-cap", `BAG (${cart.length})`), button("Close bag", "ml-pill", "close", "CLOSE \xD7"));
    const list = make("ul", "ml-bag-list");
    cart.forEach((item, index) => {
      const row = make("li");
      const text = make("div");
      text.append(make("span", "ml-cap", item.piece.name), make("span", "ml-muted", `${item.size} \xB7 ${money(item.piece.price)}`));
      const remove = button(`Remove ${item.piece.name}`, "ml-pill", "remove", "REMOVE");
      remove.dataset.cart = String(index);
      row.append(text, remove);
      list.append(row);
    });
    if (!cart.length) list.append(make("li", "ml-cap", "YOUR BAG IS EMPTY"));
    const total = looks.reduce((amount, look) => {
      const items = cart.filter((item) => item.lookId === look.id), full = look.pieces.length > 0 && look.pieces.every((piece) => items.some((item) => item.piece.id === piece.id));
      return amount + items.reduce((sum2, item) => sum2 + item.piece.price, 0) * (full ? 1 - clamp(options.bundleDiscount, 0, 1) : 1);
    }, 0);
    const sum = make("div", "ml-total");
    sum.append(make("span", "", "TOTAL"), make("span", "", money(total)));
    panel.append(head, list, sum);
    overlay.append(scrim, panel);
    head.querySelector("button").focus({ preventScroll: true });
  }
  scope.on(root, "click", (event) => {
    const control = event.target.closest("button[data-action]");
    if (!control || control.disabled) return;
    const action = control.dataset.action, index = Number(control.dataset.index), p = Number(control.dataset.piece);
    if (action === "close") {
      closeModal();
      return;
    }
    if (action === "look") {
      if (performance.now() < suppressClickUntil) return;
      pauseAuto();
      if (view === "grid") {
        select(index, true);
        position = destination;
        openLook();
      } else if (index === active) openLook();
      else select(index, true);
    } else if (action === "home") {
      pauseAuto();
      select(0, true);
    } else if (action === "autoplay") {
      autoRequested = !autoRequested;
      applyAppearance();
      scheduleAuto();
    } else if (action === "ring" || action === "grid") changeView(action);
    else if (action === "index") openIndex();
    else if (action === "index-select") {
      closeModal();
      select(index, true);
    } else if (action === "open") openLook();
    else if (action === "piece") openLook(p);
    else if (action === "hotspot") togglePicker(p, true);
    else if (action === "pick") togglePicker(p);
    else if (action === "size") {
      const piece = looks[active].pieces[p], state = choice(looks[active], piece);
      state.size = control.dataset.size;
      state.touched = true;
      control.parentElement.querySelectorAll("button").forEach((node) => node.setAttribute("aria-pressed", String(node === control)));
      overlay.querySelector(".ml-message").textContent = "";
    } else if (action === "add") {
      choice(looks[active], looks[active].pieces[p]).touched = true;
      addPieces([p]);
    } else if (action === "bundle") bundle();
    else if (action === "bag") openBag();
    else if (action === "remove") {
      cart.splice(Number(control.dataset.cart), 1);
      bagButton.textContent = `BAG (${cart.length})`;
      options.onCartChange?.(cart.map((item) => ({ ...item })));
      openBag();
    }
  });
  scope.on(root, "keydown", (event) => {
    const e = event;
    if (modal) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        const items = [...overlay.querySelectorAll('button:not(:disabled),[tabindex="0"]')].filter((node) => node.getClientRects().length && !node.closest("[hidden]"));
        const first2 = items[0], last = items.at(-1), current = scope.root.activeElement;
        if (e.shiftKey && (current === first2 || !overlay.contains(current))) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && (current === last || !overlay.contains(current))) {
          e.preventDefault();
          first2?.focus();
        }
      }
      return;
    }
    if (!stage.contains(e.target)) return;
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : view === "grid" && e.key === "ArrowDown" ? 3 : view === "grid" && e.key === "ArrowUp" ? -3 : 0;
    if (step) {
      e.preventDefault();
      pauseAuto();
      select(destination + step);
      if (view === "grid") models[active]?.hit.focus({ preventScroll: true });
    } else if (e.key === "Enter" && e.target === stage) {
      e.preventDefault();
      openLook();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      pauseAuto();
      select(e.key === "Home" ? 0 : looks.length - 1, true);
    }
  });
  scope.on(overlay, "pointerover", (event) => {
    const pin = event.target.closest(".ml-pin");
    if (pin) activatePiece(Number(pin.dataset.piece));
  });
  scope.on(overlay, "focusin", (event) => {
    const pin = event.target.closest(".ml-pin");
    if (pin) activatePiece(Number(pin.dataset.piece));
  });
  scope.on(stage, "pointerdown", (event) => {
    const e = event;
    if (modal || view === "grid" || looks.length < 2 || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: destination, moving: false, samples: [{ x: e.clientX, t: e.timeStamp }] };
  });
  scope.on(stage, "pointermove", (event) => {
    const e = event;
    if (e.pointerType === "mouse" && !modal) {
      const point = scope.point(e);
      cursor.style.transform = `translate(${point.x}px,${point.y}px)`;
      cursor.classList.add("is-on");
      const hit = e.target.closest(".ml-hit");
      const viewing = !!hit && (view === "grid" || Number(hit.dataset.index) === active);
      cursor.textContent = viewing ? "VIEW" : "DRAG";
      cursor.classList.toggle("is-view", viewing);
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moving) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag = null;
        return;
      }
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      drag.moving = true;
      stage.setPointerCapture(e.pointerId);
      pauseAuto();
      root.classList.add("is-dragging");
    }
    drag.samples.push({ x: e.clientX, t: e.timeStamp });
    if (drag.samples.length > 6) drag.samples.shift();
    destination = drag.start - dx / Math.max(mobile ? 90 : 120, width * 0.3);
    const index = modulo(Math.round(destination), looks.length);
    if (index !== active) {
      active = index;
      root.dataset.active = String(active);
      updateNow(true);
    }
    startMotion();
  });
  const release = (event) => {
    const e = event;
    if (!drag || drag.id !== e.pointerId) return;
    const state = drag;
    drag = null;
    root.classList.remove("is-dragging");
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    if (!state.moving) {
      scheduleAuto();
      return;
    }
    suppressClickUntil = performance.now() + 100;
    const first2 = state.samples[0], last = state.samples.at(-1), speed = last.t > first2.t ? (last.x - first2.x) / (last.t - first2.t) : 0, origin = Math.round(state.start), dx = e.clientX - state.x;
    let next = event.type === "pointercancel" ? Math.round(destination) : mobile ? Math.abs(dx) > 30 || Math.abs(speed) > 0.3 ? origin + (dx < 0 ? 1 : -1) : origin : Math.round(destination - speed * 160 / Math.max(120, width * 0.3));
    next = clamp(next, origin - 2, origin + 2);
    select(next);
  };
  scope.on(stage, "pointerup", release);
  scope.on(stage, "pointercancel", release);
  scope.on(stage, "lostpointercapture", (event) => {
    if (event.target === stage && drag?.moving && event.pointerId === drag.id) {
      drag = null;
      root.classList.remove("is-dragging");
      select(Math.round(destination));
    }
  });
  scope.on(stage, "pointerleave", () => cursor.classList.remove("is-on"));
  scope.on(stage, "wheel", (event) => {
    const e = event;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || modal || view === "grid" || looks.length < 2) return;
    e.preventDefault();
    if (e.timeStamp < wheelUntil) return;
    wheelAmount += e.deltaX;
    if (Math.abs(wheelAmount) > 45) {
      pauseAuto();
      select(Math.round(destination) + (wheelAmount > 0 ? 1 : -1));
      wheelAmount = 0;
      wheelUntil = e.timeStamp + 520;
    }
  }, { passive: false });
  const resizeObserver = new scope.ResizeObserver(() => measure());
  resizeObserver.observe(root);
  const intersection = new scope.IntersectionObserver((entries) => {
    visible = entries.at(-1)?.isIntersecting ?? true;
    if (visible) {
      startMotion();
      scheduleAuto();
    } else {
      cancelFrame();
      stopAuto();
    }
  });
  intersection.observe(root);
  scope.on(doc, "visibilitychange", () => {
    if (doc.hidden) {
      cancelFrame();
      stopAuto();
    } else {
      startMotion();
      scheduleAuto();
    }
  });
  scope.on(scope.matchMedia("(prefers-reduced-motion: reduce)"), "change", () => {
    scope.controller.update({});
    applyAppearance();
    startMotion();
    scheduleAuto();
  });
  function setClock() {
    clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(/* @__PURE__ */ new Date());
  }
  setClock();
  scope.setInterval(setClock, 6e4);
  paintModels();
  applyAppearance();
  measure();
  root.dataset.active = String(active);
  root.dataset.position = String(position);
  updateNow();
  scheduleAuto();
  const first = models[active]?.figure.querySelector(".ml-person");
  const ready = () => {
    if (!destroyed) root.dataset.ready = "true";
  };
  if (!first || first.complete) ready();
  else {
    scope.on(first, "load", ready, { once: true });
    scope.on(first, "error", ready, { once: true });
  }
  return { ...scope.controller, update(next) {
    if (destroyed) return;
    const oldLooks = looks;
    options = { ...options, ...next };
    scope.controller.update(next);
    if (next.looks !== void 0 && next.looks !== oldLooks) {
      const selectedId = oldLooks[active]?.id;
      closeModal();
      looks = next.looks;
      const preserved = looks.findIndex((look) => look.id === selectedId);
      active = preserved >= 0 ? preserved : modulo(active, looks.length);
      position = destination = active;
      velocity = 0;
      cart = cart.flatMap((item) => {
        const look = looks.find((look2) => look2.id === item.lookId), piece = look?.pieces.find((piece2) => piece2.id === item.piece.id);
        return look && piece && (!piece.sizes.length || piece.sizes.includes(item.size)) ? [{ ...item, lookName: look.name, piece }] : [];
      });
      for (const look of looks) for (const piece of look.pieces) {
        const state = choices.get(key(look, piece));
        if (state && piece.sizes.length && !piece.sizes.includes(state.size)) choices.delete(key(look, piece));
      }
      bagButton.textContent = `BAG (${cart.length})`;
      root.dataset.active = String(active);
      paintModels();
      updateNow();
      options.onCartChange?.(cart.map((item) => ({ ...item })));
    }
    if (next.autoplay !== void 0) autoRequested = next.autoplay;
    if (next.view !== void 0) {
      if (next.view !== view && modal) closeModal();
      changeView(next.view);
    }
    if (next.active !== void 0) select(next.active, true);
    applyAppearance();
    measure();
    startMotion();
    scheduleAuto();
    if (modal === "look") renderReceipt();
  }, destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelFrame();
    stopAuto();
    animations.forEach((animation) => animation.cancel());
    animations.clear();
    choices.clear();
    cart = [];
    scope.controller.destroy();
  } };
}

// src/lib/motion-core/model-ring-lookbook-entry.js
var CSS = `.ml-scene{--ml-bg:#ececec;--ml-ink:#000;--ml-paper:#fff;--ml-ease:cubic-bezier(.16,1,.3,1);--model-h:560px;position:relative;width:100%;height:900px;overflow:hidden;background:var(--ml-bg);color:var(--ml-ink);font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}\r
.ml-scene *{box-sizing:border-box}.ml-scene button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.ml-scene button:disabled{cursor:default}.ml-scene button:focus-visible{outline:2px solid currentColor;outline-offset:4px}.ml-scene img{pointer-events:none;user-select:none}.ml-scene h2,.ml-scene p{margin:0}.ml-cap{text-transform:uppercase;font-size:12px;line-height:16px;letter-spacing:.02em;font-weight:400;font-variant-numeric:tabular-nums}.ml-sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}\r
.ml-top{height:48px;position:absolute;inset:0 0 auto;display:flex;align-items:center;gap:16px;padding:0 24px;z-index:60;pointer-events:none}.ml-top>*{pointer-events:auto}.ml-signal{margin-right:auto;display:flex;align-items:center;gap:8px}.ml-bars{display:flex;align-items:flex-end;gap:2px;height:12px}.ml-bars i{display:block;background:#0003;width:3px;height:4px}.ml-bars i:nth-child(2){height:6px}.ml-bars i:nth-child(3){height:9px}.ml-bars i:nth-child(4){height:12px}.ml-scene .ml-logo{position:absolute;left:50%;transform:translateX(-50%);font-size:24px;font-weight:300;letter-spacing:-.05em;line-height:24px}.ml-logo::after{content:'\xAE';vertical-align:top;margin-left:2px;letter-spacing:0;font-size:10px}.ml-battery{white-space:nowrap}.ml-scene .ml-pill{display:inline-flex;align-items:center;justify-content:center;border:1px dashed #000;border-radius:999px;background:#fff;min-height:36px;padding:0 16px;font-size:12px;line-height:16px}.ml-scene .ml-pill:hover{background:#000;color:#fff}.ml-scene .ml-bag-button{min-width:96px;min-height:32px}\r
.ml-stage{position:absolute;inset:0;touch-action:pan-y;user-select:none;outline:none;cursor:grab}.ml-stage:focus-visible{box-shadow:inset 0 0 0 2px #000}.is-dragging .ml-stage{cursor:grabbing}.ml-bodies,.ml-captions{position:absolute;inset:0}.ml-bodies{z-index:1}.ml-model{position:absolute;left:0;bottom:0;transform-origin:50% 100%}.is-moving .ml-model{will-change:transform}.ml-figure{height:var(--model-h);aspect-ratio:4/7;position:relative}.ml-figure img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center bottom;transform:translateY(calc(var(--foot,0)*100%))}.ml-figure .ml-cast{width:150%;left:-25%;object-fit:fill}.ml-image-error::before{content:'\u2197';display:grid;place-items:center;position:absolute;inset:10% 18%;border-radius:50%;background:#ddd;font-size:60px;color:#777}.ml-scene .ml-hit{position:absolute;inset:6% 18% 0;border-radius:24px}.ml-captions{z-index:2;pointer-events:none}.ml-caption{position:absolute;left:0;top:0;white-space:nowrap;color:#666;opacity:0;transition:opacity .4s}.ml-caption.is-current{color:#000}.is-grid .ml-caption{opacity:1;transition:opacity .8s var(--ml-ease) calc(.9s + var(--i)*50ms)}.is-grid .ml-model:has(.ml-hit:hover)~.ml-model .ml-figure{opacity:.7}.is-morphing .ml-model{transition:transform 1.25s cubic-bezier(.7,0,.15,1) var(--delay,0s),filter .8s var(--ml-ease) var(--delay,0s),opacity .8s var(--ml-ease) var(--delay,0s)}\r
.ml-controls{position:absolute;inset:auto 0 0;padding:0 32px 32px;display:flex;justify-content:space-between;align-items:flex-end;z-index:5;pointer-events:none}.ml-controls>*{pointer-events:auto}.ml-now{display:flex;flex-direction:column;gap:8px}.ml-now-top{display:flex;align-items:center;gap:12px}.ml-scene .ml-auto{border:1px dashed #000;border-radius:50%;width:24px;height:24px;display:grid;place-items:center;font-size:10px}.ml-title{text-transform:uppercase;white-space:nowrap;font-size:32px;line-height:32px;font-weight:300;letter-spacing:-.05em}.ml-mini{position:absolute;bottom:32px;left:50%;transform:translateX(-50%);display:flex;gap:8px;list-style:none;margin:0;padding:0}.ml-scene .ml-mini-piece{display:flex;gap:12px;align-items:center;text-align:left;background:#fff;border:1px dashed #000;border-radius:999px;padding:4px 16px 4px 4px;transition:background .3s,color .3s}.ml-mini-piece:hover{background:#000!important;color:#fff!important}.ml-mini-image{width:48px;height:48px;flex:none;border-radius:50%;background:var(--ml-bg);overflow:hidden}.ml-mini-image img{width:100%;height:100%;object-fit:cover;transition:transform 1s var(--ml-ease)}.ml-mini-piece:hover img{transform:scale(1.12)}.ml-mini-text{display:flex;flex-direction:column;min-width:0}.ml-mini-text>.ml-cap{max-width:136px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ml-mini-text i{font-size:12px;line-height:16px}.ml-scene .ml-shop{display:flex;align-items:center;gap:16px;margin-left:auto}.ml-plus{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#000;color:#fff;font-size:32px;line-height:1;font-weight:300;transition:transform .6s var(--ml-ease)}.ml-shop:hover .ml-plus{transform:rotate(90deg) scale(1.06)}.is-grid .ml-controls{opacity:0;pointer-events:none}.is-grid .ml-controls>*{pointer-events:none}\r
.ml-scene .ml-index-button{position:absolute;left:24px;top:50%;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;width:36px;padding:20px 0;min-height:0;z-index:30}.ml-views{position:absolute;right:24px;top:50%;transform:translateY(-50%);border:1px dashed #000;border-radius:999px;background:#fff;overflow:hidden;z-index:30;display:flex;flex-direction:column}.ml-scene .ml-view{writing-mode:vertical-rl;transform:rotate(180deg);font-size:12px;line-height:16px;width:36px;padding:16px 0}.ml-view[aria-pressed=true]{color:#fff;background:#000}.ml-cursor{position:absolute;left:0;top:0;z-index:75;pointer-events:none;display:grid;place-items:center;width:80px;height:80px;margin:-40px 0 0 -40px;border:1px dashed #000;border-radius:50%;background:#fff9;backdrop-filter:blur(6px);opacity:0;transition:opacity .3s,background .3s,color .3s}.ml-cursor.is-on{opacity:1}.ml-cursor.is-view{background:#000;color:#fff}.is-dragging .ml-cursor{background:#000;color:#fff}.ml-empty{position:absolute;inset:0;display:grid;place-items:center;color:#666}\r
.ml-overlay{position:absolute;inset:0;z-index:80;visibility:hidden;opacity:0;transition:opacity .45s var(--ml-ease),visibility 0s .95s;pointer-events:none}.ml-overlay.is-open{visibility:visible;opacity:1;transition:opacity .45s;pointer-events:auto}.ml-look-overlay{background:var(--ml-bg)}.ml-look-heading{position:absolute;left:48px;top:64px;right:392px;display:flex;align-items:flex-start;gap:16px;justify-content:space-between;z-index:2}.ml-look-heading h2{text-transform:uppercase;font-size:40px;line-height:40px;font-weight:300;letter-spacing:-.05em;font-style:italic}.ml-scene .ml-close{display:grid;place-items:center;flex:none;width:48px;height:48px;border:1px dashed #000;border-radius:50%;background:#fff;font-size:24px;line-height:1;font-weight:300;transition:transform .6s var(--ml-ease)}.ml-close:hover{transform:rotate(90deg)}.ml-zoom-stage{position:absolute;left:48px;right:408px;top:64px;bottom:96px;display:flex;justify-content:center;align-items:flex-end}.ml-zoom-model{position:relative;transform-origin:0 100%;height:100%}.ml-zoom-model .ml-figure{height:100%;max-height:100%;width:auto}.ml-zoom-stage .ml-figure{aspect-ratio:4/7}.ml-look-hint{position:absolute;bottom:16px;left:0;right:384px;text-align:center}.ml-pins{position:absolute;inset:0;transform:translateY(calc(var(--foot,0)*100%))}.ml-scene .ml-pin{position:absolute;width:32px;height:32px;margin:-16px 0 0 -16px;background:#000;color:#fff;border-radius:50%;font-size:12px;line-height:16px;display:grid;place-items:center;transition:background .25s,color .25s,box-shadow .3s;animation:ml-pin .9s cubic-bezier(.34,1.56,.64,1) calc(.6s + var(--i)*110ms) backwards}.ml-pin:hover,.ml-pin.is-hot,.ml-pin:focus-visible{background:#fff!important;color:#000!important;box-shadow:0 0 0 1px #000}.ml-tip{position:absolute;left:calc(100% + 8px);top:50%;transform:translate(0,-50%);white-space:nowrap;max-width:250px;display:flex;gap:12px;align-items:baseline;padding:8px 16px;border:1px dashed #000;border-radius:999px;background:#fff;color:#000;opacity:0;pointer-events:none;font-size:12px;line-height:16px;text-transform:uppercase}.ml-tip span{overflow:hidden;text-overflow:ellipsis}.ml-tip i{font-variant-numeric:tabular-nums;flex:none}.ml-pin:hover .ml-tip,.ml-pin:focus-visible .ml-tip,.ml-pin.is-hot .ml-tip{opacity:1}.ml-pin.is-left .ml-tip{left:auto;right:calc(100% + 8px)}\r
.ml-receipt{position:absolute;top:0;right:24px;width:336px;max-height:calc(100% - 32px);background:#fff;display:flex;flex-direction:column;padding-bottom:16px;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 0 0/16px 100%;animation:ml-print 1.3s steps(18,end) .3s both}.ml-receipt-head{display:flex;align-items:center;flex-direction:column;gap:4px;text-align:center;margin:0 24px;padding:32px 0 16px;border-bottom:1px dashed #000}.ml-receipt-logo{font-size:40px;line-height:40px;font-weight:300;letter-spacing:-.05em;margin-bottom:8px}.ml-items{list-style:none;margin:0;padding:0 24px;overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1;scrollbar-width:thin}.ml-receipt-item{display:grid;grid-template-columns:24px minmax(0,1fr) auto;grid-template-areas:'n name price' 'n kind add';gap:4px 8px;padding:12px 0;border-bottom:1px dashed #000;position:relative}.ml-receipt-item.is-hot{border-bottom-style:solid}.ml-item-number{grid-area:n}.ml-item-name{grid-area:name}.ml-item-price{grid-area:price;text-align:right}.ml-item-kind{grid-area:kind;color:#666}.ml-scene .ml-item-add{grid-area:add;justify-self:end;border:1px dashed #000;border-radius:999px;height:24px;padding:0 8px;font-size:12px;line-height:16px}.ml-item-add:disabled{background:#000;color:#fff}.ml-picker{grid-column:1/-1;padding-top:8px;display:flex;flex-direction:column;gap:8px;animation:ml-in .5s var(--ml-ease)}.ml-sizes{display:flex;gap:8px;flex-wrap:wrap}.ml-scene .ml-size{border:1px dashed #000;border-radius:999px;min-height:28px;min-width:40px;padding:0 12px;font-size:12px;line-height:16px}.ml-size[aria-pressed=true]{background:#000;color:#fff;border-style:solid}.ml-scene .ml-confirm{min-height:32px;background:#000;color:#fff;font-size:12px;line-height:16px}.ml-bundle{padding:16px 24px;display:flex;flex-direction:column;gap:12px}.ml-message:empty{display:none}.ml-totals{margin:0;display:flex;flex-direction:column;gap:4px}.ml-totals>div{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.ml-totals dt,.ml-totals dd{margin:0;font-variant-numeric:tabular-nums}.ml-total{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-top:1px dashed #000;padding-top:12px;margin-top:8px;font-size:40px;line-height:40px;font-weight:300;letter-spacing:-.05em}.ml-scene .ml-cta{background:#000;color:#fff;min-height:48px;width:100%;font-size:12px;line-height:16px}.ml-cta:disabled{background:#fff;color:#000;box-shadow:inset 0 0 0 1px #000}.ml-receipt-foot{padding:8px 24px 24px;display:flex;align-items:center;flex-direction:column;gap:8px}.ml-barcode{width:100%;height:40px;background:repeating-linear-gradient(90deg,#000 0 2px,transparent 2px 4px,#000 4px 5px,transparent 5px 8px,#000 8px 11px,transparent 11px 12px,#000 12px 13px,transparent 13px 17px)}\r
.ml-scene .ml-scrim{position:absolute;inset:0;width:100%;height:100%;background:#0002;border-radius:0;cursor:default}.ml-index-panel,.ml-bag-panel{position:absolute;inset:0 auto 0 0;width:min(560px,100%);background:#fff;border-right:1px solid #000;padding:24px 32px 32px;overflow-y:auto;overscroll-behavior:contain;animation:ml-panel 1s var(--ml-ease)}.ml-panel-head{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:40px}.ml-index-list{padding:0;margin:32px 0 0;list-style:none}.ml-scene .ml-index-item{width:100%;padding:16px 0;border-top:1px dashed #000;display:grid;grid-template-columns:32px minmax(0,1fr) auto;align-items:baseline;gap:16px;text-align:left;animation:ml-in 1s var(--ml-ease) calc(.12s + var(--i)*50ms) backwards}.ml-index-list li:last-child .ml-index-item{border-bottom:1px dashed #000}.ml-index-name{font-size:40px;line-height:40px;text-transform:uppercase;letter-spacing:-.05em;font-weight:300;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;transition:transform .7s var(--ml-ease)}.ml-index-item:hover .ml-index-name{transform:translateX(8px);font-style:italic}.ml-index-item[aria-current=true] .ml-index-name{font-style:italic}.ml-index-meta{color:#666;font-style:italic;white-space:nowrap}.ml-bag-panel{left:auto;right:0;animation-name:ml-panel-right}.ml-bag-list{list-style:none;padding:0;margin:32px 0}.ml-bag-list li{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:16px 0;border-top:1px dashed #000}.ml-bag-list li>div{display:flex;flex-direction:column;gap:4px}.ml-muted{font-size:12px;color:#666}.ml-toast{position:absolute;bottom:24px;left:50%;transform:translate(-50%,16px);z-index:100;background:#000;color:#fff;padding:12px 20px;border-radius:999px;max-width:calc(100% - 32px);text-align:center;opacity:0;pointer-events:none;transition:opacity .25s,transform .5s var(--ml-ease)}.ml-toast.is-on{opacity:1;transform:translate(-50%,0)}\r
.is-compact .ml-title{font-size:24px;line-height:24px}.is-compact .ml-mini-text{display:none}.is-compact .ml-mini-piece{padding:4px}.is-mobile .ml-top{height:64px;padding:0 16px;gap:8px}.is-mobile .ml-service,.is-mobile .ml-battery{display:none}.is-mobile .ml-bag-button{min-width:0;padding:0 12px}.is-mobile .ml-index-button{left:12px}.is-mobile .ml-views{right:12px}.is-mobile .ml-view{width:32px;padding:12px 0}.is-mobile .ml-controls{padding:0 16px 24px}.is-mobile .ml-title{font-size:16px;line-height:16px;letter-spacing:-.02em}.is-mobile .ml-mini{bottom:96px}.is-mobile .ml-mini-image{width:40px;height:40px}.is-mobile .ml-shop>.ml-cap{display:none}.is-mobile .ml-plus{width:56px;height:56px}.is-mobile .ml-cursor{display:none}.is-mobile .ml-look-heading{left:16px;right:16px;top:72px}.is-mobile .ml-look-heading h2{font-size:28px;line-height:32px;max-width:calc(100% - 64px)}.is-mobile .ml-zoom-stage{top:112px;bottom:calc(46% + 16px);left:16px;right:16px}.is-mobile .ml-look-hint{display:none}.is-mobile .ml-receipt{top:auto;bottom:0;left:16px;right:16px;width:auto;max-height:46%;animation-name:ml-print-up}.is-mobile .ml-receipt-head,.is-mobile .ml-receipt-foot,.is-mobile .ml-totals>div:not(.ml-total){display:none}.is-mobile .ml-total{font-size:32px;line-height:32px;margin-top:0}.is-mobile .ml-receipt .ml-items{padding:0 16px}.is-mobile .ml-bundle{padding:12px 16px}.is-mobile .ml-receipt-item{padding:10px 0}.is-mobile .ml-tip{max-width:220px;padding:8px 10px}.is-mobile .ml-index-panel,.is-mobile .ml-bag-panel{padding:16px 16px 24px}.is-mobile .ml-index-name{font-size:32px;line-height:32px}.is-mobile .ml-index-item{grid-template-columns:24px minmax(0,1fr)}.is-mobile .ml-index-meta{grid-column:2}.is-mobile .ml-caption{font-size:9px;line-height:12px;max-width:31%;text-align:center;white-space:normal}\r
@keyframes ml-pin{from{opacity:0;transform:scale(0)}}@keyframes ml-print{from{transform:translateY(-100%)}to{transform:none}}@keyframes ml-print-up{from{transform:translateY(100%)}to{transform:none}}@keyframes ml-in{from{opacity:0;filter:blur(8px);transform:translateY(24px)}}@keyframes ml-panel{from{transform:translateX(-101%)}to{transform:none}}@keyframes ml-panel-right{from{transform:translateX(101%)}to{transform:none}}\r
:host([data-reduced-motion=true]) .ml-scene *{animation:none!important;transition:none!important}\r
.ml-figure::before{content:'';position:absolute;left:25%;bottom:-1%;width:50%;height:4%;background:#0003;border-radius:50%;filter:blur(10px)}\r
`;
function mountModelRingLookbook(target, options = {}) {
  return createModelRingLookbook(target, options, CSS);
}
export {
  mountModelRingLookbook
};
