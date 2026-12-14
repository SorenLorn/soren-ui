// src/lib/motion-core/libraries-dev/mount.jsx
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createSurface } from "../../_shared/motion-runtime";
import { jsx } from "react/jsx-runtime";
var stylesBySlug = {
  "liquid-metal": ["metal-fx-styles", "mfx-bare-style", "mfx-bend-style"]
};
function Demo({ Scene: Scene2, options, reducedMotion, preview, onReady }) {
  const locale = options.locale ?? "en";
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "library-demo",
      lang: locale,
      "data-preview": preview,
      "data-controls": options.showControls !== false,
      "data-reduced": reducedMotion,
      children: /* @__PURE__ */ jsx(Scene2, { options, reducedMotion, preview, locale })
    }
  );
}
function mountLibraryDemo(target, initialOptions, scene2, settings = {}) {
  const { Scene: Scene2, slug, width, height, css } = scene2;
  const { preview = false, onReady } = settings;
  let options = { ...initialOptions };
  let destroyed = false;
  const scope = createSurface(target, { markup: "", css, width, height, responsive: true }, options);
  const reactRoot = createRoot(scope.body);
  const document = target.ownerDocument;
  const media = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)");
  const draw = () => reactRoot.render(
    /* @__PURE__ */ jsx(Demo, { Scene: Scene2, options, reducedMotion: scope.reduced() || document.hidden, preview, onReady })
  );
  const styleIds = stylesBySlug[slug];
  if (styleIds) {
    const mirror = () => {
      for (const id of styleIds) {
        const source = document.getElementById(id);
        if (source && !scope.root.getElementById(id)) scope.root.append(source.cloneNode(true));
      }
    };
    const observer = new document.defaultView.MutationObserver(mirror);
    observer.observe(document.head, { childList: true });
    scope.addCleanup(() => observer.disconnect());
    mirror();
  }
  scope.on(media, "change", draw);
  scope.on(document, "visibilitychange", draw);
  draw();
  return {
    ...scope.controller,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      scope.controller.update(next);
      draw();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      scope.controller.destroy();
      queueMicrotask(() => reactRoot.unmount());
    }
  };
}

