import { createSurface } from "../../_shared/motion-runtime";

function mountMenu({ document, on, reduced, requestFrame, cancelFrame, setTimeout, clearTimeout, ResizeObserver }) {
  const ITEMS = [
    {
      key: "home",
      label: "Home",
      desc: "Start here and see what we do",
      image: "/media/inline/0ba8d55c7287.jpg"
    },
    {
      key: "studio",
      label: "Studio",
      desc: "Get to know our studio and practice",
      image: "/media/inline/e7dfdad7087a.jpg"
    },
    {
      key: "projects",
      label: "Projects",
      desc: "Selected buildings, interiors and spaces",
      image: "/media/inline/de84cf8f13ad.jpg"
    },
    {
      key: "services",
      label: "Services",
      desc: "Architecture, interiors, urbanism and advisory",
      image: "/media/inline/1b056a1059dd.jpg"
    },
    {
      key: "journal",
      label: "Journal",
      desc: "Notes on materials, process and place",
      image: "/media/inline/6625b6cfb60c.jpg"
    },
    {
      key: "contact",
      label: "Contact",
      desc: "Tell us about your site and your plans",
      image: "/media/inline/6062a6a5cf0b.jpg"
    }
  ];

  const byId = id => document.getElementById(id);
  const shell = byId("morphShell");
  const anchor = shell.parentElement;
  const stage = anchor.parentElement;
  const navSurface = byId("navSurface");
  const toggle = byId("menuToggle");
  const label = byId("toggleLabel");
  const iconWrap = byId("toggleIconWrap");
  const icon = byId("toggleIcon");
  const body = byId("navBody");
  const list = byId("navList");
  const panel = byId("previewPanel");
  const cards = byId("previewCards");
  const toast = byId("navToast");
  const view = document.defaultView;
  const buttons = [...list.querySelectorAll("button")];

  const spring = (value, stiffness, damping) => ({ value, target: value, velocity: 0, stiffness, damping });
  const navWidth = spring(50, 320, 36);
  const navHeight = spring(50, 320, 36);
  const panelProgress = spring(0, 320, 36);
  const labelProgress = spring(0, 340, 36);
  const bodyProgress = spring(0, 280, 32);
  const iconX = spring(0, 320, 36);
  const iconAngle = spring(0, 300, 32);
  const springs = [navWidth, navHeight, panelProgress, labelProgress, bodyProgress, iconX, iconAngle];
  const cardData = new Map();
  for (const item of ITEMS) {
    const card = document.createElement("div");
    card.className = "preview-card";
    card.dataset.key = item.key;

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = "";
    image.draggable = false;

    const caption = document.createElement("div");
    caption.className = "card-caption";
    const kicker = document.createElement("div");
    kicker.className = "card-kicker";
    kicker.textContent = item.label;
    const description = document.createElement("div");
    description.className = "card-desc";
    for (const [index, word] of item.desc.split(" ").entries()) {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = word;
      span.style.transitionDelay = (115 + index * 62) + "ms";
      description.appendChild(span);
    }
    caption.append(kicker, description);
    card.append(image, caption);
    cards.appendChild(card);
    const position = spring(102, 260, 32);
    springs.push(position);
    cardData.set(item.key, { card, image, position });
  }

  let layout;
  let state = "collapsed";
  let overToggle = false;
  let pointerItem = null;
  let touchItem = null;
  let activeItem = null;
  let layer = 0;
  let stageTimer;
  let toastTimer;
  let frame = null;
  let lastTime = 0;

  function render() {
    const { brand, previewWidth, previewHeight, stacked } = layout;
    const w = Math.max(50, navWidth.value);
    const h = Math.max(50, navHeight.value);
    const p = Math.max(0, Math.min(1, panelProgress.value));
    const sideWidth = previewWidth * p;
    const gap = 9 * Math.min(1, sideWidth / 24);
    shell.style.width = (brand + w + 20 + (stacked ? 0 : sideWidth + gap)) + "px";
    shell.style.height = (h + 20 + (stacked ? (previewHeight + 9) * p : 0)) + "px";
    navSurface.style.width = w + "px";
    navSurface.style.height = h + "px";
    panel.style.width = (stacked ? previewWidth : sideWidth) + "px";
    panel.style.top = stacked ? (h + 18) + "px" : "";
    panel.style.marginLeft = stacked ? "0px" : gap + "px";
    panel.style.opacity = Math.min(1, p * 1.6);
    panel.style.setProperty("--preview-content-width", previewWidth + "px");

    label.style.opacity = labelProgress.value;
    label.style.transform = `translate3d(${-8 * (1 - labelProgress.value)}px, -50%, 0)`;
    iconWrap.style.transform = `translate3d(${iconX.value}px, 0, 0)`;
    icon.style.transform = `rotate(${iconAngle.value}deg)`;
    body.style.opacity = bodyProgress.value;
    body.style.transform = `translate3d(0, ${10 * (1 - bodyProgress.value)}px, 0)`;

    for (const [key, { card, image, position }] of cardData) {
      if (activeItem && activeItem !== key && position.target === 0 && cardData.get(activeItem).position.value < 0.6) {
        position.value = position.target = 102;
        position.velocity = 0;
      }
      card.style.transform = `translate3d(0, ${position.value}%, 0)`;
      image.style.transform = `scale(${1 + 0.055 * Math.max(0, Math.min(1, position.value / 102))})`;
    }
  }

  function animate(immediate = false) {
    if (immediate || reduced()) {
      if (frame !== null) cancelFrame(frame);
      frame = null;
      for (const item of springs) {
        item.value = item.target;
        item.velocity = 0;
      }
      render();
    } else if (frame === null) {
      lastTime = view.performance.now();
      frame = requestFrame(tick);
    }
  }

  function tick(now) {
    frame = null;
    if (reduced()) {
      animate(true);
      return;
    }
    const elapsed = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    const steps = Math.ceil(elapsed / 0.008);
    const dt = elapsed / steps;
    lastTime = now;
    let moving = false;
    for (const item of springs) {
      for (let index = 0; index < steps; index++) {
        const force = item.stiffness * (item.target - item.value) - item.damping * item.velocity;
        item.velocity += force * dt;
        item.value += item.velocity * dt;
      }
      if (Math.abs(item.target - item.value) < 0.04 && Math.abs(item.velocity) < 0.08) {
        item.value = item.target;
        item.velocity = 0;
      } else {
        moving = true;
      }
    }
    render();
    if (moving) frame = requestFrame(tick);
  }

  function applyTargets(immediate) {
    const expanded = state !== "collapsed";
    const hint = !expanded && (overToggle || toggle.matches(":focus-visible"));
    shell.dataset.state = state;
    shell.classList.toggle("is-expanded-ui", expanded);
    navSurface.classList.toggle("is-hover-bg", hint);
    navWidth.target = expanded ? layout.width : hint ? 143 : 50;
    navHeight.target = expanded ? layout.height : 50;
    panelProgress.target = Number(state === "open");
    labelProgress.target = Number(expanded || hint);
    bodyProgress.target = Number(expanded);
    iconX.target = expanded ? 76 : hint ? 93 : 0;
    iconAngle.target = expanded ? 45 : 0;
    animate(immediate);
  }

  function measure() {
    const style = view.getComputedStyle(anchor);
    const brand = Number(style.getPropertyValue("--brand-width"));
    const height = Number(style.getPropertyValue("--menu-height"));
    const previewHeight = Number(style.getPropertyValue("--preview-height"));
    const stacked = height !== previewHeight;
    const available = stage.clientWidth - 2 * anchor.offsetLeft - 20;
    const width = Math.max(50, Math.min(271, available - brand));
    const previewWidth = stacked ? brand + width : Math.min(291, available - brand - width - 9);
    if (layout?.width === width && layout.height === height && layout.previewWidth === previewWidth) return;
    layout = { brand, width, height, previewWidth, previewHeight, stacked };
    applyTargets(true);
  }

  function preview(key) {
    if (state !== "open" || activeItem === key) return;
    activeItem = key;
    list.classList.toggle("has-hover", Boolean(key));
    for (const button of buttons) button.classList.toggle("is-hovered", button.dataset.key === key);
    for (const [id, { card, position }] of cardData) {
      const active = id === key;
      card.classList.toggle("is-text-on", active);
      if (active) {
        card.style.zIndex = String(++layer);
        position.target = 0;
      } else if (!key) {
        position.target = 102;
      }
    }
    animate();
  }

  function focusedItem() {
    const focused = document.activeElement;
    return focused?.matches(".nav-item-btn:focus-visible") ? focused.dataset.key : null;
  }

  function openMenu() {
    clearTimeout(stageTimer);
    state = "opening-v";
    toggle.setAttribute("aria-expanded", "true");
    body.setAttribute("aria-hidden", "false");
    body.inert = false;
    body.classList.add("is-interactive");
    applyTargets();
    const showPanel = () => {
      state = "open";
      applyTargets();
      preview(touchItem ?? pointerItem ?? focusedItem());
    };
    if (reduced()) showPanel();
    else stageTimer = setTimeout(showPanel, 460);
  }

  function closeMenu() {
    if (state === "collapsed" || state === "closing-h") return;
    clearTimeout(stageTimer);
    if (body.contains(document.activeElement)) toggle.focus();
    toggle.setAttribute("aria-expanded", "false");
    body.setAttribute("aria-hidden", "true");
    body.inert = true;
    body.classList.remove("is-interactive");
    preview(null);
    pointerItem = touchItem = null;
    const finish = () => {
      state = "collapsed";
      applyTargets();
    };
    if (state === "open" && !reduced()) {
      state = "closing-h";
      applyTargets();
      stageTimer = setTimeout(finish, 360);
    } else {
      finish();
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  on(navSurface, "pointerenter", event => {
    if (event.pointerType === "touch") return;
    overToggle = true;
    if (state === "collapsed") applyTargets();
  });
  on(navSurface, "pointerleave", () => {
    overToggle = false;
    if (state === "collapsed") applyTargets();
  });
  for (const type of ["focus", "blur"]) on(toggle, type, () => {
    if (state === "collapsed") applyTargets();
  });
  on(toggle, "click", () => {
    if (state === "collapsed" || state === "closing-h") openMenu();
    else closeMenu();
  });

  for (const [index, button] of buttons.entries()) {
    const { key, label, desc } = ITEMS[index];
    button.setAttribute("aria-description", desc);
    on(button, "pointerenter", event => {
      if (event.pointerType === "touch") return;
      pointerItem = key;
      preview(key);
    });
    on(button, "focus", () => {
      if (button.matches(":focus-visible")) preview(key);
    });
    on(button, "click", event => {
      if (event.pointerType === "touch" && touchItem !== key) {
        touchItem = key;
        preview(key);
      } else {
        closeMenu();
        showToast(label + " — " + desc);
      }
    });
  }
  on(list, "pointerleave", event => {
    if (event.pointerType === "touch") return;
    pointerItem = null;
    preview(focusedItem());
  });
  on(list, "focusout", event => {
    if (!list.contains(event.relatedTarget)) preview(touchItem ?? pointerItem);
  });

  for (const button of shell.querySelectorAll(".legal-btn")) {
    on(button, "click", () => {
      closeMenu();
      showToast(button.dataset.legal);
    });
  }
  on(byId("brandBtn"), "click", () => {
    closeMenu();
    showToast("Knoll® — Home");
  });
  on(document, "click", event => {
    if (!event.composedPath().includes(shell)) closeMenu();
  });
  on(document, "keydown", event => {
    if (event.key === "Escape" && event.composedPath().includes(shell) && !body.inert) {
      closeMenu();
      toggle.focus();
    }
  });

  measure();
  new ResizeObserver(measure).observe(stage);
  return { refresh: () => { if (reduced()) animate(true); } };
}
  
export function mountKnollMorphMenu(target, options = {}) {
  const surface = createSurface(target, {"markup":"\r\n  <div class=\"stage\">\r\n    <nav class=\"menu-anchor\" aria-label=\"Knoll navigation demo\">\r\n      <div class=\"morph-shell\" id=\"morphShell\" data-state=\"collapsed\">\r\n        <div class=\"brand-col\">\r\n          <button type=\"button\" class=\"brand-link\" id=\"brandBtn\" aria-label=\"Knoll Home\">\r\n            Knoll®\r\n          </button>\r\n        </div>\r\n        <div class=\"nav-surface\" id=\"navSurface\">\r\n          <button\r\n            type=\"button\"\r\n            class=\"menu-toggle\"\r\n            id=\"menuToggle\"\r\n            aria-expanded=\"false\"\r\n            aria-controls=\"navBody\"\r\n            aria-label=\"Toggle navigation menu\"\r\n          >\r\n            <span class=\"toggle-label\" id=\"toggleLabel\">Menu</span>\r\n            <span class=\"toggle-icon-wrap\" id=\"toggleIconWrap\" aria-hidden=\"true\">\r\n              <span class=\"toggle-icon\" id=\"toggleIcon\"></span>\r\n            </span>\r\n          </button>\r\n\r\n          <div class=\"nav-body\" id=\"navBody\" aria-hidden=\"true\" inert>\r\n            <ul class=\"nav-list\" id=\"navList\" role=\"list\">\r\n              <li><button type=\"button\" class=\"nav-item-btn\" data-key=\"home\">Home</button></li>\r\n              <li><button type=\"button\" class=\"nav-item-btn\" data-key=\"studio\">Studio</button></li>\r\n              <li><button type=\"button\" class=\"nav-item-btn\" data-key=\"projects\">Projects</button></li>\r\n              <li><button type=\"button\" class=\"nav-item-btn\" data-key=\"services\">Services</button></li>\r\n              <li><button type=\"button\" class=\"nav-item-btn\" data-key=\"journal\">Journal</button></li>\r\n              <li><button type=\"button\" class=\"nav-item-btn\" data-key=\"contact\">Contact</button></li>\r\n            </ul>\r\n\r\n            <div class=\"legal-links\">\r\n              <button type=\"button\" class=\"legal-btn\" data-legal=\"Privacy Policy\">Privacy Policy</button>\r\n              <button type=\"button\" class=\"legal-btn\" data-legal=\"Terms &amp; Conditions\">Terms &amp; Conditions</button>\r\n            </div>\r\n          </div>\r\n        </div>\r\n        <div class=\"preview-panel\" id=\"previewPanel\" aria-hidden=\"true\">\r\n          <div class=\"preview-default\">\r\n            <div class=\"preview-watermark\">Knoll©</div>\r\n            <div class=\"preview-copyright\">\r\n              © 2026 Knoll.<br />\r\n              All Rights Reserved.\r\n            </div>\r\n          </div>\r\n          <div class=\"preview-cards\" id=\"previewCards\"></div>\r\n        </div>\r\n      </div>\r\n    </nav>\r\n\r\n    <div class=\"nav-toast\" id=\"navToast\" role=\"status\" aria-live=\"polite\"></div>\r\n  </div>\r\n  ","css":"\r\n    :root {\r\n      --bg-sky: #707574;\r\n      --shell-bg: #1b1d1d;\r\n      --shell-border: rgba(255, 255, 255, 0.14);\r\n      --panel-bg: #303030;\r\n      --panel-bg-hover: #3d3d3d;\r\n      --preview-bg: #101010;\r\n      --text-primary: #f5f5f5;\r\n      --text-muted: #9a9a9a;\r\n      --text-dim: #9a9a9a;\r\n      --watermark: rgba(255, 255, 255, 0.24);\r\n      --copyright: #a0a0a0;\r\n      --outer-radius: 18px;\r\n      --inner-radius: 11px;\r\n      --shell-pad: 9px;\r\n      --ease-text: cubic-bezier(0.22, 1, 0.36, 1);\r\n    }\r\n\r\n    *, *::before, *::after {\r\n      box-sizing: border-box;\r\n      margin: 0;\r\n      padding: 0;\r\n    }\r\n\r\n    html, body {\r\n      width: 100%;\r\n      height: 100%;\r\n      background-color: var(--bg-sky);\r\n      font-family: Inter, system-ui, sans-serif;\r\n      -webkit-font-smoothing: antialiased;\r\n      -moz-osx-font-smoothing: grayscale;\r\n      user-select: none;\r\n    }\r\n\r\n    .stage {\r\n      position: relative;\r\n      width: 100%;\r\n      height: 100vh;\r\n      min-height: 530px;\r\n      container-type: inline-size;\r\n      background:\r\n        radial-gradient(120% 90% at 50% 0%, #767b7a 0%, #707574 58%, #696e6d 100%);\r\n    }\r\n\r\n    .menu-anchor {\r\n      position: absolute;\r\n      top: 23px;\r\n      left: clamp(12px, 4cqi, 42px);\r\n      z-index: 50;\r\n      --brand-width: 118;\r\n      --menu-height: 436;\r\n      --preview-height: 436;\r\n    }\r\n\r\n    .morph-shell {\r\n      position: relative;\r\n      display: flex;\r\n      align-items: stretch;\r\n      width: 188px;\r\n      height: 70px;\r\n      padding: var(--shell-pad);\r\n      border-radius: var(--outer-radius);\r\n      background-color: var(--shell-bg);\r\n      border: 1px solid var(--shell-border);\r\n      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);\r\n      overflow: hidden;\r\n      will-change: width, height;\r\n    }\r\n\r\n    .brand-col {\r\n      flex: 0 0 calc(var(--brand-width) * 1px);\r\n      display: flex;\r\n      align-items: flex-start;\r\n      padding: 13px 0 0 11px;\r\n    }\r\n\r\n    .brand-link {\r\n      display: inline-flex;\r\n      align-items: baseline;\r\n      color: var(--text-primary);\r\n      text-decoration: none;\r\n      font-size: 20px;\r\n      font-weight: 400;\r\n      letter-spacing: -0.025em;\r\n      line-height: 1.2;\r\n      cursor: pointer;\r\n      background: none;\r\n      border: none;\r\n      padding: 0;\r\n      font-family: inherit;\r\n    }\r\n\r\n    .nav-surface {\r\n      position: relative;\r\n      flex: 0 0 auto;\r\n      width: 50px;\r\n      height: 50px;\r\n      border-radius: var(--inner-radius);\r\n      background-color: var(--panel-bg);\r\n      overflow: hidden;\r\n      display: flex;\r\n      flex-direction: column;\r\n      transition: background-color 240ms ease;\r\n      will-change: width, height;\r\n    }\r\n\r\n    .nav-surface.is-hover-bg {\r\n      background-color: var(--panel-bg-hover);\r\n    }\r\n\r\n    .menu-toggle {\r\n      position: relative;\r\n      flex: 0 0 50px;\r\n      width: 100%;\r\n      height: 50px;\r\n      display: flex;\r\n      align-items: center;\r\n      background: transparent;\r\n      border: none;\r\n      color: var(--text-primary);\r\n      font-family: inherit;\r\n      cursor: pointer;\r\n      outline: none;\r\n    }\r\n\r\n    .menu-toggle:focus-visible {\r\n      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.5);\r\n      border-radius: var(--inner-radius);\r\n    }\r\n\r\n    .toggle-label {\r\n      position: absolute;\r\n      left: 22px;\r\n      top: 50%;\r\n      font-size: 19px;\r\n      font-weight: 400;\r\n      letter-spacing: -0.02em;\r\n      color: var(--text-primary);\r\n      opacity: 0;\r\n      transform: translate3d(-8px, -50%, 0);\r\n      pointer-events: none;\r\n      white-space: nowrap;\r\n      will-change: transform, opacity;\r\n      transition: color 220ms ease;\r\n    }\r\n\r\n    .morph-shell.is-expanded-ui .toggle-label {\r\n      color: var(--text-muted);\r\n      font-size: 18px;\r\n    }\r\n\r\n    .toggle-icon-wrap {\r\n      position: absolute;\r\n      left: 0;\r\n      top: 0;\r\n      width: 50px;\r\n      height: 50px;\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      will-change: transform;\r\n      pointer-events: none;\r\n    }\r\n\r\n    .toggle-icon {\r\n      position: relative;\r\n      width: 14px;\r\n      height: 14px;\r\n      display: block;\r\n      color: var(--text-primary);\r\n      will-change: transform;\r\n      transition: color 220ms ease;\r\n    }\r\n\r\n    .morph-shell.is-expanded-ui .toggle-icon {\r\n      color: var(--text-muted);\r\n    }\r\n\r\n    .morph-shell.is-expanded-ui .menu-toggle:hover .toggle-label,\r\n    .morph-shell.is-expanded-ui .menu-toggle:hover .toggle-icon {\r\n      color: var(--text-primary);\r\n    }\r\n\r\n    .nav-body {\r\n      flex: 1 1 auto;\r\n      display: flex;\r\n      flex-direction: column;\r\n      justify-content: space-between;\r\n      padding: 6px 22px 22px 22px;\r\n      opacity: 0;\r\n      transform: translate3d(0, 10px, 0);\r\n      pointer-events: none;\r\n      will-change: transform, opacity;\r\n    }\r\n\r\n    .nav-body.is-interactive {\r\n      pointer-events: auto;\r\n    }\r\n\r\n    .nav-list {\r\n      list-style: none;\r\n      display: flex;\r\n      flex-direction: column;\r\n      gap: 2px;\r\n    }\r\n\r\n    .nav-item-btn {\r\n      display: block;\r\n      width: 100%;\r\n      text-align: left;\r\n      background: none;\r\n      border: none;\r\n      padding: 4px 0;\r\n      font-family: inherit;\r\n      font-size: 22px;\r\n      font-weight: 400;\r\n      line-height: 1.42;\r\n      letter-spacing: -0.02em;\r\n      color: var(--text-primary);\r\n      cursor: pointer;\r\n      transition: color 240ms var(--ease-text);\r\n    }\r\n\r\n    .nav-list.has-hover .nav-item-btn {\r\n      color: var(--text-dim);\r\n    }\r\n\r\n    .nav-list.has-hover .nav-item-btn.is-hovered {\r\n      color: #ffffff;\r\n    }\r\n\r\n    .nav-item-btn:focus-visible {\r\n      outline: 1.5px solid rgba(255, 255, 255, 0.5);\r\n      outline-offset: 2px;\r\n      border-radius: 4px;\r\n    }\r\n\r\n    .legal-links {\r\n      display: flex;\r\n      flex-direction: column;\r\n      gap: 4px;\r\n      padding-top: 16px;\r\n    }\r\n\r\n    .legal-btn {\r\n      display: inline-block;\r\n      width: fit-content;\r\n      background: none;\r\n      border: none;\r\n      padding: 1px 0;\r\n      font-family: inherit;\r\n      font-size: 13.5px;\r\n      font-weight: 400;\r\n      line-height: 1.45;\r\n      letter-spacing: -0.01em;\r\n      color: var(--text-muted);\r\n      cursor: pointer;\r\n      transition: color 180ms ease;\r\n    }\r\n\r\n    .legal-btn:hover,\r\n    .legal-btn:focus-visible {\r\n      color: var(--text-primary);\r\n    }\r\n\r\n    .preview-panel {\r\n      position: relative;\r\n      flex: 0 0 auto;\r\n      width: 0;\r\n      height: calc(var(--preview-height) * 1px);\r\n      margin-left: 0;\r\n      border-radius: var(--inner-radius);\r\n      background-color: var(--preview-bg);\r\n      overflow: hidden;\r\n      opacity: 0;\r\n      will-change: width, margin-left, opacity;\r\n    }\r\n\r\n    .preview-default {\r\n      position: absolute;\r\n      inset: 0;\r\n      width: var(--preview-content-width, 291px);\r\n      height: calc(var(--preview-height) * 1px);\r\n      display: flex;\r\n      flex-direction: column;\r\n      justify-content: space-between;\r\n      padding: 12px 18px 18px 18px;\r\n      background-color: var(--preview-bg);\r\n      z-index: 1;\r\n    }\r\n\r\n    .preview-watermark {\r\n      font-size: 46px;\r\n      font-weight: 400;\r\n      letter-spacing: -0.035em;\r\n      line-height: 1.05;\r\n      color: var(--watermark);\r\n      white-space: nowrap;\r\n    }\r\n\r\n    .preview-copyright {\r\n      font-size: 13.5px;\r\n      font-weight: 400;\r\n      line-height: 1.42;\r\n      letter-spacing: -0.01em;\r\n      color: var(--copyright);\r\n      white-space: nowrap;\r\n    }\r\n\r\n    .preview-cards {\r\n      position: absolute;\r\n      inset: 0;\r\n      width: var(--preview-content-width, 291px);\r\n      height: calc(var(--preview-height) * 1px);\r\n      z-index: 2;\r\n      pointer-events: none;\r\n    }\r\n\r\n    .preview-card {\r\n      position: absolute;\r\n      inset: 0;\r\n      width: 100%;\r\n      height: 100%;\r\n      border-radius: var(--inner-radius);\r\n      overflow: hidden;\r\n      transform: translate3d(0, 102%, 0);\r\n      will-change: transform;\r\n      background-color: #161616;\r\n    }\r\n\r\n    .preview-card img {\r\n      position: absolute;\r\n      inset: 0;\r\n      width: 100%;\r\n      height: 100%;\r\n      object-fit: cover;\r\n      object-position: center;\r\n      display: block;\r\n      transform: scale(1.06);\r\n      will-change: transform;\r\n    }\r\n\r\n    .preview-card::after {\r\n      content: \"\";\r\n      position: absolute;\r\n      inset: 0;\r\n      background: linear-gradient(\r\n        to top,\r\n        rgba(8, 9, 10, 0.86) 0%,\r\n        rgba(8, 9, 10, 0.48) 32%,\r\n        rgba(8, 9, 10, 0.08) 58%,\r\n        rgba(8, 9, 10, 0) 100%\r\n      );\r\n      pointer-events: none;\r\n    }\r\n\r\n    .card-caption {\r\n      position: absolute;\r\n      left: 16px;\r\n      right: 16px;\r\n      bottom: 16px;\r\n      z-index: 3;\r\n      display: flex;\r\n      flex-direction: column;\r\n      gap: 3px;\r\n    }\r\n\r\n    .card-kicker {\r\n      font-size: 14.5px;\r\n      font-weight: 400;\r\n      line-height: 1.3;\r\n      letter-spacing: -0.01em;\r\n      color: rgba(255, 255, 255, 0.56);\r\n      opacity: 0;\r\n      transform: translate3d(0, 6px, 0);\r\n      filter: blur(2.5px);\r\n      transition:\r\n        opacity 340ms var(--ease-text),\r\n        transform 400ms var(--ease-text),\r\n        filter 340ms ease;\r\n    }\r\n\r\n    .preview-card.is-text-on .card-kicker {\r\n      opacity: 1;\r\n      transform: translate3d(0, 0, 0);\r\n      filter: blur(0);\r\n      transition-delay: 80ms;\r\n    }\r\n\r\n    .card-desc {\r\n      font-size: 17px;\r\n      font-weight: 400;\r\n      line-height: 1.32;\r\n      letter-spacing: -0.02em;\r\n      color: #f7f7f7;\r\n    }\r\n\r\n    .card-desc .word {\r\n      display: inline-block;\r\n      opacity: 0;\r\n      transform: translate3d(0, 7px, 0);\r\n      filter: blur(3px);\r\n      transition:\r\n        opacity 340ms var(--ease-text),\r\n        transform 420ms var(--ease-text),\r\n        filter 340ms ease;\r\n      margin-right: 0.26em;\r\n    }\r\n\r\n    .preview-card.is-text-on .card-desc .word {\r\n      opacity: 1;\r\n      transform: translate3d(0, 0, 0);\r\n      filter: blur(0);\r\n    }\r\n\r\n    .nav-toast {\r\n      position: absolute;\r\n      left: clamp(12px, 4cqi, 42px);\r\n      bottom: 14px;\r\n      max-width: calc(100% - 24px);\r\n      z-index: 60;\r\n      padding: 10px 16px;\r\n      border-radius: 12px;\r\n      background: rgba(27, 29, 29, 0.92);\r\n      border: 1px solid rgba(255, 255, 255, 0.14);\r\n      color: var(--text-primary);\r\n      font-size: 13.5px;\r\n      letter-spacing: -0.01em;\r\n      backdrop-filter: blur(8px);\r\n      opacity: 0;\r\n      transform: translate3d(0, 10px, 0);\r\n      pointer-events: none;\r\n      transition: opacity 240ms ease, transform 300ms var(--ease-text);\r\n    }\r\n\r\n    .nav-toast.is-visible {\r\n      opacity: 1;\r\n      transform: translate3d(0, 0, 0);\r\n    }\r\n\r\n\r\n    .toggle-icon::before, .toggle-icon::after {\r\n      content: \"\";\r\n      position: absolute;\r\n      top: 50%;\r\n      left: 50%;\r\n      width: 12px;\r\n      height: 1.5px;\r\n      border-radius: 1px;\r\n      background: currentColor;\r\n      transform: translate(-50%, -50%);\r\n    }\r\n\r\n    .toggle-icon::after {\r\n      transform: translate(-50%, -50%) rotate(90deg);\r\n    }\r\n\r\n    .brand-link:focus-visible, .legal-btn:focus-visible {\r\n      outline: 2px solid #bdbdbd;\r\n      outline-offset: 3px;\r\n      border-radius: 3px;\r\n    }\r\n\r\n    @container (max-width: 670px) {\r\n      .menu-anchor {\r\n        top: 14px;\r\n        --brand-width: 82;\r\n        --menu-height: 330;\r\n        --preview-height: 140;\r\n      }\r\n\r\n      .brand-col { padding-left: 4px; }\r\n      .nav-body { padding: 3px 12px 0; }\r\n      .nav-list { gap: 0; }\r\n      .nav-item-btn { min-height: 36px; padding: 0; font-size: 17px; }\r\n      .legal-links { gap: 0; padding-top: 8px; }\r\n      .legal-btn { min-height: 26px; }\r\n      .preview-panel { position: absolute; left: 9px; margin-left: 0; }\r\n      .preview-watermark { font-size: 34px; }\r\n      .preview-copyright { font-size: 12px; }\r\n      .card-caption { left: 12px; right: 12px; bottom: 12px; }\r\n      .card-desc { font-size: 15px; }\r\n    }\r\n\r\n    @media (prefers-reduced-motion: reduce) {\r\n      *, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; }\r\n    }\r\n\r\n    :host([data-reduced-motion=true]) .card-desc .word { transition-delay: 0s !important; }\r\n  ","width":850,"height":540,"responsive":true}, options);
  const menu = mountMenu({
    document: surface.document,
    on: surface.on,
    reduced: surface.reduced,
    requestFrame: surface.requestAnimationFrame,
    cancelFrame: surface.cancelAnimationFrame,
    setTimeout: surface.setTimeout,
    clearTimeout: surface.clearTimeout,
    ResizeObserver: surface.ResizeObserver,
  });
  surface.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", menu.refresh);
  return {
    ...surface.controller,
    update(options) {
      surface.controller.update(options);
      menu.refresh();
    },
  };
}
