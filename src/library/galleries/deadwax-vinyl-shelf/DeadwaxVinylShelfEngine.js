/* CSS 3D record shelf inspired by Filatov Design. React scene shared by all framework adapters. */
// src/lib/Deadwax/mount.ts
import { createElement } from "react";
import { createRoot } from "react-dom/client";

// src/lib/motion-core/motion-runtime.ts
var fonts = /* @__PURE__ */ new Map();
function createSurface(target, config, initial = {}) {
  let options = { ...initial };
  let destroyed = false;
  let scale = 1;
  const owner = target.ownerDocument;
  const browser = owner.defaultView;
  const element = owner.createElement("div");
  element.dataset.motionSurface = "";
  element.style.cssText = "display:block;position:relative;width:100%;min-width:0;overflow:hidden;isolation:isolate;";
  target.appendChild(element);
  const root = element.attachShadow({ mode: "open" });
  const style = owner.createElement("style");
  style.textContent = `:host{display:block}[hidden]{display:none!important}*{box-sizing:border-box}.motion-frame{position:relative;transform-origin:top left;overflow:hidden}.motion-body{position:relative;width:100%;min-height:100%;margin:0}.motion-body>.leibox-otp.otp-stage{height:var(--motion-height)}.motion-body>.leibox-share.share-stage{min-height:var(--motion-height)}:host([data-reduced-motion=true]) *{animation-duration:0s!important;animation-iteration-count:1!important;transition-duration:0s!important}` + config.css.replace(/(^|[,\s}>+~])(?:html|body)(?=[\s,{.#:[>])/g, "$1.motion-body").replace(/:root\b/g, ".motion-body").replace(/100(?:s|d|l)?vh/g, "var(--motion-height)").replace(/position\s*:\s*fixed/g, "position:absolute");
  const frame = owner.createElement("div");
  frame.className = "motion-frame";
  const body = owner.createElement("div");
  body.className = "motion-body";
  body.innerHTML = config.markup;
  frame.appendChild(body);
  root.append(style, frame);
  const frames = /* @__PURE__ */ new Set();
  const deferredFrames = /* @__PURE__ */ new Set();
  let painted = false;
  const timeouts = /* @__PURE__ */ new Set();
  const intervals = /* @__PURE__ */ new Set();
  const observers = /* @__PURE__ */ new Set();
  const cleanups = [];
  for (const rule of config.css.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
    const name = rule[1].match(/font-family:\s*["']?([^;"']+)/)?.[1]?.trim();
    const source = rule[1].match(/src:\s*(url\([^)]*\))/)?.[1];
    if (!name || !source) continue;
    const key = `${name}:${source}`;
    let cached = fonts.get(key);
    if (!cached) {
      const face = new FontFace(name, source, { weight: "100 900" });
      owner.fonts.add(face);
      void face.load().catch(() => {
      });
      cached = { face, users: 0 };
      fonts.set(key, cached);
    }
    cached.users++;
    cleanups.push(() => {
      const entry = fonts.get(key);
      if (entry && --entry.users === 0) {
        owner.fonts.delete(entry.face);
        fonts.delete(key);
      }
    });
  }
  const ready = [];
  const listeners = [];
  const on = (target2, type, listener, settings) => {
    target2.addEventListener(type, listener, settings);
    listeners.push({ target: target2, type, listener, options: settings });
  };
  const requestFrame = (callback) => {
    if (destroyed) return 0;
    if (owner.hidden || painted && reduced()) {
      deferredFrames.add(callback);
      return 0;
    }
    const id = browser.requestAnimationFrame((time) => {
      frames.delete(id);
      painted = true;
      if (!destroyed) callback(time);
    });
    frames.add(id);
    return id;
  };
  const cancelFrame = (id) => {
    browser.cancelAnimationFrame(id);
    frames.delete(id);
  };
  const timeout = (callback, ms) => {
    const id = browser.setTimeout(() => {
      timeouts.delete(id);
      if (!destroyed) callback();
    }, ms);
    timeouts.add(id);
    return id;
  };
  const interval = (callback, ms) => {
    const id = browser.setInterval(() => {
      if (!destroyed) callback();
    }, ms);
    intervals.add(id);
    return id;
  };
  const clearTimeout = (id) => {
    browser.clearTimeout(id);
    timeouts.delete(id);
  };
  const clearInterval = (id) => {
    browser.clearInterval(id);
    intervals.delete(id);
  };
  const query = (selector) => selector === "body" || selector === "html" ? body : root.querySelector(selector);
  const document2 = new Proxy(owner, {
    get(original, key) {
      if (key === "body" || key === "documentElement") return body;
      if (key === "activeElement") return root.activeElement;
      if (key === "getElementById") return (id) => root.getElementById(id);
      if (key === "querySelector") return query;
      if (key === "querySelectorAll") return (selector) => root.querySelectorAll(selector);
      if (key === "addEventListener") return (type, listener, settings) => {
        if (type === "DOMContentLoaded") ready.push(listener);
        else on(owner, type, listener, settings);
      };
      if (key === "removeEventListener") return owner.removeEventListener.bind(owner);
      const value = Reflect.get(original, key, original);
      return typeof value === "function" ? value.bind(original) : value;
    }
  });
  const reduced = () => options.reducedMotion ?? browser.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resume = () => {
    if (!owner.hidden && !reduced()) {
      const callbacks = [...deferredFrames];
      deferredFrames.clear();
      callbacks.forEach(requestFrame);
    }
  };
  on(owner, "visibilitychange", resume);
  const matchMedia2 = (query2) => {
    const media = browser.matchMedia(query2);
    return new Proxy(media, { get(original, key) {
      if (key === "matches" && query2.includes("prefers-reduced-motion")) return reduced();
      if (key === "addEventListener") return (type, listener) => on(media, type, listener);
      const value = Reflect.get(original, key, original);
      return typeof value === "function" ? value.bind(original) : value;
    } });
  };
  const window2 = new Proxy(browser, { get(original, key) {
    if (key === "document") return document2;
    if (key === "innerWidth") return frame.offsetWidth;
    if (key === "innerHeight") return config.height;
    if (key === "requestAnimationFrame") return requestFrame;
    if (key === "cancelAnimationFrame") return cancelFrame;
    if (key === "setTimeout") return timeout;
    if (key === "clearTimeout") return clearTimeout;
    if (key === "setInterval") return interval;
    if (key === "clearInterval") return clearInterval;
    if (key === "matchMedia") return matchMedia2;
    if (key === "addEventListener") return (type, listener, settings) => on(browser, type, listener, settings);
    const value = Reflect.get(original, key, original);
    return typeof value === "function" ? value.bind(original) : value;
  } });
  const resize = () => {
    const available = element.clientWidth || config.width;
    scale = config.responsive ? 1 : Math.min(1, available / config.width);
    const height = options.height ?? config.height;
    element.style.setProperty("--motion-height", `${height}px`);
    frame.style.width = `${config.responsive ? available : Math.max(config.width, available)}px`;
    frame.style.height = config.responsive ? "auto" : `${height}px`;
    frame.style.minHeight = config.responsive ? `${height}px` : "0";
    frame.style.transform = `scale(${scale})`;
    body.style.minHeight = `${height}px`;
    element.style.height = config.responsive ? "auto" : `${height * scale}px`;
    element.dataset.reducedMotion = String(reduced());
  };
  const resizeObserver = new browser.ResizeObserver(resize);
  resizeObserver.observe(element);
  resize();
  const TrackedResizeObserver = class extends browser.ResizeObserver {
    constructor(callback) {
      super(callback);
      observers.add(this);
    }
  };
  const TrackedIntersectionObserver = class extends browser.IntersectionObserver {
    constructor(callback, init) {
      super(callback, init);
      observers.add(this);
    }
  };
  const controller = {
    element,
    root,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      resize();
      resume();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      frames.forEach((id) => browser.cancelAnimationFrame(id));
      timeouts.forEach((id) => browser.clearTimeout(id));
      intervals.forEach((id) => browser.clearInterval(id));
      resizeObserver.disconnect();
      observers.forEach((observer) => observer.disconnect());
      listeners.forEach(({ target: target2, type, listener, options: options2 }) => target2.removeEventListener(type, listener, options2));
      cleanups.reverse().forEach((cleanup) => cleanup());
      root.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
      element.remove();
      frames.clear();
      deferredFrames.clear();
      timeouts.clear();
      intervals.clear();
    }
  };
  return {
    ...controller,
    controller,
    body,
    frame,
    document: document2,
    window: window2,
    on,
    reduced,
    requestAnimationFrame: requestFrame,
    cancelAnimationFrame: cancelFrame,
    setTimeout: timeout,
    clearTimeout,
    setInterval: interval,
    clearInterval,
    ResizeObserver: TrackedResizeObserver,
    IntersectionObserver: TrackedIntersectionObserver,
    matchMedia: matchMedia2,
    addCleanup(cleanup) {
      cleanups.push(cleanup);
    },
    ready() {
      ready.splice(0).forEach((listener) => {
        const event = new Event("DOMContentLoaded");
        if (typeof listener === "function") listener.call(document2, event);
        else listener.handleEvent(event);
      });
    },
    point(event) {
      const rect = frame.getBoundingClientRect();
      return { x: (event.clientX - rect.x) / scale, y: (event.clientY - rect.y) / scale };
    },
    rect(node) {
      const rect = node.getBoundingClientRect();
      const origin = frame.getBoundingClientRect();
      return { x: (rect.x - origin.x) / scale, y: (rect.y - origin.y) / scale, left: (rect.left - origin.left) / scale, top: (rect.top - origin.top) / scale, right: (rect.right - origin.left) / scale, bottom: (rect.bottom - origin.top) / scale, width: rect.width / scale, height: rect.height / scale };
    }
  };
}

// src/lib/Deadwax/Deadwax.tsx
import { useId, useLayoutEffect, useEffect as useEffect2, useRef as useRef2, useState as useState2 } from "react";
import { flushSync } from "react-dom";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

// src/lib/Deadwax/layout.ts
function getDeadwaxLayout(width, height, view, count, captionHeight) {
  const mobile = width < 810;
  const stacked = mobile || width < 1100 && height > width;
  const header = mobile ? 56 : 72;
  const fieldHeight = height * (mobile ? 0.6 : 0.58);
  const spineHeight = Math.max(70, Math.round(Math.min(mobile ? 280 : 360, height - fieldHeight - (mobile ? 70 : stacked ? 64 : 56))));
  const spineWidth = Math.min(Math.max(24, Math.round(spineHeight * 0.14)), Math.max(14, Math.round(spineHeight * 0.085), count > 1 ? Math.ceil((width + 200 - 3 * count) / (count - 1)) : 24));
  const captionWidth = stacked ? width - (mobile ? 32 : 64) : Math.max(340, Math.min(480, width * 0.3));
  const fontSize = mobile ? 24 : stacked ? 40 : captionWidth >= 420 ? 48 : 40;
  const pose = (x2, y2, size2, rotation = 0) => ({ x: x2, y: y2, size: size2, rotation, rotationY: 0 });
  if (view === "pile" && !mobile) {
    const scale = Math.min(30 / spineWidth, (width * 0.4 - 128) / spineHeight);
    const bookLength = spineHeight * scale;
    const gutter = Math.max(48, Math.min(80, width * 0.045));
    const split = width - bookLength - gutter * 2;
    const discSize = Math.min(height * 1.04, split * 1.25);
    const sleeveSize = Math.min(170, height * 0.19);
    return {
      mobile,
      stacked,
      width,
      height,
      spineWidth,
      spineHeight,
      fontSize: 24,
      captionWidth: bookLength + 8,
      fieldRight: width - split,
      fieldBottom: 0,
      shelfY: height + 20,
      scale,
      pileX: split + gutter,
      pileY: 270,
      cover: pose(split - 40 - sleeveSize / 2, height - 40 - sleeveSize / 2, sleeveSize, -5),
      disc: pose(split * 0.3, height * 0.54, discSize),
      discIn: pose(-discSize * 0.62, height * 0.54, discSize),
      caption: { x: split + gutter, y: 196 },
      heading: { x: split + gutter, y: 96 },
      player: { x: 32, y: height - 104, width: Math.min(340, split - 64) }
    };
  }
  let size;
  let x;
  let y;
  const playerWidth = mobile ? width - 32 : width < 1200 ? 300 : 340;
  if (stacked) {
    const top = header + 8 + captionHeight + 24;
    size = Math.max(80, Math.min(width * (mobile ? 0.56 : 0.5), fieldHeight - 24 - top - (mobile ? 48 : 104)));
    x = width * (mobile ? 0.38 : 0.4);
    y = top + size / 2 + (mobile ? Math.max(0, (fieldHeight - 48 - top - size) / 2 - 12) : 0);
  } else {
    size = Math.min((fieldHeight - header) * 0.78, (width - 32 - (32 + captionWidth + 48)) / 1.72);
    x = 32 + captionWidth + 48 + size / 2;
    y = header + (fieldHeight - header) * 0.5;
    if (x + size * 1.05 > width - 32 - playerWidth - 16) {
      size = Math.min(size, fieldHeight - header - 136);
      y = header + 8 + (fieldHeight - header - 112) / 2;
    }
    size *= 1.04;
    const right = y + size / 2 > fieldHeight - 128 ? width - 48 - playerWidth : width - 32;
    x = Math.max(32 + captionWidth + 48 + size / 2, Math.min(width / 2 - size * 0.265 - 7, right - size * 1.03 - 14));
  }
  const shelfY = mobile ? height - 14 - spineHeight : fieldHeight + Math.max(20, (height - fieldHeight - spineHeight - 14) / 2);
  return {
    mobile,
    stacked,
    width,
    height,
    spineWidth,
    spineHeight,
    fontSize,
    captionWidth,
    fieldRight: 0,
    fieldBottom: height - fieldHeight,
    shelfY,
    scale: 1,
    pileX: 0,
    pileY: 0,
    cover: pose(x, y, size),
    disc: pose(x + size * (mobile ? 0.34 : 0.46), y, size * 0.96),
    discIn: pose(x + size * 0.02, y, size * 0.96),
    caption: { x: mobile ? 16 : 32, y: stacked ? header + (mobile ? 8 : 24) : fieldHeight - 32 - captionHeight },
    heading: { x: 32, y: fieldHeight - 112 },
    player: { x: mobile ? 16 : width - 32 - playerWidth, y: mobile ? fieldHeight - 40 : fieldHeight - (stacked ? 24 : 32) - 80, width: playerWidth }
  };
}
function recordInk(color) {
  const rgb = color.startsWith("#") ? color.slice(1).match(/.{2}/g)?.map((value) => parseInt(value, 16)) : color.match(/[\d.]+/g)?.slice(0, 3).map(Number);
  if (!rgb || rgb.length !== 3) return "#15130f";
  const linear = rgb.map((value) => value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return (luminance + 0.05) / 0.0565 >= 0.914 / (luminance + 0.05) ? "#15130f" : "#f4efe6";
}

// src/lib/Deadwax/RecordAudio.tsx
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ExternalLink, Pause, Play } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var spotifyAPI;
function loadSpotifyAPI() {
  if (spotifyAPI) return spotifyAPI;
  spotifyAPI = new Promise((resolve, reject) => {
    const host = window;
    const previous = host.onSpotifyIframeApiReady;
    const script = document.createElement("script");
    let settled = false;
    const restore = () => {
      window.clearTimeout(timeout);
      if (host.onSpotifyIframeApiReady === receive) host.onSpotifyIframeApiReady = previous;
    };
    const fail = () => {
      if (settled) return;
      settled = true;
      restore();
      script.remove();
      reject(new Error("Spotify is unavailable"));
    };
    const receive = (api) => {
      if (settled) return;
      settled = true;
      restore();
      resolve(api);
      previous?.(api);
    };
    const timeout = window.setTimeout(fail, 15e3);
    host.onSpotifyIframeApiReady = receive;
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch((error) => {
    spotifyAPI = void 0;
    throw error;
  });
  return spotifyAPI;
}
var RecordAudio = forwardRef(function RecordAudio2({ record, playing, onPlaying }, ref) {
  const mount = useRef(null);
  const controller = useRef(null);
  const audio = useRef(null);
  const current = useRef({ playing, onPlaying });
  const wantsPlayback = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    current.current = { playing, onPlaying };
  }, [playing, onPlaying]);
  useEffect(() => {
    const media = audio.current;
    return () => {
      media?.pause();
    };
  }, [record.audioSrc]);
  useEffect(() => {
    if (!attempt || record.audioSrc || !record.spotifyAlbumId || !mount.current) return;
    let active = true;
    let instance;
    let initialized = false;
    const container = mount.current;
    const placeholder = document.createElement("div");
    container.appendChild(placeholder);
    const fail = () => {
      if (!active) return;
      active = false;
      window.clearTimeout(readyTimeout);
      instance?.destroy();
      instance = void 0;
      controller.current = null;
      container.replaceChildren();
      wantsPlayback.current = false;
      setRequested(false);
      setReady(false);
      setError(true);
      current.current.onPlaying(false);
    };
    const readyTimeout = window.setTimeout(fail, 18e3);
    loadSpotifyAPI().then((api) => {
      if (!active) return;
      api.createController(placeholder, { uri: `spotify:album:${record.spotifyAlbumId}`, width: "100%", height: 80 }, (value) => {
        if (!active) {
          value.destroy();
          return;
        }
        controller.current = instance = value;
        value.addListener("ready", () => {
          if (!active) return;
          initialized = true;
          window.clearTimeout(readyTimeout);
          setReady(true);
          setError(false);
          if (wantsPlayback.current) value.resume();
        });
        value.addListener("playback_update", (event) => {
          if (!active || !initialized || event.data.isBuffering) return;
          const isPlaying = !event.data.isPaused;
          wantsPlayback.current = isPlaying;
          setRequested(isPlaying);
          current.current.onPlaying(isPlaying);
        });
      });
    }).catch(fail);
    return () => {
      active = false;
      window.clearTimeout(readyTimeout);
      instance?.destroy();
      instance = void 0;
      controller.current = null;
      container.replaceChildren();
    };
  }, [attempt, record.audioSrc, record.spotifyAlbumId]);
  const pause = () => {
    wantsPlayback.current = false;
    setRequested(false);
    audio.current?.pause();
    if (ready) controller.current?.pause();
  };
  const toggle = () => {
    if (audio.current) {
      setError(false);
      if (audio.current.paused) void audio.current.play().catch(() => {
        setError(true);
        current.current.onPlaying(false);
      });
      else audio.current.pause();
      return;
    }
    if (wantsPlayback.current || current.current.playing) {
      pause();
      return;
    }
    wantsPlayback.current = true;
    setRequested(true);
    if (controller.current && ready) controller.current.resume();
    else if (!attempt || error) {
      setError(false);
      setReady(false);
      setAttempt((value) => value + 1);
    }
  };
  useImperativeHandle(ref, () => ({ toggle, pause }));
  if (record.audioSrc) return /* @__PURE__ */ jsxs("div", { className: "dw-local-player", children: [
    /* @__PURE__ */ jsx("audio", { ref: audio, src: record.audioSrc, preload: "metadata", onLoadedMetadata: (event) => setDuration(event.currentTarget.duration), onTimeUpdate: (event) => setElapsed(event.currentTarget.currentTime), onPlay: () => onPlaying(true), onPause: () => onPlaying(false), onEnded: () => onPlaying(false), onError: () => {
      setError(true);
      onPlaying(false);
    } }),
    /* @__PURE__ */ jsx("img", { src: record.cover, alt: "" }),
    /* @__PURE__ */ jsxs("div", { className: "dw-track", children: [
      /* @__PURE__ */ jsx("strong", { children: record.title }),
      /* @__PURE__ */ jsx("span", { children: error ? "Audio unavailable" : record.artist }),
      /* @__PURE__ */ jsx("progress", { value: elapsed, max: duration || 1, "aria-label": "Playback progress" })
    ] }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: toggle, "aria-label": playing ? "Pause" : "Play", children: playing ? /* @__PURE__ */ jsx(Pause, { size: 20, fill: "currentColor" }) : /* @__PURE__ */ jsx(Play, { size: 20, fill: "currentColor" }) })
  ] });
  if (!record.spotifyAlbumId) return null;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { ref: mount, className: "dw-spotify", "data-ready": ready }),
    !ready && /* @__PURE__ */ jsxs("div", { className: "dw-local-player dw-spotify-placeholder", children: [
      /* @__PURE__ */ jsx("img", { src: record.cover, alt: "" }),
      /* @__PURE__ */ jsxs("div", { className: "dw-track", children: [
        /* @__PURE__ */ jsx("strong", { children: record.title }),
        /* @__PURE__ */ jsx("span", { role: "status", children: error ? "Spotify unavailable" : attempt ? requested ? "Connecting to Spotify" : "Playback canceled" : record.artist }),
        error && /* @__PURE__ */ jsxs("a", { href: `https://open.spotify.com/album/${record.spotifyAlbumId}`, target: "_blank", rel: "noreferrer", children: [
          "Open album ",
          /* @__PURE__ */ jsx(ExternalLink, { size: 10 })
        ] })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: toggle, "aria-label": error ? "Retry Spotify" : requested ? "Cancel playback" : "Play", children: requested ? /* @__PURE__ */ jsx(Pause, { size: 20, fill: "currentColor" }) : /* @__PURE__ */ jsx(Play, { size: 20, fill: "currentColor" }) })
    ] })
  ] });
});
var RecordAudio_default = RecordAudio;