// src/lib/motion-core/metaball-menu.tsx
import { Bookmark, MessageCircle, Plus, Share2 } from "lucide-react";
import {
  useEffect as useEffect2,
  useId,
  useRef,
  useState
} from "react";
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
var actions = [
  { id: "message", x: -63, y: -38, en: "Message", zh: "\u6D88\u606F", Icon: MessageCircle },
  { id: "bookmark", x: 0, y: -68, en: "Bookmark", zh: "\u6536\u85CF", Icon: Bookmark },
  { id: "share", x: 63, y: -38, en: "Share", zh: "\u5206\u4EAB", Icon: Share2 }
];
var styles = `
.metaball-menu {
  position: relative;
  flex: none;
  width: 220px;
  height: 144px;
  isolation: isolate;
  --metaball-duration: 550ms;
}
.metaball-menu[data-reduced-motion="true"] { --metaball-duration: 0ms; }
@media (prefers-reduced-motion: reduce) {
  .metaball-menu { --metaball-duration: 0ms; }
}
.mb-shapes { position: absolute; inset: 0; display: block; pointer-events: none; }
.mb-flood { flood-color: var(--metaball-fill, #181818); }
.metaball-menu .mb-move {
  transform: translate(0, 0);
  transition: transform var(--metaball-duration) cubic-bezier(.25, .8, .25, 1);
}
.metaball-menu[data-open="true"] .mb-move { transform: translate(var(--mb-x), var(--mb-y)); }
.metaball-menu .mb-button {
  position: absolute;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--metaball-ink, #fff);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.metaball-menu .mb-button:focus-visible { outline: 2px solid var(--metaball-fill, #181818); outline-offset: 5px; }
.metaball-menu .mb-action { z-index: 1; width: 44px; height: 44px; left: 88px; top: 82px; }
.metaball-menu .mb-trigger { z-index: 2; width: 54px; height: 54px; left: 83px; top: 77px; }
.metaball-menu .mb-action[disabled] { visibility: hidden; pointer-events: none; }
.metaball-menu .mb-plus { transition: transform var(--metaball-duration) cubic-bezier(.25, .8, .25, 1); }
.metaball-menu[data-open="true"] .mb-plus { transform: rotate(45deg); }
`;
var offset = ({ x, y }) => ({
  "--mb-x": `${x}px`,
  "--mb-y": `${y}px`
});
function MetaballMenu({
  autoplay = true,
  defaultOpen = false,
  reducedMotion,
  locale = "en",
  onAction,
  className
}) {
  const filterId = useId();
  const host = useRef(null);
  const trigger = useRef(null);
  const [open, setOpen] = useState(defaultOpen);
  const [visible, setVisible] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
  const zh = locale === "zh";
  const reduce = systemReduced || reducedMotion === true;
  useEffect2(() => {
    const element = host.current;
    const document = element.ownerDocument;
    const preference = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)");
    let intersecting = false;
    const updateVisibility = () => setVisible(intersecting && !document.hidden);
    const readPreference = () => setSystemReduced(preference.matches);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      updateVisibility();
    }, { threshold: 0.25 });
    observer.observe(element);
    readPreference();
    preference.addEventListener("change", readPreference);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", readPreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);
  useEffect2(() => {
    if (!autoplay || !visible || pointerInside || focusInside || reduce) return;
    const timer = window.setTimeout(() => setOpen(!open), open ? 1800 : 1250);
    return () => window.clearTimeout(timer);
  }, [autoplay, visible, pointerInside, focusInside, reduce, open]);
  function close() {
    if (host.current?.matches(":focus-within")) trigger.current?.focus();
    setOpen(false);
  }
  function enter(event) {
    setPointerInside(true);
    if (event.pointerType === "mouse") close();
  }
  function blur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false);
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: host,
      className: className ? `metaball-menu ${className}` : "metaball-menu",
      "data-open": open,
      "data-reduced-motion": reduce,
      onPointerEnter: enter,
      onPointerLeave: () => setPointerInside(false),
      onFocus: () => setFocusInside(true),
      onBlur: blur,
      onKeyDown: (event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          close();
        }
      },
      children: [
        /* @__PURE__ */ jsx2("style", { children: styles }),
        /* @__PURE__ */ jsxs("svg", { className: "mb-shapes", width: "220", height: "144", viewBox: "-110 -104 220 144", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsxs("filter", { id: filterId, filterUnits: "userSpaceOnUse", x: "-110", y: "-104", width: "220", height: "144", children: [
            /* @__PURE__ */ jsx2("feGaussianBlur", { in: "SourceAlpha", stdDeviation: "7", result: "blurred" }),
            /* @__PURE__ */ jsx2("feColorMatrix", { in: "blurred", type: "matrix", values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11", result: "silhouette" }),
            /* @__PURE__ */ jsx2("feFlood", { className: "mb-flood", result: "ink" }),
            /* @__PURE__ */ jsx2("feComposite", { in: "ink", in2: "silhouette", operator: "in" })
          ] }) }),
          /* @__PURE__ */ jsxs("g", { filter: `url(#${filterId})`, children: [
            /* @__PURE__ */ jsx2("circle", { r: "27" }),
            actions.map((action) => /* @__PURE__ */ jsx2("circle", { className: "mb-move", style: offset(action), r: "22" }, action.id))
          ] })
        ] }),
        /* @__PURE__ */ jsx2(
          "button",
          {
            ref: trigger,
            type: "button",
            className: "mb-button mb-trigger",
            "aria-label": open ? zh ? "\u6536\u8D77\u5FEB\u6377\u64CD\u4F5C" : "Close quick actions" : zh ? "\u5C55\u5F00\u5FEB\u6377\u64CD\u4F5C" : "Open quick actions",
            "aria-controls": `${filterId}-actions`,
            "aria-expanded": open,
            onClick: () => setOpen((value) => !value),
            children: /* @__PURE__ */ jsx2(Plus, { className: "mb-plus", size: 23, strokeWidth: 2, "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ jsx2("div", { id: `${filterId}-actions`, role: "group", "aria-label": zh ? "\u5FEB\u6377\u64CD\u4F5C" : "Quick actions", "aria-hidden": !open, children: actions.map((action) => /* @__PURE__ */ jsx2(
          "button",
          {
            type: "button",
            className: "mb-button mb-move mb-action",
            style: offset(action),
            "aria-label": zh ? action.zh : action.en,
            disabled: !open,
            onClick: () => {
              close();
              onAction?.(action.id);
            },
            children: /* @__PURE__ */ jsx2(action.Icon, { size: 17, strokeWidth: 1.9, "aria-hidden": "true" })
          },
          action.id
        )) })
      ]
    }
  );
}

// src/lib/motion-core/metaball-menu-entry.jsx
import { jsx as jsx3 } from "react/jsx-runtime";
function Scene({ options, preview, locale, reducedMotion }) {
  return /* @__PURE__ */ jsx3(
    MetaballMenu,
    {
      autoplay: options.autoplay,
      defaultOpen: options.defaultOpen ?? preview,
      reducedMotion,
      locale,
      onAction: options.onAction
    }
  );
}
var scene = {
  slug: "metaball-menu",
  width: 720,
  height: 300,
  Scene,
  css: ".library-demo { display: grid; place-items: center; min-height: var(--motion-height); background: #fff; }"
};
function mountMetaballMenu(target, options = {}, settings) {
  return mountLibraryDemo(target, options, scene, settings);
}
export {
  mountMetaballMenu
};
