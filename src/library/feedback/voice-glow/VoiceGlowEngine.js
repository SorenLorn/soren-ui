/*!
voice-glow@0.3.0 · Jakub Antalik · https://libraries.dev/voice

MIT License

Copyright (c) 2026 Jakub Antalik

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

// src/lib/motion-core/libraries-dev/select-choice.jsx
import { useId, useRef } from "react";
import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
function SelectChoice({ label, value, items, onChange, disabled = false }) {
  const id = useId();
  const container = useRef(null);
  const current = items.find(([key]) => key === value)?.[1];
  return /* @__PURE__ */ jsxs("div", { className: "library-field", ref: container, children: [
    /* @__PURE__ */ jsx("span", { id, children: label }),
    /* @__PURE__ */ jsxs(Select.Root, { value, onValueChange: (next) => {
      if (next != null) onChange(next);
    }, disabled, children: [
      /* @__PURE__ */ jsxs(Select.Trigger, { className: "library-select-trigger", "aria-labelledby": id, children: [
        /* @__PURE__ */ jsx("span", { children: current }),
        /* @__PURE__ */ jsx(Select.Icon, { children: /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": "true", size: 14 }) })
      ] }),
      /* @__PURE__ */ jsx(Select.Portal, { container, children: /* @__PURE__ */ jsx(Select.Positioner, { className: "library-select-positioner", align: "start", side: "top", sideOffset: 6, alignItemWithTrigger: false, children: /* @__PURE__ */ jsx(Select.Popup, { className: "library-select-popup", children: /* @__PURE__ */ jsx(Select.List, { children: items.map(([key, text]) => /* @__PURE__ */ jsxs(Select.Item, { value: key, className: "library-select-item", children: [
        /* @__PURE__ */ jsx(Select.ItemText, { children: text }),
        /* @__PURE__ */ jsx(Select.ItemIndicator, { children: /* @__PURE__ */ jsx(Check, { "aria-hidden": "true", size: 14 }) })
      ] }, key)) }) }) }) })
    ] })
  ] });
}

// src/lib/motion-core/libraries-dev/demo-controls.jsx
import { useId as useId2 } from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function SegmentedChoice({ label, value, items, onChange, disabled = false }) {
  const name = useId2();
  return /* @__PURE__ */ jsxs2("fieldset", { className: "library-field", disabled, children: [
    /* @__PURE__ */ jsx2("legend", { children: label }),
    /* @__PURE__ */ jsx2("div", { className: "library-segments", children: items.map(([key, text]) => /* @__PURE__ */ jsxs2("label", { children: [
      /* @__PURE__ */ jsx2("input", { type: "radio", name, value: key, checked: key === value, onChange: () => onChange(key) }),
      /* @__PURE__ */ jsx2("span", { children: text })
    ] }, key)) })
  ] });
}
function RangeControl({ label, value, min = 0, max = 100, step = 1, display = value, onChange, disabled = false }) {
  return /* @__PURE__ */ jsxs2("label", { className: "library-field library-range", children: [
    /* @__PURE__ */ jsx2("span", { children: label }),
    /* @__PURE__ */ jsxs2("span", { className: "library-range-row", children: [
      /* @__PURE__ */ jsx2("input", { "aria-label": label, type: "range", ...{ value, min, max, step, disabled }, onChange: (event) => onChange(event.target.valueAsNumber) }),
      /* @__PURE__ */ jsx2("span", { className: "library-range-value", "aria-hidden": "true", children: display })
    ] })
  ] });
}

// src/lib/motion-core/libraries-dev/voice-glow.jsx
import { useCallback, useState } from "react";
import { VoiceBeam } from "voice-glow";
import { Fragment, jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var style = `
.voice-glow-scene {
  display:grid;
  place-items:center;
  width:min(100%,500px);
  min-height:236px;
  padding:18px;

}
.voice-glow-host {width:min(100%,390px);min-width:0}
.voice-glow-host[data-layout="pill"] {width:min(100%,194px)}
.voice-glow-host[data-layout="mobile"] {width:min(100%,272px)}
.voice-glow-device {
  position:relative;
  display:flex;
  align-items:center;
  gap:12px;
  padding:18px;
  min-height:86px;
  border-radius:19px;
  background:#f5f5f5;
  color:#111;
}
[data-layout="pill"] .voice-glow-device {min-height:54px;padding:12px 16px;border-radius:28px}
[data-layout="mobile"] .voice-glow-device {align-items:flex-end;min-height:186px;border-radius:24px}
.voice-glow-label {position:relative;z-index:1;display:grid;gap:3px;min-width:0;line-height:1.25}
.voice-glow-label strong {font-size:14px;font-weight:600;overflow-wrap:anywhere}
.voice-glow-label small {font-size:12px;color:#646464}
.voice-glow-indicator {
  position:relative;
  z-index:1;
  flex:0 0 auto;
  align-self:center;
  width:9px;
  height:9px;
  border-radius:50%;
  background:#87899c;
}
[data-layout="mobile"] .voice-glow-indicator {align-self:flex-end;margin-bottom:19px}
[data-voice-state="listening"] .voice-glow-indicator {background:#239364}
[data-voice-state="processing"] .voice-glow-indicator {background:#7754c6}
@media (max-width: 360px) {
  .voice-glow-scene { min-height: 200px; padding: 8px; }
}
`;
var palettes = {
  colorful: ["Spectrum", "\u5149\u8C31"],
  mono: ["Mono", "\u5355\u8272"],
  ocean: ["Ocean", "\u6D77\u6D0B"],
  sunset: ["Sunset", "\u843D\u65E5"],
  forest: ["Forest", "\u68EE\u6797"],
  candy: ["Candy", "\u7CD6\u679C"],
  ice: ["Ice", "\u51B0\u84DD"],
  gold: ["Gold", "\u91D1\u8272"]
};
var layouts = {
  default: ["Input", "\u8F93\u5165\u6846"],
  pill: ["Pill", "\u80F6\u56CA"],
  mobile: ["Mobile", "\u79FB\u52A8\u7AEF"]
};
var states = {
  idle: ["Ready", "\u5C31\u7EEA"],
  listening: ["Listening", "\u8046\u542C\u4E2D"],
  processing: ["Processing", "\u5904\u7406\u4E2D"]
};
function VoiceGlowScene({ reducedMotion, preview, locale, options = {} }) {
  const lang = locale === "zh" ? 1 : 0;
  const [selectedLayout, setLayout] = useState("default");
  const [selectedPalette, setPalette] = useState("colorful");
  const [selectedState, setVoiceState] = useState("listening");
  const [demoLevel, setDemoLevel] = useState(0.74);
  const layout = options.type ?? selectedLayout;
  const palette = options.colorVariant ?? selectedPalette;
  const voiceState = options.state ?? selectedState;
  const { level } = options;
  const activeStream = voiceState === "listening" ? options.stream : null;
  const getLevel = useCallback(() => {
    if (voiceState !== "listening") return 0;
    if (typeof level === "function") return level();
    if (typeof level === "number") return level;
    if (reducedMotion) return demoLevel;
    const t = performance.now() / 1e3;
    const syllables = (0.5 + 0.5 * Math.sin(t * 7.4)) ** 2;
    return demoLevel * (0.28 + 0.72 * syllables) * (0.82 + 0.18 * Math.sin(t * 1.4));
  }, [voiceState, level, reducedMotion, demoLevel]);
  const processingMotion = useCallback(() => ({
    gather: 1,
    offset: reducedMotion ? 0 : 0.75 * Math.sin(performance.now() / 360),
    stretch: reducedMotion ? 0 : 0.5,
    heldLevel: 0.65
  }), [reducedMotion]);
  return /* @__PURE__ */ jsxs3(Fragment, { children: [
    /* @__PURE__ */ jsxs3("div", { className: "library-visual voice-glow-scene", "data-voice-state": voiceState, children: [
      /* @__PURE__ */ jsx3("style", { children: style }),
      /* @__PURE__ */ jsx3("div", { className: "voice-glow-host", "data-layout": layout, children: /* @__PURE__ */ jsx3(
        VoiceBeam,
        {
          type: layout,
          colorVariant: palette,
          theme: "light",
          level: getLevel,
          stream: activeStream,
          motion: voiceState === "processing" ? processingMotion : null,
          borderRadius: layout === "mobile" ? 24 : layout === "pill" ? 28 : 19,
          idle: reducedMotion ? 0 : void 0,
          flow: reducedMotion ? 0 : void 0,
          distortion: reducedMotion ? 0 : void 0,
          staticColors: reducedMotion,
          attack: reducedMotion ? 0 : void 0,
          release: reducedMotion ? 0 : void 0,
          children: /* @__PURE__ */ jsxs3("div", { className: "voice-glow-device", children: [
            /* @__PURE__ */ jsx3("span", { className: "voice-glow-indicator", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxs3("span", { className: "voice-glow-label", children: [
              /* @__PURE__ */ jsx3("strong", { children: lang ? "\u8BED\u97F3\u8F93\u5165" : "Voice input" }),
              /* @__PURE__ */ jsx3("small", { "aria-live": preview ? "off" : "polite", children: states[voiceState][lang] })
            ] })
          ] })
        }
      ) })
    ] }),
    !preview && /* @__PURE__ */ jsxs3("div", { className: "library-controls", children: [
      /* @__PURE__ */ jsx3(SegmentedChoice, { label: lang ? "\u5E03\u5C40" : "Layout", value: layout, onChange: setLayout, disabled: options.type != null, items: Object.entries(layouts).map(([key, labels]) => [key, labels[lang]]) }),
      /* @__PURE__ */ jsx3(SelectChoice, { label: lang ? "\u8272\u677F" : "Palette", value: palette, onChange: setPalette, disabled: options.colorVariant != null, items: Object.entries(palettes).map(([key, labels]) => [key, labels[lang]]) }),
      /* @__PURE__ */ jsx3(SegmentedChoice, { label: lang ? "\u72B6\u6001" : "State", value: voiceState, onChange: setVoiceState, disabled: options.state != null, items: Object.entries(states).map(([key, labels]) => [key, labels[lang]]) }),
      /* @__PURE__ */ jsx3(RangeControl, { label: lang ? "\u6A21\u62DF\u97F3\u91CF" : "Simulated level", value: Math.round(demoLevel * 100), onChange: (value) => setDemoLevel(value / 100), disabled: voiceState !== "listening" || options.level != null || Boolean(activeStream) })
    ] })
  ] });
}

// src/lib/motion-core/libraries-dev/mount.jsx
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createSurface } from "../../_shared/motion-runtime";
import { jsx as jsx4 } from "react/jsx-runtime";
var stylesBySlug = {
  "liquid-metal": ["metal-fx-styles", "mfx-bare-style", "mfx-bend-style"]
};
function Demo({ Scene, options, reducedMotion, preview, onReady }) {
  const locale = options.locale ?? "en";
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return /* @__PURE__ */ jsx4(
    "div",
    {
      className: "library-demo",
      lang: locale,
      "data-preview": preview,
      "data-controls": options.showControls !== false,
      "data-reduced": reducedMotion,
      children: /* @__PURE__ */ jsx4(Scene, { options, reducedMotion, preview, locale })
    }
  );
}
function mountLibraryDemo(target, initialOptions, scene2, settings = {}) {
  const { Scene, slug, width, height, css } = scene2;
  const { preview = false, onReady } = settings;
  let options = { ...initialOptions };
  let destroyed = false;
  const scope = createSurface(target, { markup: "", css, width, height, responsive: true }, options);
  const reactRoot = createRoot(scope.body);
  const document = target.ownerDocument;
  const media = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)");
  const draw = () => reactRoot.render(
    /* @__PURE__ */ jsx4(Demo, { Scene, options, reducedMotion: scope.reduced() || document.hidden, preview, onReady })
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

// src/lib/motion-core/libraries-dev/voice-glow-entry.js
var scene = { slug: "voice-glow", width: 820, height: 460, css: ".library-demo {\r\n  display: flex;\r\n  flex-direction: column;\r\n  justify-content: center;\r\n  align-items: center;\r\n  gap: 18px;\r\n  padding: 20px 16px;\r\n  min-height: var(--motion-height);\r\n  background: #fff;\r\n  color: #111;\r\n  color-scheme: light;\r\n  font: 14px/1.4 system-ui, sans-serif;\r\n}\r\n\r\n.library-visual {\r\n  display: grid;\r\n  place-items: center;\r\n  width: 100%;\r\n  min-width: 0;\r\n  flex: 1;\r\n}\r\n\r\n.library-demo[data-preview=true] .library-controls,\r\n.library-demo[data-controls=false] .library-controls {\r\n  display: none;\r\n}\r\n\r\n.library-controls {\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  justify-content: flex-start;\r\n  align-items: end;\r\n  gap: 12px 18px;\r\n  width: min(100%, 560px);\r\n  margin: 0;\r\n  padding-top: 12px;\r\n  border-top: 1px solid #ededed;\r\n}\r\n\r\n.library-field {\r\n  display: grid;\r\n  min-width: 0;\r\n  max-width: 100%;\r\n  gap: 5px;\r\n  padding: 0;\r\n  margin: 0;\r\n  border: 0;\r\n  color: #646464;\r\n  font: 500 12px/1.35 system-ui, sans-serif;\r\n}\r\n\r\n.library-field legend { margin-bottom: 5px; padding: 0; }\r\n.library-segments {\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  gap: 3px;\r\n}\r\n.library-segments label { position: relative; display: grid; cursor: pointer; }\r\n.library-segments input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: inherit; }\r\n.library-segments span,\r\n.library-controls > button,\r\n.library-select-trigger {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  min-height: 32px;\r\n  max-width: 100%;\r\n  padding: 4px 8px;\r\n  border: 0;\r\n  border-radius: 6px;\r\n  background: #f4f4f4;\r\n  color: #111;\r\n  font: 500 13px/1.35 system-ui, sans-serif;\r\n}\r\n.library-segments input:checked + span,\r\n.library-controls > button[aria-pressed=true] { background: #111; color: #fff; }\r\n.library-segments input:disabled + span { opacity: .55; }\r\n.library-segments label:has(:disabled) { cursor: default; }\r\n.library-controls > button, .library-select-trigger { cursor: pointer; }\r\n.library-controls :is(button, input):disabled { cursor: default; }\r\n.library-controls > button:disabled, .library-select-trigger:disabled { opacity: .55; }\r\n.library-select-trigger {\r\n  justify-content: space-between;\r\n  gap: 10px;\r\n  min-width: 88px;\r\n  background: #fff;\r\n  box-shadow: inset 0 0 0 1px #e5e5e5;\r\n}\r\n.library-select-trigger svg, .library-select-item svg { display: block; }\r\n.library-select-positioner { z-index: 8; }\r\n.library-select-popup {\r\n  min-width: var(--anchor-width);\r\n  max-height: min(248px, var(--available-height));\r\n  overflow-y: auto;\r\n  overscroll-behavior: contain;\r\n  outline: none;\r\n  padding: 4px;\r\n  border-radius: 9px;\r\n  background: #fff;\r\n  box-shadow: 0 4px 16px #0002;\r\n  color: #111;\r\n  font: 500 13px/1.35 system-ui, sans-serif;\r\n}\r\n.library-select-item {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  align-items: center;\r\n  gap: 12px;\r\n  min-height: 32px;\r\n  padding: 4px 8px;\r\n  border-radius: 5px;\r\n  cursor: pointer;\r\n  outline: none;\r\n}\r\n.library-select-item[data-highlighted], .library-select-trigger[data-popup-open] { background: #f4f4f4; }\r\n.library-range-row { display: flex; align-items: center; gap: 6px; }\r\n.library-range-value { min-width: 3ch; color: #111; font-variant-numeric: tabular-nums; }\r\n.library-controls input[type=range] { width: 86px; min-height: 32px; margin: 0; accent-color: #111; }\r\n.library-demo :is(button, input):focus-visible,\r\n.library-segments input:focus-visible + span {\r\n  outline: 2px solid #2563eb;\r\n  outline-offset: 2px;\r\n}\r\n.library-demo[data-reduced=true] :is(.library-visual, .library-visual *) {\r\n  animation-play-state: paused !important;\r\n  transition-duration: 0s !important;\r\n}\r\n\r\n@media (max-width: 360px) {\r\n  .library-demo { padding: 12px; gap: 12px; }\r\n  .library-controls { gap: 8px 12px; }\r\n}\r\n", Scene: VoiceGlowScene };
function mountVoiceGlow(target, options = {}) {
  return mountLibraryDemo(target, options, scene);
}
export {
  mountVoiceGlow
};