// src/lib/Deadwax/Deadwax.tsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
gsap.registerPlugin(CustomEase);
var slideEase = CustomEase.create("", ".16,1,.3,1");
var turnEase = CustomEase.create("", ".65,0,.25,1");
var liftEase = CustomEase.create("", ".3,0,.2,1");
function SpineLabel({ record }) {
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx2("i", { className: "dw-spine-wear" }),
    /* @__PURE__ */ jsxs2("span", { className: "dw-spine-type", children: [
      /* @__PURE__ */ jsx2("strong", { children: record.title }),
      /* @__PURE__ */ jsx2("em", { children: record.artist })
    ] }),
    /* @__PURE__ */ jsx2("i", { className: "dw-spine-mark" })
  ] });
}
function Sleeve({ record }) {
  if (!record) return null;
  const style = { "--dw-book-color": record.color, "--dw-book-ink": record.textColor ?? recordInk(record.color) };
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx2("div", { className: "dw-cover-shadow" }),
    /* @__PURE__ */ jsx2("div", { className: "dw-cover-back", style }),
    /* @__PURE__ */ jsx2("div", { className: "dw-cover-edge dw-cover-top", style }),
    /* @__PURE__ */ jsx2("div", { className: "dw-cover-edge dw-cover-bottom", style }),
    ["left", "right"].map((side) => /* @__PURE__ */ jsx2("div", { className: `dw-cover-side dw-cover-${side}`, style, children: /* @__PURE__ */ jsx2("div", { className: "dw-spine dw-mini-spine", children: /* @__PURE__ */ jsx2(SpineLabel, { record }) }) }, side)),
    /* @__PURE__ */ jsxs2("div", { className: "dw-cover-front", style: { backgroundColor: record.color }, children: [
      /* @__PURE__ */ jsxs2("div", { className: "dw-cover-placeholder", children: [
        /* @__PURE__ */ jsx2("strong", { children: record.title }),
        /* @__PURE__ */ jsx2("span", { children: record.artist })
      ] }),
      /* @__PURE__ */ jsx2("img", { src: record.cover, alt: `${record.title} \u2014 ${record.artist}`, draggable: false, decoding: "async", onLoad: (event) => {
        event.currentTarget.style.opacity = "1";
      }, onError: (event) => {
        event.currentTarget.style.opacity = "0";
      } })
    ] })
  ] });
}
function Deadwax({ records, brand = "LEIBOX", status = "Records \xB7 Listening room", defaultSelectedId, defaultView = "shelf", showPlayer = true, reducedMotion, className = "", style, onSelect, onViewChange, onPlaybackChange }) {
  const panelId = useId();
  const labelPathId = `${useId().replaceAll(":", "")}-label`;
  const initialRecord = records.find((record) => record.id === defaultSelectedId) ?? records[0];
  const [selectedId, setSelectedId] = useState2(initialRecord?.id);
  const [view, setView] = useState2(defaultView);
  const [slots, setSlots] = useState2([initialRecord, initialRecord]);
  const [playing, setPlaying] = useState2(false);
  const currentSelection = useRef2(initialRecord?.id);
  const currentView = useRef2(defaultView);
  const selected = records.find((record) => record.id === selectedId) ?? records[0];
  const root = useRef2(null);
  const caption = useRef2(null);
  const field = useRef2(null);
  const heading = useRef2(null);
  const player = useRef2(null);
  const plank = useRef2(null);
  const covers = useRef2([]);
  const spines = useRef2([]);
  const disc = useRef2(null);
  const discFace = useRef2(null);
  const arm = useRef2(null);
  const cursor = useRef2(null);
  const audio = useRef2(null);
  const engine = useRef2(null);
  const callbacks = useRef2({ onSelect, onViewChange, onPlaybackChange });
  const drag = useRef2(null);
  const ignoreClick = useRef2(false);
  useEffect2(() => {
    callbacks.current = { onSelect, onViewChange, onPlaybackChange };
  }, [onSelect, onViewChange, onPlaybackChange]);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !records.length) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedMotion ?? motion.matches;
    let active = Math.max(0, records.findIndex((record) => record.id === currentSelection.current));
    let mode = currentView.current;
    let layer = 0;
    let returning = -1;
    let hovered = -1;
    let busy = false;
    let queued = -1;
    let disposed = false;
    let offset = 0;
    let scrollTarget = 0;
    let resizeFrame = 0;
    let selection;
    let movement;
    let scrollTween;
    const scrollProxy = { value: 0 };
    const rotation = { speed: 0, angle: 0 };
    let isPlaying = false;
    let layout = getDeadwaxLayout(element.clientWidth, element.clientHeight, mode, records.length, 88);
    const coverState = [{ ...layout.cover, alpha: 1 }, { ...layout.cover, alpha: 0 }];
    const context = gsap.context(() => {
    }, element);
    const animate = (run) => context.add(run);
    const duration = (value) => reduced ? 0 : value;
    const coverPose = (pose) => ({ x: pose.x, y: pose.y, scale: pose.size / 100, rotationY: pose.rotationY, rotation: pose.rotation });
    const renderCover = (slot) => {
      const node = covers.current[slot];
      if (!node) return;
      const pose = coverState[slot];
      node.style.transform = `translate(${pose.x - 50}px,${pose.y - 50}px) perspective(${Math.max(900, pose.size * 6)}px) scale(${pose.size / 100}) rotateZ(${pose.rotation}deg) rotateY(${pose.rotationY}deg)`;
      node.style.opacity = String(pose.alpha);
      node.style.visibility = pose.alpha < 0.02 ? "hidden" : "";
    };
    const setData = (name, value) => {
      element.dataset[name] = value;
    };
    const bookStyle = () => {
      const vars = {
        "--dw-sw": `${layout.spineWidth}px`,
        "--dw-sh": `${layout.spineHeight}px`,
        "--dw-font": `${layout.fontSize}px`,
        "--dw-cap-width": `${layout.captionWidth}px`,
        "--dw-spine-font": `${layout.spineWidth * 0.48 < 10 ? 8 : layout.spineWidth * 0.48 < 14 ? 12 : 16}px`,
        "--dw-artist-font": `${layout.spineWidth * 0.34 < 10 ? 8 : 12}px`,
        "--dw-thickness": `${layout.spineWidth * 100 / layout.spineHeight}px`,
        "--dw-book-scale": String(100 / layout.spineHeight)
      };
      Object.entries(vars).forEach(([name, value]) => element.style.setProperty(name, value));
    };
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (width < 810 && mode === "pile") {
        mode = "shelf";
        currentView.current = mode;
        setView(mode);
        callbacks.current.onViewChange?.(mode);
      }
      layout = getDeadwaxLayout(width, height, mode, records.length, caption.current?.offsetHeight ?? 88);
      bookStyle();
      layout = getDeadwaxLayout(width, height, mode, records.length, caption.current?.offsetHeight ?? 88);
      setData("mobile", String(layout.mobile));
      setData("view", mode);
    };
    const spinePose = (index) => {
      const rank = index < active ? index : index - 1;
      const total = Math.max(0, records.length - 1) * (layout.spineWidth + 3);
      const along = rank * (layout.spineWidth + 3) + layout.spineWidth / 2;
      const hover2 = index === hovered ? 1 : 0;
      if (mode === "pile") return {
        x: layout.pileX + layout.spineHeight * layout.scale / 2 - hover2 * 14,
        y: layout.pileY + along * layout.scale - offset,
        rotation: 90,
        scale: layout.scale
      };
      const wrapped = total > layout.width ? ((along - offset + total / 2) % total + total) % total : along;
      return { x: (layout.width - total) / 2 + wrapped, y: layout.shelfY + layout.spineHeight / 2 - hover2 * 10, rotation: 0, scale: 1 };
    };
    const placeSpines = (smooth = false) => {
      spines.current.forEach((spine, index) => {
        if (!spine) return;
        const visible = index !== active && index !== returning;
        const props = { ...spinePose(index), autoAlpha: visible ? 1 : 0 };
        if (smooth) gsap.to(spine, { ...props, duration: duration(0.7), ease: "power3.out", overwrite: true });
        else gsap.set(spine, props);
      });
    };
    const positionArm = (immediate = false) => {
      const radius = layout.disc.size / 2;
      const x = layout.disc.x + radius * 1.02;
      const y = layout.disc.y - radius * 0.82;
      const endX = isPlaying ? layout.disc.x + radius * 0.93 * Math.cos(-Math.PI / 2 + 0.9) : x + radius * 0.16;
      const endY = isPlaying ? layout.disc.y + radius * 0.93 * Math.sin(-Math.PI / 2 + 0.9) : y + radius * 0.95;
      gsap.to(arm.current, { x, y: y - 3, width: Math.hypot(endX - x, endY - y), rotation: Math.atan2(endY - y, endX - x) * 180 / Math.PI, duration: immediate ? 0 : duration(0.65), ease: "power2.inOut", overwrite: true });
    };
    const applyColor = () => {
      const record = records[active];
      gsap.to(element, { "--dw-field": record.color, "--dw-on": record.textColor ?? recordInk(record.color), duration: duration(1.1), ease: "power3.out", overwrite: "auto" });
    };
    const arrange = (smooth = false) => {
      measure();
      movement?.kill();
      movement = gsap.timeline();
      const time = smooth ? duration(0.9) : 0;
      movement.to(field.current, { clipPath: `inset(0px ${layout.fieldRight}px ${layout.fieldBottom}px 0px)`, duration: time, ease: "power3.out" }, 0).to(coverState[layer], { ...layout.cover, duration: time, ease: "power3.out", onUpdate: () => renderCover(layer) }, 0).to(disc.current, { ...coverPose(layout.disc), autoAlpha: 1, duration: time, ease: "power3.out" }, 0).to(caption.current, { ...layout.caption, duration: time, ease: "power3.out" }, 0).to(heading.current, { ...layout.heading, autoAlpha: mode === "pile" ? 1 : 0, duration: time, ease: "power3.out" }, 0).to(player.current, { x: layout.player.x, y: layout.player.y, width: layout.player.width, duration: time, ease: "power3.out" }, 0).to(plank.current, { x: 0, y: layout.shelfY + layout.spineHeight, width: layout.width, autoAlpha: mode === "shelf" ? 1 : 0, duration: time, ease: "power3.out" }, 0);
      placeSpines(smooth);
      positionArm(!smooth);
    };
    const tick = (_time, delta) => {
      rotation.angle = (rotation.angle + rotation.speed * Math.min(delta, 50) / 1e3) % 360;
      gsap.set(discFace.current, { rotation: rotation.angle });
    };
    const playback = (value) => animate(() => {
      isPlaying = value;
      positionArm();
      gsap.killTweensOf(rotation);
      if (reduced) {
        gsap.ticker.remove(tick);
        return;
      }
      gsap.ticker.add(tick);
      gsap.to(rotation, { speed: value ? 200 : 0, duration: value ? 1.1 : 1.4, ease: "power2.out", onComplete: () => {
        if (!value) gsap.ticker.remove(tick);
      } });
    });
    const pause = () => {
      audio.current?.pause();
      setPlaying(false);
      playback(false);
    };
    const select = (index) => animate(() => {
      if (index < 0 || index >= records.length || index === active || disposed) return;
      if (busy) {
        queued = index;
        return;
      }
      if (reduced) {
        pause();
        active = index;
        currentSelection.current = records[index].id;
        if (element.getRootNode().activeElement === spines.current[index]) element.focus({ preventScroll: true });
        flushSync(() => {
          setSelectedId(records[index].id);
          setSlots((previous) => previous.map((record, slot) => slot === layer ? records[index] : record));
        });
        setData("selected", records[index].id);
        applyColor();
        arrange();
        callbacks.current.onSelect?.(records[index]);
        return;
      }
      busy = true;
      setData("busy", "true");
      const artwork = new Image();
      artwork.src = records[index].cover;
      pause();
      movement?.kill();
      scrollTween?.kill();
      gsap.killTweensOf(spines.current.filter(Boolean));
      const from = active;
      const incoming = spines.current[index];
      const incomingPose = spinePose(index);
      const lifted = mode === "shelf" ? { ...incomingPose, y: incomingPose.y - layout.spineHeight * 0.42 } : { ...incomingPose, x: incomingPose.x - layout.spineHeight * layout.scale * 0.3 };
      const oldLayer = layer;
      const nextLayer = 1 - layer;
      selection = gsap.timeline({ onComplete: () => {
        busy = false;
        returning = -1;
        setData("busy", "false");
        coverState[oldLayer].alpha = 0;
        renderCover(oldLayer);
        placeSpines();
        const next = queued;
        queued = -1;
        if (next >= 0 && next !== active) select(next);
      } });
      selection.to(incoming, { ...lifted, duration: duration(0.52), ease: liftEase }, 0).to(disc.current, { ...coverPose(layout.discIn), duration: duration(0.56), ease: turnEase }, 0).call(() => {
        active = index;
        currentSelection.current = records[index].id;
        returning = from;
        layer = nextLayer;
        if (element.getRootNode().activeElement === incoming) element.focus({ preventScroll: true });
        flushSync(() => {
          setSelectedId(records[index].id);
          setSlots((previous) => previous.map((record, slot) => slot === nextLayer ? records[index] : record));
        });
        setData("selected", records[index].id);
        measure();
        applyColor();
        gsap.set(incoming, { autoAlpha: 0 });
        gsap.set(disc.current, { ...coverPose(layout.discIn), autoAlpha: 0 });
        Object.assign(coverState[nextLayer], { x: lifted.x, y: lifted.y, size: layout.spineHeight * layout.scale, rotationY: -90, rotation: mode === "pile" ? 90 : 0, alpha: 1 });
        covers.current[nextLayer].style.zIndex = "7";
        covers.current[oldLayer].style.zIndex = "6";
        renderCover(nextLayer);
        placeSpines(true);
        gsap.to(caption.current, { ...layout.caption, duration: duration(0.65), ease: "power3.out" });
        gsap.fromTo(caption.current.querySelectorAll("[data-caption-line] > span"), { yPercent: index > from ? 105 : -105 }, { yPercent: 0, duration: duration(0.65), ease: "power3.out" });
        callbacks.current.onSelect?.(records[index]);
      }, [], duration(0.56)).to(coverState[nextLayer], { x: () => layout.cover.x, y: () => layout.cover.y, size: () => layout.cover.size, rotationY: 0, rotation: () => layout.cover.rotation, duration: duration(0.98), ease: slideEase, onUpdate: () => renderCover(nextLayer) }, duration(0.62)).to(coverState[oldLayer], { x: () => spinePose(from).x, y: () => spinePose(from).y - (mode === "shelf" ? layout.spineHeight * 0.42 : 0), size: () => layout.spineHeight * layout.scale, rotationY: 90, rotation: () => mode === "pile" ? 90 : 0, duration: duration(0.76), ease: turnEase, onUpdate: () => renderCover(oldLayer) }, duration(0.56)).to(coverState[oldLayer], { y: () => spinePose(from).y, duration: duration(0.32), ease: "power3.out", onUpdate: () => renderCover(oldLayer) }, duration(1.32)).set(coverState[oldLayer], { alpha: 0, onUpdate: () => renderCover(oldLayer) }, duration(1.64)).call(() => {
        gsap.set(disc.current, { ...coverPose(layout.discIn), autoAlpha: 1 });
      }, [], duration(1.6)).call(() => {
        returning = -1;
        placeSpines();
      }, [], duration(1.64)).to(disc.current, { x: () => layout.disc.x, y: () => layout.disc.y, scale: () => layout.disc.size / 100, duration: duration(0.82), ease: slideEase }, duration(1.6)).to(rotation, { angle: "-=70", duration: duration(0.82), ease: slideEase, onUpdate: () => {
        gsap.set(discFace.current, { rotation: rotation.angle });
      } }, duration(1.6));
    });
    const changeView = (next) => animate(() => {
      if (next === mode || next === "pile" && element.clientWidth < 810) return;
      queued = -1;
      selection?.progress(1);
      mode = next;
      currentView.current = next;
      offset = scrollTarget = scrollProxy.value = 0;
      scrollTween?.kill();
      setView(next);
      arrange(true);
      callbacks.current.onViewChange?.(next);
    });
    const browse = (delta, immediate = false) => animate(() => {
      if (busy || records.length < 2) return;
      const total = (records.length - 1) * (layout.spineWidth + 3);
      if (mode === "pile") scrollTarget = Math.max(0, Math.min(Math.max(0, total * layout.scale - (layout.height - layout.pileY - 40)), scrollTarget + delta));
      else if (total > layout.width) scrollTarget += delta;
      else return;
      scrollTween?.kill();
      scrollTween = gsap.to(scrollProxy, { value: scrollTarget, duration: duration(immediate ? 0.16 : 0.65), ease: "power3.out", onUpdate: () => {
        offset = scrollProxy.value;
        placeSpines();
      } });
    });
    const hover = (index) => animate(() => {
      const previous = hovered;
      hovered = index;
      if (busy) return;
      [previous, index].forEach((value) => {
        if (value < 0 || value === active || !spines.current[value]) return;
        gsap.to(spines.current[value], { ...spinePose(value), duration: duration(0.25), ease: "power2.out", overwrite: "auto" });
      });
    });
    engine.current = { select, step: (direction) => select((active + direction + records.length) % records.length), view: changeView, scroll: browse, hover, playback };
    const resize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => animate(() => {
        queued = -1;
        selection?.progress(1);
        arrange();
      }));
    };
    const wheel = (event) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-dw-browse]")) return;
      const total = (records.length - 1) * (layout.spineWidth + 3);
      if (mode === "shelf" && total <= layout.width) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? layout.height : 1;
      browse((Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit * (mode === "pile" ? 0.6 : 0.9));
    };
    const motionChange = () => {
      reduced = reducedMotion ?? motion.matches;
      queued = -1;
      selection?.progress(1);
      scrollTween?.progress(1);
      playback(isPlaying);
      animate(() => arrange());
    };
    animate(() => {
      setSelectedId(records[active].id);
      currentSelection.current = records[active].id;
      setSlots([records[active], records[active]]);
      setPlaying(false);
      setView(mode);
      gsap.set([disc.current, ...spines.current].filter(Boolean), { xPercent: -50, yPercent: -50, transformOrigin: "50% 50%" });
      renderCover(0);
      renderCover(1);
      gsap.set(element, { "--dw-field": records[active].color, "--dw-on": records[active].textColor ?? recordInk(records[active].color) });
      setData("selected", records[active].id);
      setData("busy", "false");
      arrange();
      setData("ready", "true");
    });
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    void document.fonts.ready.then(() => {
      if (!disposed) resize();
    });
    element.addEventListener("wheel", wheel, { passive: false });
    motion.addEventListener("change", motionChange);
    return () => {
      disposed = true;
      queued = -1;
      observer.disconnect();
      cancelAnimationFrame(resizeFrame);
      motion.removeEventListener("change", motionChange);
      element.removeEventListener("wheel", wheel);
      gsap.ticker.remove(tick);
      context.revert();
      engine.current = null;
    };
  }, [records, defaultSelectedId, defaultView, reducedMotion]);
  useEffect2(() => {
    engine.current?.playback(playing);
  }, [playing]);
  const pointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.pointerType === "mouse" && cursor.current) {
      event.currentTarget.dataset.pointer = "true";
      cursor.current.style.transform = `translate(${event.clientX - bounds.left}px, ${event.clientY - bounds.top}px)`;
      const target = event.target;
      cursor.current.dataset.over = target.closest(".dw-disc,.dw-cover") ? "disc" : target.closest(".dw-spine") ? "spine" : "";
      cursor.current.dataset.paper = String(view === "pile" ? event.clientX - bounds.left > bounds.width * 0.66 : event.clientY - bounds.top > bounds.height * 0.58);
    }
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) <= 6) return;
    gesture.moved = true;
    ignoreClick.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    engine.current?.scroll(view === "shelf" ? -dx : -dy, true);
    gesture.x = event.clientX;
    gesture.y = event.clientY;
  };
  const endDrag = (event) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const keyDown = (event) => {
    if (event.target.closest(".dw-views,.dw-player") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      engine.current?.step(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      engine.current?.step(-1);
    } else if (event.key.toLowerCase() === "v") {
      event.preventDefault();
      engine.current?.view(view === "shelf" ? "pile" : "shelf");
    } else if (event.key === " " && event.target === root.current) {
      event.preventDefault();
      audio.current?.toggle();
    }
  };
  const playbackChange = (value) => {
    setPlaying(value);
    if (selected) callbacks.current.onPlaybackChange?.(value, selected);
  };
  const hasAudio = showPlayer && Boolean(selected?.spotifyAlbumId || selected?.audioSrc);
  if (!selected) return /* @__PURE__ */ jsx2("section", { className: `dw-root dw-empty ${className}`, style, "aria-label": brand, children: /* @__PURE__ */ jsx2("p", { children: "No records yet" }) });
  return /* @__PURE__ */ jsxs2(
    "section",
    {
      ref: root,
      className: `dw-root ${className}`,
      style,
      "data-view": view,
      "data-playing": playing,
      "data-reduced-motion": reducedMotion,
      tabIndex: 0,
      role: "group",
      "aria-label": `${brand} record collection`,
      "aria-keyshortcuts": "ArrowLeft ArrowRight Space V",
      onKeyDown: keyDown,
      onPointerMove: pointerMove,
      onPointerDown: (event) => {
        if (!event.isPrimary || event.button !== 0 || !event.target.closest("[data-dw-browse]")) return;
        ignoreClick.current = false;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onPointerLeave: () => {
        if (root.current) root.current.dataset.pointer = "false";
        engine.current?.hover(-1);
      },
      children: [
        /* @__PURE__ */ jsx2("div", { ref: field, className: "dw-field" }),
        /* @__PURE__ */ jsxs2("header", { className: "dw-header", children: [
          /* @__PURE__ */ jsx2("span", { className: "dw-brand", children: brand }),
          /* @__PURE__ */ jsxs2("div", { className: "dw-views", role: "tablist", "aria-label": "Collection view", children: [
            ["shelf", "pile"].map((mode) => /* @__PURE__ */ jsx2("button", { type: "button", role: "tab", id: `${panelId}-${mode}`, "aria-controls": panelId, "aria-selected": view === mode, tabIndex: view === mode ? 0 : -1, onClick: () => engine.current?.view(mode), onKeyDown: (event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? "shelf" : event.key === "End" ? "pile" : view === "shelf" ? "pile" : "shelf";
              engine.current?.view(next);
              root.current?.querySelector(`[id="${panelId}-${next}"]`)?.focus();
            }, children: mode === "shelf" ? "Shelf" : "Pile" }, mode)),
            /* @__PURE__ */ jsx2("i", { className: "dw-view-indicator", "aria-hidden": "true" })
          ] }),
          status && /* @__PURE__ */ jsx2("span", { className: "dw-status", children: status })
        ] }),
        /* @__PURE__ */ jsxs2("div", { className: "dw-stage", id: panelId, role: "tabpanel", "aria-labelledby": `${panelId}-${view}`, children: [
          /* @__PURE__ */ jsxs2("h2", { ref: heading, className: "dw-heading", children: [
            "Pull one",
            /* @__PURE__ */ jsx2("br", {}),
            "from the pile."
          ] }),
          /* @__PURE__ */ jsxs2("div", { ref: caption, className: "dw-caption", "aria-live": "polite", "aria-atomic": "true", children: [
            /* @__PURE__ */ jsx2("div", { className: "dw-artist", "data-caption-line": true, children: /* @__PURE__ */ jsx2("span", { children: selected.artist }) }),
            /* @__PURE__ */ jsx2("div", { className: "dw-title", "data-caption-line": true, children: /* @__PURE__ */ jsx2("span", { children: selected.title }) }),
            /* @__PURE__ */ jsxs2("div", { className: "dw-meta", children: [
              /* @__PURE__ */ jsx2("div", { "data-caption-line": true, children: /* @__PURE__ */ jsx2("span", { children: selected.meta }) }),
              /* @__PURE__ */ jsx2("div", { "data-caption-line": true, children: /* @__PURE__ */ jsx2("span", { children: selected.price }) })
            ] })
          ] }),
          /* @__PURE__ */ jsx2("div", { className: "dw-records", role: "group", "aria-label": "Browse records", "data-dw-browse": true, children: records.map((record, index) => /* @__PURE__ */ jsx2(
            "button",
            {
              ref: (node) => {
                spines.current[index] = node;
              },
              type: "button",
              className: "dw-spine",
              "data-record-index": index,
              "data-dw-browse": true,
              "aria-label": `${record.title} \u2014 ${record.artist}${record.meta ? `, ${record.meta}` : ""}${record.price ? `, ${record.price}` : ""}`,
              "aria-pressed": selected.id === record.id,
              tabIndex: index === (selected.id === records[0].id ? 1 : 0) ? 0 : -1,
              style: { "--dw-book-color": record.color, "--dw-book-ink": record.textColor ?? recordInk(record.color) },
              onPointerEnter: (event) => {
                if (event.pointerType === "mouse") engine.current?.hover(index);
              },
              onPointerLeave: () => engine.current?.hover(-1),
              onClick: (event) => {
                if (!ignoreClick.current || event.detail === 0) engine.current?.select(index);
              },
              children: /* @__PURE__ */ jsx2(SpineLabel, { record })
            },
            record.id
          )) }),
          /* @__PURE__ */ jsx2("div", { ref: plank, className: "dw-plank" }),
          /* @__PURE__ */ jsxs2("button", { ref: disc, type: "button", className: "dw-disc", "aria-label": hasAudio ? playing ? "Lift the needle" : "Drop the needle" : `${selected.title} record`, "aria-pressed": playing, disabled: !hasAudio, onClick: () => audio.current?.toggle(), children: [
            /* @__PURE__ */ jsx2("div", { ref: discFace, className: "dw-vinyl", children: /* @__PURE__ */ jsx2("div", { className: "dw-label", children: /* @__PURE__ */ jsxs2("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsx2("path", { id: labelPathId, d: "M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" }) }),
              /* @__PURE__ */ jsx2("circle", { cx: "50", cy: "50", r: "50", fill: "var(--dw-field)" }),
              /* @__PURE__ */ jsx2("text", { className: "dw-label-title", children: /* @__PURE__ */ jsx2("textPath", { href: `#${labelPathId}`, startOffset: "25%", textAnchor: "middle", children: selected.title.toUpperCase() }) }),
              /* @__PURE__ */ jsx2("text", { x: "50", y: "50", textAnchor: "middle", className: "dw-label-brand", children: brand }),
              /* @__PURE__ */ jsxs2("text", { x: "50", y: "59", textAnchor: "middle", className: "dw-label-artist", children: [
                selected.artist.toUpperCase(),
                " \xB7 33\u2153"
              ] }),
              /* @__PURE__ */ jsx2("circle", { cx: "50", cy: "50", r: "0.7", fill: "currentColor" })
            ] }) }) }),
            /* @__PURE__ */ jsx2("i", { className: "dw-disc-sheen" })
          ] }),
          [0, 1].map((slot) => /* @__PURE__ */ jsx2("button", { ref: (node) => {
            covers.current[slot] = node;
          }, type: "button", className: "dw-cover", tabIndex: -1, "aria-hidden": "true", onClick: () => audio.current?.toggle(), children: /* @__PURE__ */ jsx2(Sleeve, { record: slots[slot] }, slots[slot]?.id) }, slot)),
          /* @__PURE__ */ jsxs2("div", { ref: arm, className: "dw-arm", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsx2("i", {}),
            /* @__PURE__ */ jsx2("b", {})
          ] }),
          /* @__PURE__ */ jsx2("div", { ref: player, className: "dw-player", children: hasAudio && /* @__PURE__ */ jsx2(RecordAudio_default, { ref: audio, record: selected, playing, onPlaying: playbackChange }, selected.id) })
        ] }),
        /* @__PURE__ */ jsx2("div", { className: "dw-grain", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxs2("div", { ref: cursor, className: "dw-cursor", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx2("i", {}),
          /* @__PURE__ */ jsx2("b", {}),
          /* @__PURE__ */ jsx2("span", { children: playing ? "LIFT" : "DROP" })
        ] })
      ]
    }
  );
}

// src/lib/Deadwax/demoRecords.ts
var deadwaxRecords = [
  {
    "id": "5zi7WsKlIiUXv09tbGLKsE",
    "title": "IGOR",
    "artist": "Tyler, The Creator",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC30",
    "cover": "https://i.scdn.co/image/ab67616d0000b27330a635de2bb0caa4e26f6abb",
    "color": "rgb(228, 166, 185)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "5zi7WsKlIiUXv09tbGLKsE"
  },
  {
    "id": "5vkqYmiPBYLaalcmjujWxK",
    "title": "In Rainbows",
    "artist": "Radiohead",
    "meta": "NM \xB7 LP",
    "price": "\u20AC24",
    "cover": "https://i.scdn.co/image/ab67616d0000b273de3c04b5fc750b68899b20a9",
    "color": "rgb(158, 92, 47)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "5vkqYmiPBYLaalcmjujWxK"
  },
  {
    "id": "3RQQmkQEvNCY4prGKE6oc5",
    "title": "Un Verano Sin Ti",
    "artist": "Bad Bunny",
    "meta": "VG \xB7 2LP",
    "price": "\u20AC43",
    "cover": "https://i.scdn.co/image/ab67616d0000b27349d694203245f241a1bcaa72",
    "color": "rgb(230, 114, 35)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "3RQQmkQEvNCY4prGKE6oc5"
  },
  {
    "id": "4eLPsYPBmXABThSJ821sqY",
    "title": "DAMN.",
    "artist": "Kendrick Lamar",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC45",
    "cover": "https://i.scdn.co/image/ab67616d0000b2738b52c6b9bc4e43d873869699",
    "color": "rgb(148, 48, 57)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4eLPsYPBmXABThSJ821sqY"
  },
  {
    "id": "3mH6qwIy9crq0I9YQbOuDf",
    "title": "Blonde",
    "artist": "Frank Ocean",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC32",
    "cover": "https://i.scdn.co/image/ab67616d0000b273c5649add07ed3720be9d5526",
    "color": "rgb(113, 76, 62)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "3mH6qwIy9crq0I9YQbOuDf"
  },
  {
    "id": "0bUTHlWbkSQysoM3VsWldT",
    "title": "Demon Days",
    "artist": "Gorillaz",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC32",
    "cover": "https://i.scdn.co/image/ab67616d0000b273622aefd794f6fe4d8e714358",
    "color": "rgb(51, 51, 52)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "0bUTHlWbkSQysoM3VsWldT"
  },
  {
    "id": "4yP0hdKOZPNshxUOjY0cZj",
    "title": "After Hours",
    "artist": "The Weeknd",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC45",
    "cover": "https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36",
    "color": "rgb(87, 55, 33)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4yP0hdKOZPNshxUOjY0cZj"
  },
  {
    "id": "07w0rG5TETcyihsEIZR3qG",
    "title": "SOS",
    "artist": "SZA",
    "meta": "VG \xB7 2LP",
    "price": "\u20AC43",
    "cover": "https://i.scdn.co/image/ab67616d0000b273bc18bdade69ec5ef0bb25b17",
    "color": "rgb(25, 58, 87)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "07w0rG5TETcyihsEIZR3qG"
  },
  {
    "id": "1bt6q2SruMsBtcerNVtpZB",
    "title": "Rumours",
    "artist": "Fleetwood Mac",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC33",
    "cover": "https://i.scdn.co/image/ab67616d0000b27357df7ce0eac715cf70e519a7",
    "color": "rgb(225, 223, 208)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "1bt6q2SruMsBtcerNVtpZB"
  },
  {
    "id": "4LH4d3cOWNNsVw41Gqt2kv",
    "title": "The Dark Side of the Moon",
    "artist": "Pink Floyd",
    "meta": "NM \xB7 LP",
    "price": "\u20AC25",
    "cover": "https://i.scdn.co/image/ab67616d0000b273db216ca805faf5fe35df4ee6",
    "color": "rgb(117, 75, 36)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4LH4d3cOWNNsVw41Gqt2kv"
  },
  {
    "id": "2noRn2Aes5aoNVsU6iWThc",
    "title": "Discovery",
    "artist": "Daft Punk",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC40",
    "cover": "https://i.scdn.co/image/ab67616d0000b2731e81bff9807a9e629fce5ade",
    "color": "rgb(49, 47, 44)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2noRn2Aes5aoNVsU6iWThc"
  },
  {
    "id": "79dL7FLiJFOO0EoehUHQBv",
    "title": "Currents",
    "artist": "Tame Impala",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC35",
    "cover": "https://i.scdn.co/image/ab67616d0000b2739e1cfc756886ac782e363d79",
    "color": "rgb(94, 67, 87)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "79dL7FLiJFOO0EoehUHQBv"
  },
  {
    "id": "206GTDefY2qRMQxYXmfb0a",
    "title": "Moon Safari",
    "artist": "Air",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC26",
    "cover": "https://i.scdn.co/image/ab67616d0000b2737f4dc15877a3c43f611a2709",
    "color": "rgb(186, 166, 130)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "206GTDefY2qRMQxYXmfb0a"
  },
  {
    "id": "0S0KGZnfBGSIssfF54WSJh",
    "title": "When We All Fall Asleep",
    "artist": "Billie Eilish",
    "meta": "NM \xB7 LP",
    "price": "\u20AC24",
    "cover": "https://i.scdn.co/image/ab67616d0000b27350a3147b4edd7701a876c6ce",
    "color": "rgb(63, 57, 52)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "0S0KGZnfBGSIssfF54WSJh"
  },
  {
    "id": "5wtE5aLX5r7jOosmPhJhhk",
    "title": "Swimming",
    "artist": "Mac Miller",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC39",
    "cover": "https://i.scdn.co/image/ab67616d0000b273175c577a61aa13d4fb4b6534",
    "color": "rgb(161, 137, 137)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "5wtE5aLX5r7jOosmPhJhhk"
  },
  {
    "id": "78bpIziExqiI9qztvNFlQu",
    "title": "AM",
    "artist": "Arctic Monkeys",
    "meta": "NM \xB7 LP",
    "price": "\u20AC24",
    "cover": "https://i.scdn.co/image/ab67616d0000b2734ae1c4c5c45aabe565499163",
    "color": "rgb(14, 21, 22)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "78bpIziExqiI9qztvNFlQu"
  },
  {
    "id": "6PBZN8cbwkqm1ERj2BGXJ1",
    "title": "good kid, m.A.A.d city",
    "artist": "Kendrick Lamar",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC38",
    "cover": "https://i.scdn.co/image/ab67616d0000b273d28d2ebdedb220e479743797",
    "color": "rgb(132, 130, 96)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "6PBZN8cbwkqm1ERj2BGXJ1"
  },
  {
    "id": "4m2880jivSbbyEGAKfITCa",
    "title": "Random Access Memories",
    "artist": "Daft Punk",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC42",
    "cover": "https://i.scdn.co/image/ab67616d0000b2739b9b36b0e22870b9f542d937",
    "color": "rgb(120, 108, 80)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4m2880jivSbbyEGAKfITCa"
  },
  {
    "id": "2guirTSEqLizK7j9i1MTTZ",
    "title": "Nevermind",
    "artist": "Nirvana",
    "meta": "NM \xB7 LP",
    "price": "\u20AC25",
    "cover": "https://i.scdn.co/image/ab67616d0000b273e175a19e530c898d167d39bf",
    "color": "rgb(7, 116, 166)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2guirTSEqLizK7j9i1MTTZ"
  },
  {
    "id": "0ETFjACtuP2ADo6LFhL6HN",
    "title": "Abbey Road",
    "artist": "The Beatles",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC33",
    "cover": "https://i.scdn.co/image/ab67616d0000b273dc30583ba717007b00cceb25",
    "color": "rgb(83, 111, 118)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "0ETFjACtuP2ADo6LFhL6HN"
  },
  {
    "id": "2ANVost0y2y52ema1E9xAZ",
    "title": "Thriller",
    "artist": "Michael Jackson",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC30",
    "cover": "https://i.scdn.co/image/ab67616d0000b27332a7d87248d1b75463483df5",
    "color": "rgb(123, 100, 82)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2ANVost0y2y52ema1E9xAZ"
  },
  {
    "id": "6dVIqQ8qmQ5GBnJ9shOYGE",
    "title": "OK Computer",
    "artist": "Radiohead",
    "meta": "VG \xB7 LP",
    "price": "\u20AC28",
    "cover": "https://i.scdn.co/image/ab67616d0000b273c8b444df094279e70d0ed856",
    "color": "rgb(128, 170, 192)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "6dVIqQ8qmQ5GBnJ9shOYGE"
  },
  {
    "id": "1weenld61qoidwYuZ1GESA",
    "title": "Kind of Blue",
    "artist": "Miles Davis",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC33",
    "cover": "https://i.scdn.co/image/ab67616d0000b273387a29c90de3b2398c29c34f",
    "color": "rgb(45, 46, 47)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "1weenld61qoidwYuZ1GESA"
  },
  {
    "id": "20r762YmB5HeofjMCiPMLv",
    "title": "My Beautiful Dark Twisted Fantasy",
    "artist": "Kanye West",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC44",
    "cover": "https://i.scdn.co/image/ab67616d0000b273d9194aa18fa4c9362b47464f",
    "color": "rgb(234, 52, 76)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "20r762YmB5HeofjMCiPMLv"
  },
  {
    "id": "392p3shh2jkxUxY2VHvlH8",
    "title": "channel ORANGE",
    "artist": "Frank Ocean",
    "meta": "NM \xB7 LP",
    "price": "\u20AC34",
    "cover": "https://i.scdn.co/image/ab67616d0000b2737aede4855f6d0d738012e2e5",
    "color": "rgb(243, 118, 35)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "392p3shh2jkxUxY2VHvlH8"
  },
  {
    "id": "2nkto6YNI4rUYTLqEwWJ3o",
    "title": "Flower Boy",
    "artist": "Tyler, The Creator",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC26",
    "cover": "https://i.scdn.co/image/ab67616d0000b2738940ac99f49e44f59e6f7fb3",
    "color": "rgb(215, 128, 41)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "2nkto6YNI4rUYTLqEwWJ3o"
  },
  {
    "id": "76290XdXVF9rPzGdNRWdCh",
    "title": "Ctrl",
    "artist": "SZA",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC42",
    "cover": "https://i.scdn.co/image/ab67616d0000b27306d56b057cce5797538a16d5",
    "color": "rgb(108, 107, 79)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "76290XdXVF9rPzGdNRWdCh"
  },
  {
    "id": "2ODvWsOgouMbaA5xf0RkJe",
    "title": "Starboy",
    "artist": "The Weeknd",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC35",
    "cover": "https://i.scdn.co/image/ab67616d0000b2734718e2b124f79258be7bc452",
    "color": "rgb(170, 49, 44)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2ODvWsOgouMbaA5xf0RkJe"
  },
  {
    "id": "0E4xv5gPjykrwBgBZzI8XG",
    "title": "Back to Black",
    "artist": "Amy Winehouse",
    "meta": "NM \xB7 LP",
    "price": "\u20AC36",
    "cover": "https://i.scdn.co/image/ab67616d0000b27376ffb5b5ab045d22c81235c1",
    "color": "rgb(33, 31, 35)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "0E4xv5gPjykrwBgBZzI8XG"
  },
  {
    "id": "2k8KgmDp9oHrmu0MIj4XDE",
    "title": "Is This It",
    "artist": "The Strokes",
    "meta": "VG \xB7 LP",
    "price": "\u20AC35",
    "cover": "https://i.scdn.co/image/ab67616d0000b27313f2466b83507515291acce4",
    "color": "rgb(151, 156, 105)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "2k8KgmDp9oHrmu0MIj4XDE"
  },
  {
    "id": "7nXJ5k4XgRj5OLg9m8V3zc",
    "title": "Purple Rain",
    "artist": "Prince",
    "meta": "NM \xB7 LP",
    "price": "\u20AC25",
    "cover": "https://i.scdn.co/image/ab67616d0000b273d52bfb90ee8dfeda8378b99b",
    "color": "rgb(110, 81, 70)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "7nXJ5k4XgRj5OLg9m8V3zc"
  },
  {
    "id": "7dK54iZuOxXFarGhXwEXfF",
    "title": "Lemonade",
    "artist": "Beyonc\xE9",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC37",
    "cover": "https://i.scdn.co/image/ab67616d0000b2738db37bc9a58543471bee78c5",
    "color": "rgb(76, 105, 95)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "7dK54iZuOxXFarGhXwEXfF"
  },
  {
    "id": "41GuZcammIkupMPKH2OJ6I",
    "title": "ASTROWORLD",
    "artist": "Travis Scott",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC41",
    "cover": "https://i.scdn.co/image/ab67616d0000b273daec894c14c0ca42d76eeb32",
    "color": "rgb(148, 126, 102)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "41GuZcammIkupMPKH2OJ6I"
  },
  {
    "id": "2dIGnmEIy1WZIcZCFSj6i8",
    "title": "Plastic Beach",
    "artist": "Gorillaz",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC38",
    "cover": "https://i.scdn.co/image/ab67616d0000b273661d019f34569f79eae9e985",
    "color": "rgb(153, 86, 40)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2dIGnmEIy1WZIcZCFSj6i8"
  },
  {
    "id": "48D1hRORqJq52qsnUYZX56",
    "title": "Ziggy Stardust",
    "artist": "David Bowie",
    "meta": "NM \xB7 LP",
    "price": "\u20AC29",
    "cover": "https://i.scdn.co/image/ab67616d0000b273c41f4e1133b0e6c5fcf58680",
    "color": "rgb(109, 88, 52)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "48D1hRORqJq52qsnUYZX56"
  },
  {
    "id": "5VoeRuTrGhTbKelUfwymwu",
    "title": "Born to Die",
    "artist": "Lana Del Rey",
    "meta": "NM \xB7 LP",
    "price": "\u20AC36",
    "cover": "https://i.scdn.co/image/ab67616d0000b273ebc8cfac8b586bc475b04918",
    "color": "rgb(105, 84, 51)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "5VoeRuTrGhTbKelUfwymwu"
  },
  {
    "id": "1BZoqf8Zje5nGdwZhOjAtD",
    "title": "The Miseducation of Lauryn Hill",
    "artist": "Lauryn Hill",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC41",
    "cover": "https://i.scdn.co/image/ab67616d0000b273e08b1250db5f75643f1508c9",
    "color": "rgb(178, 111, 79)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "1BZoqf8Zje5nGdwZhOjAtD"
  },
  {
    "id": "6YUCc2RiXcEKS9ibuZxjt0",
    "title": "Songs in the Key of Life",
    "artist": "Stevie Wonder",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC38",
    "cover": "https://i.scdn.co/image/ab67616d0000b2732fee61bfec596bb6f5447c50",
    "color": "rgb(214, 99, 64)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "6YUCc2RiXcEKS9ibuZxjt0"
  },
  {
    "id": "2v6ANhWhZBUKkg6pJJBs3B",
    "title": "What's Going On",
    "artist": "Marvin Gaye",
    "meta": "NM \xB7 LP",
    "price": "\u20AC24",
    "cover": "https://i.scdn.co/image/ab67616d0000b273b36949bee43217351961ffbc",
    "color": "rgb(83, 93, 81)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2v6ANhWhZBUKkg6pJJBs3B"
  },
  {
    "id": "3539EbNgIdEDGBKkUf4wno",
    "title": "Dummy",
    "artist": "Portishead",
    "meta": "NM \xB7 LP",
    "price": "\u20AC27",
    "cover": "https://i.scdn.co/image/ab67616d0000b273dc20397b139223620af148f6",
    "color": "rgb(7, 42, 103)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "3539EbNgIdEDGBKkUf4wno"
  },
  {
    "id": "49MNmJhZQewjt06rpwp6QR",
    "title": "Mezzanine",
    "artist": "Massive Attack",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC38",
    "cover": "https://i.scdn.co/image/ab67616d0000b2732fcb0a3c7a66e516b11cd26e",
    "color": "rgb(134, 133, 132)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "49MNmJhZQewjt06rpwp6QR"
  },
  {
    "id": "2tm3Ht61kqqRZtIYsBjxEj",
    "title": "Stankonia",
    "artist": "Outkast",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC37",
    "cover": "https://i.scdn.co/image/ab67616d0000b273153b3d6495031cb813a7451c",
    "color": "rgb(131, 87, 68)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2tm3Ht61kqqRZtIYsBjxEj"
  },
  {
    "id": "4KdtEKjY3Gi0mKiSdy96ML",
    "title": "Invasion of Privacy",
    "artist": "Cardi B",
    "meta": "NM \xB7 LP",
    "price": "\u20AC36",
    "cover": "https://i.scdn.co/image/ab67616d0000b273a0caffda54afd0a65995bbab",
    "color": "rgb(52, 108, 109)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4KdtEKjY3Gi0mKiSdy96ML"
  },
  {
    "id": "5lKlFlReHOLShQKyRv6AL9",
    "title": "Future Nostalgia",
    "artist": "Dua Lipa",
    "meta": "NM \xB7 LP",
    "price": "\u20AC31",
    "cover": "https://i.scdn.co/image/ab67616d0000b2734aa538a481e67131c214135a",
    "color": "rgb(107, 96, 101)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "5lKlFlReHOLShQKyRv6AL9"
  },
  {
    "id": "1JvXxLsm0PxlGH4LXzqMGq",
    "title": "Remain in Light",
    "artist": "Talking Heads",
    "meta": "NM \xB7 LP",
    "price": "\u20AC32",
    "cover": "https://i.scdn.co/image/ab67616d0000b273e49a405217bda217816f7bf5",
    "color": "rgb(163, 57, 63)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "1JvXxLsm0PxlGH4LXzqMGq"
  },
  {
    "id": "3knDOJUQBAATXsKYLWO4k8",
    "title": "Homogenic",
    "artist": "Bj\xF6rk",
    "meta": "NM \xB7 LP",
    "price": "\u20AC24",
    "cover": "https://i.scdn.co/image/ab67616d0000b273b6f50e46dac445dff914a56f",
    "color": "rgb(135, 96, 120)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "3knDOJUQBAATXsKYLWO4k8"
  },
  {
    "id": "6jbtHi5R0jMXoliU2OS0lo",
    "title": "MOTOMAMI",
    "artist": "ROSAL\xCDA",
    "meta": "NM \xB7 LP",
    "price": "\u20AC27",
    "cover": "https://i.scdn.co/image/ab67616d0000b273ac8367a27c0eb7195dc3a58d",
    "color": "rgb(215, 104, 97)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "6jbtHi5R0jMXoliU2OS0lo"
  },
  {
    "id": "7j4m8OUy87xQsuIVJQxF3J",
    "title": "Since I Left You",
    "artist": "The Avalanches",
    "meta": "VG+ \xB7 2LP",
    "price": "\u20AC38",
    "cover": "https://i.scdn.co/image/ab67616d0000b273b1a893f5601cfe5e7dbd50a1",
    "color": "rgb(15, 35, 68)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "7j4m8OUy87xQsuIVJQxF3J"
  },
  {
    "id": "04Duapg2mNlVykd895xcfZ",
    "title": "In Colour",
    "artist": "Jamie xx",
    "meta": "VG \xB7 LP",
    "price": "\u20AC28",
    "cover": "https://i.scdn.co/image/ab67616d0000b273e512588704373fdc8c8d7001",
    "color": "rgb(182, 103, 97)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "04Duapg2mNlVykd895xcfZ"
  },
  {
    "id": "4EPQtdq6vvwxuYeQTrwDVY",
    "title": "Isolation",
    "artist": "Kali Uchis",
    "meta": "VG+ \xB7 LP",
    "price": "\u20AC30",
    "cover": "https://i.scdn.co/image/ab67616d0000b27390b4e1905b1fc48c537ec053",
    "color": "rgb(50, 50, 111)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4EPQtdq6vvwxuYeQTrwDVY"
  },
  {
    "id": "3Ks0eeH0GWpY4AU20D5HPD",
    "title": "Gemini Rights",
    "artist": "Steve Lacy",
    "meta": "VG \xB7 LP",
    "price": "\u20AC28",
    "cover": "https://i.scdn.co/image/ab67616d0000b2736938311000a0e494a26986e5",
    "color": "rgb(86, 93, 122)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "3Ks0eeH0GWpY4AU20D5HPD"
  },
  {
    "id": "4Carzsnpd6yvuHZ49I0oz8",
    "title": "Awaken, My Love!",
    "artist": "Childish Gambino",
    "meta": "NM \xB7 LP",
    "price": "\u20AC34",
    "cover": "https://i.scdn.co/image/ab67616d0000b273f78c98bbf2b3c9e2a764203e",
    "color": "rgb(45, 109, 154)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "4Carzsnpd6yvuHZ49I0oz8"
  },
  {
    "id": "2r63qjVnXyfTc2eJRSptxS",
    "title": "Salad Days",
    "artist": "Mac DeMarco",
    "meta": "NM \xB7 LP",
    "price": "\u20AC29",
    "cover": "https://i.scdn.co/image/ab67616d0000b2738b221f2ccf777ae0d4b0db50",
    "color": "rgb(66, 61, 70)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "2r63qjVnXyfTc2eJRSptxS"
  },
  {
    "id": "02PXepuNHYKvGnXYy03oCp",
    "title": "Bloom",
    "artist": "Beach House",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC37",
    "cover": "https://i.scdn.co/image/ab67616d0000b273bb9f22f4b196fa10308d77a7",
    "color": "rgb(48, 48, 48)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "02PXepuNHYKvGnXYy03oCp"
  },
  {
    "id": "3eyz60xEK5dGEeZF1JJSi9",
    "title": "The Man-Machine",
    "artist": "Kraftwerk",
    "meta": "NM \xB7 LP",
    "price": "\u20AC32",
    "cover": "https://i.scdn.co/image/ab67616d0000b273e4c3295cd6464ed5bc0f6c2c",
    "color": "rgb(211, 0, 25)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "3eyz60xEK5dGEeZF1JJSi9"
  },
  {
    "id": "3JcNnjMVSKiNpqhErZarW0",
    "title": "Diamond Life",
    "artist": "Sade",
    "meta": "NM \xB7 LP",
    "price": "\u20AC25",
    "cover": "https://i.scdn.co/image/ab67616d0000b273ad27e16c5f844ea1ad6797cd",
    "color": "rgb(46, 57, 56)",
    "textColor": "rgb(244, 239, 230)",
    "spotifyAlbumId": "3JcNnjMVSKiNpqhErZarW0"
  },
  {
    "id": "7hTmy5ipq0ieK4DZZqaxml",
    "title": "Con Todo El Mundo",
    "artist": "Khruangbin",
    "meta": "NM \xB7 LP",
    "price": "\u20AC29",
    "cover": "https://i.scdn.co/image/ab67616d0000b2730ca7bead7475b08329e7820e",
    "color": "rgb(176, 121, 94)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "7hTmy5ipq0ieK4DZZqaxml"
  },
  {
    "id": "3C2MFZ2iHotUQOSBzdSvM7",
    "title": "Lonerism",
    "artist": "Tame Impala",
    "meta": "NM \xB7 2LP",
    "price": "\u20AC35",
    "cover": "https://i.scdn.co/image/ab67616d0000b273370c12f82872c9cfaee80193",
    "color": "rgb(118, 144, 142)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "3C2MFZ2iHotUQOSBzdSvM7"
  },
  {
    "id": "2JLDMOX168DhnueBb946kw",
    "title": "For Emma, Forever Ago",
    "artist": "Bon Iver",
    "meta": "NM \xB7 LP",
    "price": "\u20AC24",
    "cover": "https://i.scdn.co/image/ab67616d0000b2736930babcd1f07e9def9e77b0",
    "color": "rgb(132, 132, 116)",
    "textColor": "rgb(21, 19, 15)",
    "spotifyAlbumId": "2JLDMOX168DhnueBb946kw"
  }
];

// src/lib/Deadwax/mount.ts
function mountDeadwaxVinylShelf(target, initial = {}, css2) {
  let options = { ...initial };
  let destroyed = false;
  const scope = createSurface(target, { markup: "", css: css2, width: 1440, height: 900, responsive: true }, options);
  const app = createRoot(scope.body);
  const render = () => app.render(createElement(Deadwax, {
    ...options,
    records: options.records ?? deadwaxRecords,
    style: { height: options.height ?? 900 }
  }));
  render();
  return {
    element: scope.element,
    root: scope.root,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      scope.controller.update(next);
      render();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      scope.element.remove();
      queueMicrotask(() => {
        app.unmount();
        scope.controller.destroy();
      });
    }
  };
}

// src/lib/Deadwax/leibox-deadwax-entry.js
var css = `/*! Archivo / Martian Mono licenses
Copyright 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo)\r
\r
This Font Software is licensed under the SIL Open Font License, Version 1.1.\r
This license is copied below, and is also available with a FAQ at:\r
http://scripts.sil.org/OFL\r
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
fonts, including any derivative works, can be bundled, embedded, \r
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

Copyright 2021 The Martian Mono Project Authors (https://github.com/evilmartians/mono)\r
\r
This Font Software is licensed under the SIL Open Font License, Version 1.1.\r
This license is copied below, and is also available with a FAQ at:\r
http://scripts.sil.org/OFL\r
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
fonts, including any derivative works, can be bundled, embedded, \r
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

*/
@font-face{font-family:DeadwaxArchivo;src:url('/media/inline/65449f160537.woff2') format('woff2');font-weight:100 900;font-display:swap}\r
@font-face{font-family:DeadwaxMono;src:url('/media/inline/136b23ee8e02.woff2') format('woff2');font-weight:400 500;font-stretch:87.5%;font-display:swap}\r
\r
.dw-root{--dw-paper:#e4ded3;--dw-ink:#15130f;--dw-field:#e4a6b9;--dw-on:#15130f;--dw-sans:DeadwaxArchivo,Arial,sans-serif;--dw-mono:DeadwaxMono,'Courier New',monospace;--dw-ease:cubic-bezier(.2,.8,.2,1);--dw-sw:27px;--dw-sh:322px;--dw-font:48px;--dw-cap-width:432px;--dw-spine-font:12px;--dw-artist-font:8px;--dw-thickness:8px;--dw-book-scale:.31;position:relative;isolation:isolate;display:block;width:100%;height:100svh;min-height:480px;overflow:hidden;background:var(--dw-paper);color:var(--dw-ink);font:400 16px/24px var(--dw-sans);-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none;outline:none;container-type:inline-size}\r
.dw-root *{box-sizing:border-box}\r
.dw-root button{font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;margin:0;text-align:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}\r
.dw-root button:focus-visible,.dw-root a:focus-visible,.dw-root:focus-visible{outline:2px solid var(--dw-on);outline-offset:4px}\r
.dw-root:focus-visible{outline:none}\r
.dw-root:focus-visible:after{content:'';position:absolute;inset:3px;z-index:45;pointer-events:none;border:2px solid var(--dw-on)}\r
.dw-root .dw-spine:focus-visible{outline:2px solid #e03a26;outline-offset:3px;z-index:10}\r
.dw-field{position:absolute;inset:0;background:var(--dw-field);clip-path:inset(0 0 42% 0)}\r
.dw-header{position:absolute;z-index:30;inset:0 0 auto;height:72px;padding:0 32px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;color:var(--dw-on)}\r
.dw-brand{font:800 24px/24px var(--dw-sans);letter-spacing:-.05em;white-space:nowrap}\r
.dw-views{position:relative;display:flex;border:1px solid var(--dw-ink);border-radius:3px;background:var(--dw-paper);color:var(--dw-ink);overflow:hidden;font:500 12px/16px var(--dw-mono);letter-spacing:.04em}\r
.dw-views button{position:relative;z-index:1;min-width:58px;padding:4px 12px;transition:color .4s var(--dw-ease)}\r
.dw-views button[aria-selected=true]{color:var(--dw-paper)}\r
.dw-views button:focus-visible{outline:2px solid #e03a26;outline-offset:-3px}\r
.dw-view-indicator{position:absolute;inset:0 auto 0 0;width:50%;background:var(--dw-ink);transition:transform .6s var(--dw-ease);pointer-events:none}\r
.dw-root[data-view=pile] .dw-view-indicator{transform:translateX(100%)}\r
.dw-status{display:flex;align-items:center;gap:8px;justify-self:end;font:500 12px/16px var(--dw-mono);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}\r
.dw-status:before{content:'';width:8px;height:8px;border-radius:50%;background:#e03a26}\r
.dw-root[data-view=pile] .dw-status{color:var(--dw-ink)}\r
.dw-stage{position:absolute;inset:0;overflow:hidden;opacity:0}\r
.dw-root[data-ready=true] .dw-stage{opacity:1}\r
.dw-heading{position:absolute;z-index:8;left:0;top:0;margin:0;font:800 40px/40px var(--dw-sans);letter-spacing:-.045em;color:var(--dw-ink);opacity:0;pointer-events:none}\r
.dw-caption{position:absolute;z-index:8;left:0;top:0;width:var(--dw-cap-width);color:var(--dw-on);pointer-events:none}\r
.dw-root[data-view=pile] .dw-caption{color:var(--dw-ink)}\r
.dw-artist,.dw-meta{font:500 12px/16px var(--dw-mono);letter-spacing:.04em;text-transform:uppercase}\r
.dw-title{font:800 var(--dw-font)/1.04 var(--dw-sans);letter-spacing:-.045em;text-wrap:balance}\r
.dw-caption [data-caption-line]{position:relative;overflow:hidden}\r
.dw-caption [data-caption-line]>span{display:block}\r
.dw-meta{display:flex;gap:16px;margin-top:4px}\r
.dw-root[data-view=pile] .dw-artist,.dw-root[data-view=pile] .dw-meta{font-size:8px;line-height:12px}\r
.dw-root[data-view=pile] .dw-title{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}\r
.dw-root[data-view=pile] .dw-title span{overflow:hidden;text-overflow:ellipsis}\r
.dw-records{position:absolute;z-index:4;inset:0;pointer-events:none;clip-path:inset(-400px 0 0);touch-action:pan-y}\r
.dw-root[data-view=pile] .dw-records{clip-path:inset(72px 0 0);touch-action:pan-x}\r
.dw-root .dw-spine{position:absolute;z-index:4;top:0;left:0;width:var(--dw-sw);height:var(--dw-sh);border-radius:1.5px;overflow:hidden;background:var(--dw-book-color,#777);color:var(--dw-book-ink,#15130f);box-shadow:0 1px #00000059,1px 0 #00000047;pointer-events:auto;touch-action:pan-y;will-change:transform}\r
.dw-root[data-view=pile] .dw-spine{touch-action:pan-x}\r
.dw-spine:before{content:'';position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;opacity:.8;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85 .12' numOctaves='3' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");background-size:160px 160px}\r
.dw-spine:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#ffffff47 0,#ffffff12 9%,#fff0 22%,#0000 62%,#00000029 86%,#00000061),linear-gradient(#ffffff38,#fff0 1.4%,#0000 80%,#0000002e)}\r
.dw-spine-wear{position:absolute;inset:0 0 auto;height:6%;background:linear-gradient(#ffffff2e,#0000);pointer-events:none}\r
.dw-spine-type{position:absolute;inset:10px 0 calc(var(--dw-sw) + 8px);display:flex;align-items:center;justify-content:flex-start;gap:8px;writing-mode:vertical-rl;white-space:nowrap;transform:rotate(180deg);overflow:hidden;font:700 var(--dw-spine-font)/1 var(--dw-sans);letter-spacing:-.01em;text-shadow:0 1px #0000002e}\r
.dw-spine-type strong{font:inherit;text-transform:uppercase}\r
.dw-spine-type em{font:500 var(--dw-artist-font)/1 var(--dw-mono);opacity:.8;letter-spacing:.02em}\r
.dw-spine-mark{position:absolute;bottom:7px;left:50%;width:calc(var(--dw-sw) - 10px);height:calc(var(--dw-sw) - 10px);transform:translateX(-50%);border:1.5px solid;border-radius:50%;opacity:.75}\r
.dw-spine-mark:after{content:'';position:absolute;top:50%;left:50%;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:currentColor}\r
.dw-plank{position:absolute;z-index:3;left:0;top:0;height:14px;border-radius:1px;background:linear-gradient(#32312c,#151412 70%,#0c0c0b);box-shadow:inset 0 1px #ffffff24,inset 0 -3px #0006,0 14px 26px -12px #000c}\r
.dw-root .dw-cover{position:absolute;z-index:6;top:0;left:0;width:100px;height:100px;transform-style:preserve-3d;will-change:transform}\r
.dw-cover>div{position:absolute;backface-visibility:hidden}\r
.dw-cover-front{inset:0;border-radius:1px;transform:translateZ(calc(var(--dw-thickness) / 2));overflow:hidden}\r
.dw-cover-front img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}\r
.dw-cover-front:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#0000000f,#ffffff0d 30%,#0000 60%,#00000014)}\r
.dw-cover-placeholder{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:10px;color:var(--dw-on);font:500 6px/1.2 var(--dw-mono)}\r
.dw-cover-placeholder strong{font:800 14px/1 var(--dw-sans);overflow-wrap:anywhere}\r
.dw-cover-shadow{inset:10px 2px -9px;background:radial-gradient(closest-side,#140c056b,#140c0533 62%,#140c0500);transform:translateZ(calc(var(--dw-thickness) / 2 - .5px));pointer-events:none}\r
.dw-cover-back{inset:0;background:var(--dw-book-color);transform:rotateY(180deg) translateZ(calc(var(--dw-thickness) / 2))}\r
.dw-cover-side{top:0;left:calc(50px - var(--dw-thickness) / 2);height:100px;width:var(--dw-thickness);overflow:hidden}\r
.dw-cover-left{transform:rotateY(-90deg) translateZ(50px)}\r
.dw-cover-right{transform:rotateY(90deg) translateZ(50px)}\r
.dw-root .dw-mini-spine{top:0;left:0;transform:scale(var(--dw-book-scale));transform-origin:0 0}\r
.dw-cover-edge{left:0;top:calc(50px - var(--dw-thickness) / 2);width:100px;height:var(--dw-thickness);background:var(--dw-book-color)}\r
.dw-cover-top{transform:rotateX(90deg) translateZ(50px);filter:brightness(1.12)}\r
.dw-cover-bottom{transform:rotateX(-90deg) translateZ(50px);filter:brightness(.7)}\r
.dw-root .dw-disc{position:absolute;z-index:5;top:0;left:0;width:100px;height:100px;border-radius:50%;box-shadow:0 2px 2px #0002;will-change:transform}\r
.dw-vinyl{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#0000 33.5%,#ffffff0d 34%,#0000 34.6% 95%,#ffffff0f 95.4%,#0000 96%),repeating-radial-gradient(circle,#121110 0 1px,#1c1b19 1px 2.1px),#121110}\r
.dw-label{position:absolute;top:33%;left:33%;width:34%;height:34%;border-radius:50%;color:var(--dw-on)}\r
.dw-label svg{display:block;width:100%;height:100%;overflow:visible}\r
.dw-label-title{font:800 8px var(--dw-sans);fill:currentColor}\r
.dw-label-brand{font:800 7.4px var(--dw-sans);letter-spacing:-.4px;fill:currentColor}\r
.dw-label-artist{font:400 3.6px var(--dw-mono);fill:currentColor;opacity:.75}\r
.dw-disc-sheen{position:absolute;inset:0;pointer-events:none;border-radius:50%;background:conic-gradient(from 210deg,#0000,#ffffff21 22deg,#0000 48deg 180deg,#ffffff17 205deg,#0000 232deg);mask:radial-gradient(circle,#0000 33.5%,#000 34.5%)}\r
.dw-arm{position:absolute;z-index:7;top:0;left:0;height:6px;transform-origin:0 50%;color:var(--dw-on);pointer-events:none}\r
.dw-arm:before{content:'';position:absolute;top:50%;left:0;width:28px;height:28px;border-radius:50%;background:currentColor;transform:translate(-50%,-50%)}\r
.dw-arm i{position:absolute;inset:0;border-radius:4px;background:currentColor}\r
.dw-arm b{position:absolute;right:-9px;top:-11px;width:18px;height:28px;border-radius:3px;background:currentColor;transform:rotate(-62deg)}\r
.dw-player{position:absolute;z-index:9;top:0;left:0;height:80px;border-radius:12px;overflow:hidden;user-select:auto;-webkit-user-select:auto}\r
.dw-spotify,.dw-spotify iframe{display:block;width:100%;height:80px;border:0;border-radius:12px}\r
.dw-spotify[data-ready=false]{visibility:hidden}\r
.dw-player:empty{display:none}\r
.dw-player-wait{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;border:1px dashed currentColor;border-radius:12px;color:var(--dw-on);opacity:.65;font:400 11px/16px var(--dw-mono)}\r
.dw-player-fallback{position:absolute;inset:auto 0 6px;display:flex;align-items:center;justify-content:center;gap:6px;font:500 11px/14px var(--dw-mono);color:var(--dw-on)}\r
.dw-local-player{height:80px;display:flex;align-items:center;gap:10px;padding:8px;background:color-mix(in srgb,var(--dw-field),#15130f 30%);color:var(--dw-on);border-radius:12px}\r
.dw-local-player>img{width:64px;height:64px;object-fit:cover;border-radius:5px}\r
.dw-track{min-width:0;flex:1;display:flex;flex-direction:column;gap:4px;font:400 10px/13px var(--dw-sans)}\r
.dw-track strong,.dw-track span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\r
.dw-track progress{width:100%;height:3px;accent-color:currentColor}\r
.dw-root .dw-local-player button{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--dw-on);color:var(--dw-field)}\r
.dw-grain{position:absolute;inset:0;z-index:40;pointer-events:none;opacity:.35;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .38 0 0 0 0 .33 0 0 0 .25 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")}\r
.dw-cursor{position:absolute;z-index:50;pointer-events:none;top:0;left:0;width:56px;height:56px;margin:-28px;color:var(--dw-on);display:none;visibility:hidden}\r
.dw-cursor[data-paper=true]{color:var(--dw-ink)}\r
.dw-cursor i{position:absolute;inset:0;border:1.5px solid;border-radius:50%;transition:transform .45s var(--dw-ease),background-color .35s}\r
.dw-cursor b{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:currentColor;transition:transform .35s var(--dw-ease)}\r
.dw-cursor span{position:absolute;inset:0;display:grid;place-items:center;font:500 12px/16px var(--dw-mono);letter-spacing:.06em;color:var(--dw-field);transform:scale(0);transition:transform .4s var(--dw-ease)}\r
.dw-cursor[data-over=spine] i{transform:scale(.55)}\r
.dw-cursor[data-over=disc] i{background:currentColor;transform:scale(1.5)}\r
.dw-cursor[data-over=disc] b{transform:scale(0)}\r
.dw-cursor[data-over=disc] span{transform:scale(1)}\r
.dw-empty{display:grid;place-items:center}\r
@media(pointer:fine){.dw-cursor{display:block}.dw-root[data-pointer=true] .dw-cursor{visibility:visible}.dw-root[data-pointer=true],.dw-root[data-pointer=true] .dw-spine,.dw-root[data-pointer=true] .dw-disc,.dw-root[data-pointer=true] .dw-cover{cursor:none}}\r
@container(width < 810px){.dw-header{height:56px;padding:0 16px;grid-template-columns:1fr}.dw-views,.dw-status{display:none}.dw-root .dw-artist,.dw-root .dw-meta{font-size:12px;line-height:16px}}\r
.dw-root[data-reduced-motion=true] *{transition:none!important}.dw-root[data-reduced-motion=true] .dw-cursor{display:none!important}.dw-root[data-reduced-motion=true][data-pointer=true],.dw-root[data-reduced-motion=true][data-pointer=true] button{cursor:auto}\r
@media(prefers-reduced-motion:reduce){.dw-root:not([data-reduced-motion=false]) *{transition:none!important}.dw-root:not([data-reduced-motion=false]) .dw-cursor{display:none!important}.dw-root:not([data-reduced-motion=false])[data-pointer=true],.dw-root:not([data-reduced-motion=false])[data-pointer=true] button{cursor:auto}}\r
\r
.dw-spotify-placeholder{position:absolute;inset:0}\r
.dw-track a{display:flex;align-items:center;gap:5px;color:inherit;text-decoration:underline}\r
`;
function mountDeadwaxVinylShelf2(target, options = {}) {
  return mountDeadwaxVinylShelf(target, options, css);
}
export {
  mountDeadwaxVinylShelf2 as mountDeadwaxVinylShelf
};
