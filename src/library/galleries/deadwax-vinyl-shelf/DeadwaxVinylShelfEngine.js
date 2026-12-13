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
@font-face{font-family:DeadwaxArchivo;src:url('data:font/woff2;base64,d09GMgABAAAAAIhwABQAAAABXiAAAIf8AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoNYG+d0HIsGP0hWQVKFEgZgP1NUQVSBTicuAIUuL34RCAqB0UCBoT4LhF4AMIK8OgE2AiQDiTgEIAWKPAeMfQwHW11CUcJUGdDdqDerVGeImx85G9G6bQQU2srxJDMratZolYXo/09JOmRscB3w8WdpBXoEnYhkOgxGcU5J3Su3lNtsVFV1d+oVILk6vQkOJ4cvuu8VA7N3SleaXsvZdKYhiI827g4tX4WkvQ1Br1XIoZX1yHzP+z5AZ/lhcrzpb/5R9snwIsJ7jWrktkJ4pEfz4DLfA0ruIrBxGSNZddYL/1Fd/Z8bkVXVyIHUMw8fBFcUVkQOz8+t9/8qGDDWzYAFCxhsY2MDBgxaIke0IiIgKmGdFegpRuVhxRl9Z+SdcZ7nnRfGnZ4ypNP3T2RQ7ODjAqcpIU1/6jTIzudlLQIE0LFj0RHz/Pdj/1v73K9ApZlO11Dck2t+UslkhlIokU7zSih6/ke36o8h6zqmEBIYxOIQhWAeQsCT2UxY86K66t5V1VXNdVftu9ZleJ2+PTtAHzi/BDz1pqHLRq5K291cAL7kYxI7BpRZFsITsCUDQYnnNZ0N9E+WVYgHOrMM6cz/ZmWWLcmyiEdIZpk2BJ/wGOrj9XcOivKK8oqKCJPHIVj2T/1Zvar6YKAfY+j0SsfLnqqSDOxOK0L3AF4Y/1dT/6u6VdwoakkGDOOn5A8grGaxmbN3Sxpaz2aP9IDjhxh0YkhkmSQ1V/38uTaU8YgGWhx1STcef77Ix9fFFTU4rra61YPwYIXre+kV+5GwUS5PhoRyLCHO1sTf/ZeAODUTtBcMStD7V7Y9cC+Q1f8A/Y1H5nRCy9ZOl4iHVHhm9O3fBAUGByzU9f6uIbBj5QNCidQBCe6sF0CWW7k9oABz9bEKBMD/mZq280GFvZPDKg8cB4p/HZdyapXy6+1etSt7uATExYKkFss7eQkqLHDhLXlpCJLPQ/Ckd1BMcYC781tQaUEl6BxCakOOpZs+5aK0Sle9K5el69Lw/980pfvmJkc76UopFQaQUiGM9X0sa7+UcelKaw3gABgYgBqAzt+bWpb+Bwx3mmuxHvKcGqEWlPxIVUq5HJKyJjLOdb/XPb8NmrDUkuAYErOjBTEjLUDKYDgaFRrdaABkk+O4nlpvKeOxnitLeRdZk5kz1qVXCuI1PlIpuwsihRdebCPjwuTC8JLgPM9rp+g9weF3vEyWFKiCwwPAjnRQInN/CQVxBquyhYK1YX2fUnay14CPMAQRkUYaaULjikiQIbv3v4Zvac40hvKWHFoHoT3+fO1EN8g2xYNRPMpAVsCQDVcsCDnGWv+OV+teteehHTAiESkaIaK5vv4fjUAQwmkran5nMFggkkCkmAii1yQwz9LqEC/eepDQEAWEmBKBkEbhQEDAAHoBIjCw0FAQAAQjHghIFAa0NfB/qbQqgEZLAAyAlG4uuaK7yrkuui2+47grvMe+L7tffL/c+un5+9v3b7z/1IPbH9zz6PZHzz6+7fEr4spGtHnTxi0bt27ctXHf09ue3vn0nmcnnt327M5n92zet/nE1tLWA1uPbt+yfc/20zu37tz7/N5hnAMrHW4OzwzvHj67+8TuM6ObR8+MXnE7e3fvPbU///yU52e/SA7Sg1NfnvHyglf7X137y4k3028ZA9Nkmk6704V3Rxx30+NPLj09/fTSM1AkxaHz8y6OvLjmf2ADG9r9+9MPLiIu4cSnl+p3UV+sHCTTpEgQirF6o9v0+aXmleaN1kzblbc6V9Enm8PNg3SaFinCa91EV7sNfIE4mIpISIn04zPTPYC6wOoKVAGvqSGnHt89XQDhxdlAp3/w+JUzN85segRMCIADBA195kLGpa7RqlfUD4CAH+MEACzNDghABQU/ePkVxQKQd9/GNoAMEgDpjwMQMIjddrAMEH3RBMB52gACKoBlkIMe9w0I9QwNaSZ40FBAdbVrvcM+GmgQoQaA373xs7uuOuOIXTYYNN80HZoFFEhmpYIgfYyMO8ADKB8NcL4d3nBNiIq1N443K1txZp2uugREflRvWLHswKht37zB8SG+RW6rHDu4QI0XCxnW2FVwDKMoHqhNH5FW1+Nlis6voXkuAv6hsngzf2cMtSdeqFXMc9S5eBXZWbTdfvbloz7ezz9s2BY/5PkaP+Y/+zUUawxoBeJzT4z3wc1wMZzcc/AGe8KWsGTPbEA/qc9X/wd+ha/grcN8qqO6KkAARUAwDdbDgUCCILY998M53QACVJ/rvRyS2BwWKLoqe4ArtyHSt2agMrPSl0HdVqjtKQnBC+ZaCjwDj8V9xf2Be8z6t3FncEdSW3BLcXNhSk+337gRV4HLxDlxOpwIF4KDsf8Cf/Q8R3O3sWew+7BbsKuwc7E92HZsNTYX6yMVi9VgRcDoIQNiyfNdfzP8euPvz7uTNzz4zLuf3licHB3OA3h3HU30OqNvz7qSNjTQTMzdWXWrJFu8Y1qVpKKHtqSe9zW1Hjm6tXCLS7W8ufbYbt+S4tJD4p5QPXnbsQDywx0rb3crQmvPeabxKgaYSR+tDKmQJqENPViIPX1AQppLbXv3D577z1m73/QLy8M75Jt8iU/zDm/2Ek9zl1s9Ej0yNKY5Ef7fcntol23IttkaYEn7aTbBmi1gBcRvldiXWU1lLMObCQChIODPtA4ihVb4RLikN6J4TyF+eFiIB+Xb86GoqBW26GM6G0LBW34O3vqkhfqAkQG+fKw4wJcZxkjMZ1jr3M2jULQKRXJmOaDdG0ApcjQSdiKnCYEuP6hsHDjGKRK8cP0ywYkWRLtJYkPSmLf8nETrAerczcgQGftqkiMFgnEey2PpKhbiDJbQPjwpKLMODg1aGDCTTEwH+nxuqC0gJiVjRqYCWIMKvwBtKiWP0iMKjxSN6WG17UG3cyTK+qE2lHlBHYuvhEo2I9lpRimv0SQKom6jTHuN7zU6Egq6TGizd/B2qx3Z5WLVpBjknGE7NBPq5vFNoCtgQg0Gg8FgULYEH8iTvkhrhwwwViiSNmBHxcsXNXAnWcrcW5oZ80+gk6hRM1EmojSIYn6O8FMKtvlSaBvCM2EpPZHCOCAHdpwZRZ6ZMasWRTqfSXY4H3MvmVPBtseM0BRh/g+uFRDSW0MYUE1+DtVygJfMyEJwnD6bhDN+r26ZzN/zi4vZRfKTzWLTLsqqrNNIUlaZWmWMqCkYUh4HeWokKz0xPFGmiJ8QJDOSR+u9CPO2Vm9bJlpgQEpWz6hQH8Mn2rJoj7Z6SnzyZ9JHmk4wIdWk6adGq5iYpjIzVVNoTSMsI9SIN0snXZkhb74VmGeQuZ5VZi/PxFlxhRIjW2ttCaYaSjDJREX/k6aq+cyMJB9sSaSFZp1jjG+QYsYS2kZVsmSG6Mis6cYxk1SdQ7U6SMykgTeqE2nl10iO4lAjW+Z7/ShgMJSo48gGsXCWRzmBQLRPjHwvP4xG0e7TnJyygzPaCXp6BbJGNn/yCozs8aLAyJ44lKinky1bfXyT6nmpVy0ladwIycbR6N1ExVGeyhHKo0nIyN5B86dpIYH2rPRMauEbXbhsNhRFnBHM6J0inJsZ9DGzz60XLbF2UMqRkVWGyqgBhbUG6lkU4ElPoUzwiU+eN3uEAXqNa9Vdi6qm7qaydejRqt2nqtdoHrO6TVfrbJ2oA7Vjb8NnFJMhcu1HET7GV4Achl1/gHDNzPYYltBtgnzA6AwxDGrfgSO07kC1FkJKsfVwPvK0IquN1M63F6QGAs5GFRDrDigZDrNkxcxyqQ5MFyujFJVdBggiNKn8LNJE0Qj2yw4LPLg7wAP3rgxcwMAW7iBQU3GhdHQA2KXq51LQbzs/+Nvpzpn26PjTZDjG6XLuuftF31uwH9JGiksyuQ5s0iZ9Ex2JxkMqp5SO9N4EK7p2pA7e93ZYA3Jdljkf8VphDcSex+3lXZYy1la41Id9e07nbWufYIqH1S19IN1Ge/XHrUy81bjv6pZ5mbTQP9ZkurY17J4Eljlap3t41DJT77teF1nvuuzWc5Zb3TbYrGnjAEdqZn9E7+jBkOJmdmd1rqXWKNE3KclVZ0aZoklmNqhjJEZzQSJHXw9bto06j9U404pbLoHbyxz9+edXeuOw5pdYi21D5ya7i2cihkr9I34r9zjuFigt6bzlXjRxOoedPYe4eD4oLTopG7jG/33TdwPBtDF2/+nbP3P9WXIaeSZyHZ3Xq6YbNqfG84Oq4X47JJfMlDiarIZiNuNjr2EOHPI420jJeCyX10/Jy402xmmubPgtY+ehmGtDxq05vQbmBAtE3sJ2xrkGpbwTQde8vrW8CtCsx47gPIkhAsFncrsaI437rIFpolp7lNFt9GXZ/q2k1RQ+Xr69G9yqb7jES7K7BJ1bSlvyWmDopF1sY54lbdiTnO3jsnvkkkaC7/dJy37o/X0eDsu74VL+2FFPhDWdzebVcHhNyvrPwN1Ww73SzYwVzX8ID4dBwhGTnh/De7HJ9ZLyhJp3KRu4PYs3VdL9O7aNAXc4pl8Z/UHPg3ZzMfTPrS1oO8Ojbo7btUxNtvB8im2TMxXU2jjG6ZbDWeUS8ZxjPy5rRzMzK1FoP3In0kffwvFrVno9McHb2WUjy/X57+qLq365H4D9cPWfxGUfmc7PxattfU5Ge+mr5yVf5rGQbjl0TcavSqvv+Pw1Lirp/lUbnmvmuzN5vNfjW3nuoRSVxhhvIU65RDuU4XodcSayl29/fVl9/IBo5S71+x0ql2TgvEbXn5E3z8cYlu0j+WqXz9k8T7H8WpTCymcKh9SypXHj30rilsIJp51FlxwUXY0QEGHdh9e/RazobN0UyS1RlGR+ekWarMrVi9GoiVuL/vQYYxyviXqkm2quDMedUOiK64rddEu5e+6p9MAjARDVMwBi/OfXSKKBbgaYwyIWMI+5zKBdKS1kvttBpBYvg5LXRYiSlomxPg1Mpku1ywA3MEVxmaj3XpBDB8nUqA5wNuwgcCAhQAQmrAPDSSYRJRgNGC0iERNFJAM0RtFImJRyZhYErBVaj4aJax5Usz2xeKSD8COTIVjmN5YixbCUKIOhXK2gDQz1sDSAaIShSRDNha3lFGKkNgjGaIdjLBQ6UqlTFxzjkqrbBAgmThA9JiEz2RRhpgrNNCLfkJlOagaembhmkZiNbg6OuZPQAQcxHHIY2xEVo4Wa5STCXC56OzWeuxQfLXAffA9S4KFHxN4vDMO33qcRBBYYHJDgi1WPE0sQoZBQwRaGABcdD4UykaiohQk35/fBdSLkQARKcOeCcFdoC0Sy5CoFUM7oITGrmvW8Vu2ZOvX1INTJlXBqDUBL1XZBq5/wuv+4B0NxFMjhw0OGdA7X9HWOpo7p0UaCD9QsDvBrLoDBhXdvew7CkTA79GzpCPXBX6nWpjmB3P8vGvGv3+6J9sHesHXaIzKYDULww+8Dv/50ESzUcWMqtxFMGv7Jr0ijFj2mnpn9MaedcdsP7nicUKg8DXTxPkgimRR8pJJGOuVUUEmAKqqpoZYGmpj4JMTsGYCek4866mmgkSaaaaGVdjropItueuijnwEGGaLm02DW3gv31d2FZUQIzFd4dQyUBnkDBgiQoECDAQtuX09ndy1ekkgmBR+ppJH+aEYDL5Wcrr4V2Nq3SXoFqCRAFdXUUOt1WezmjT577DuuGzw1sXl/ho9Uj7aq5KJzf+dAX612DnKkh1ehW0UGECBBgQYDFlyHY/V1qHJuBieQkVNQUrmoyZK7JTH4bLH+ElrBWZf1IngEbQwzwihjjDPBJFPMdOasW5cxEo0Zi9sorJ2P6Zu3g066vCfpvaCPfia1MBcuwvwF3JRC4a17cAEKrOeecH7n0P5JsTbjaPDoc3gELj4s3XcW6ovaGQCB092437jdI8z363XMAeO+FYfXmV0Bj1EQbWYNiGIFNW465+hsZqbTp0lfecV/8x8ahTv/CPj6F8hALCxUkFTWZpFBAt/8qJWmDqrcHsw/ue2jIvIpW/YzMsmWIQRFvhv8nbRqOMw8CpEZIrRtHDi0ypoFe9YnO15QLgjE74iMqub3clz58fmV8KtDc1f9thtyuWUKqyBwpEh8V/vOikJuuJjpnF8pUrl/pFbY8c/wECHEjwRzJOiDUctLQOXtDBJwPxR4nLTddrMTGHjM+k6zOYO591pVDaY8qRuo0POkRZtC10IbzS/UPpvPLKh4kV6GolePLQNy3/juV8jDLHSokMCAAwtetEedICiCQ8gtDbgVomEMl72pA/OtbE76oA0NaYUqlK1EaSUQ0Qc54wDrrzCXjw7Er8G1Cf/a3WqYZ17obUCbEb2//yhkeBhCEJkEplg/mCw9YPz6IOr+Yr1oyQIBcfbjQ6yDD4bQ6QMwx59nKRCHOAOt+pAMHsQdQkwtxWjJCSyzjlLAaQrxN++43g5Q/Z5ixttYm9M4FVkIQXhgnOytcg4sgQ5CNBjQ8gbkkRDHwdCIwJPvOwLirsWgAwOqWv9iEkFgMzFqIBCIVSQ0qVE49xixuo03AQRqbjA65lOL5AAKSPIoMrZuLiSxdBjCAkgJkhIO9xwZrDhBXCwfyRUbWDwKkOaTAbcjGcLsiIewfsLpoSEixBRf4qAYhKx89CyxxRFXPPElkFAiiSWRVDLJpZBSKr0KYV7y0uV1YQCNYKh3gAwAyKKK6KHz6NfT1oUULDqQ1GqFw0BiSlW6vuy1qLIVyumDQT0gK7CpAirgh/1EI1Twqx9olEmF3IJ+2xXC1jYkqrsf+PFm8K88GrFHNjUs8q/Q+RGm6C4f/5zQQkN4iAARIfKNeswoSB4UrXjR89xcZtE2c9xNlvjq6qqrA9etKK803azgG+KsysqaRVrSE2saq8z15yELSQsPL8vLq7EvN1kgZDKFkOX6fHwE77bYbDpvZkQEY9FoIU1IDU6dHhkUTaOIhHj4vWFM6e+fPDkmLgekZGkys6TZOZ6lAwlC4Yy3W6FAo3t0OhyukFA4IiNDj8nNRSIRiEIFVKjeRiiUVpufPwnb0BC78kqSXMGlbm+TE7Eow+pPonaq2GOz9RUmhxYXywvxSkhqdZjD6JfYcwpSKslWYxGLmxSs4nWgWABDZj8FAHI9GfgM/v8XELcdVidPYgp53TTGnsmiXsTG3sWq3seRPsT0fkBf/8a8/sIMGHqMvDHw/55P2WxpYNl0TbHh7Jg5UZXRri37Lqu/uF84oB6KHvrRw7HDPzakauIx7THnscxjLceTT3afcp/qOKM66zzrPqc8l3Au80Lm9ykXMy+2X6FfKbzScJVxVXg1/3rU9fwbBTeqbjJuZt3K/iHzR+Ud1WPR45YnCTAbnyfVSPUy7QXiRe8LyUvcL3N+aYEhrxiv4l/5YZ4u+DXfqDcLLOrvha432P+niPo/EHhJbK7quq4bZvX/Rrtk17CPACBKamGW5/lBXlhLVRVdNNXp6vQNRMoilCbqG5qN+1zzfzzmV4HffDCK5YMC2EM2HcDpe5g+RudTiVOPBnYSdgWlryTWOiVzcALp/7S0ZyIAYXUtHQTQeQCwengHgEEIICCwIAC0IgCYAR+0vT1cgAA46P7QXgBAfwkhjrPfZAZMN0GrCrmSxdGRoUEAA4s9jQC0ooKY5O9eRgh2L8FDuxdw/o459A68BRYKmltK2z1AmhUOLmBnA4E9ACY63nWchh/Q5U/F799f+tYp9Q1xyS8z/2wBANoukV7XtsIL2iotRUfHwrTviLSlX5nLskMBQyKCxQTDuEFRyrIhO2f37aFDCCQChxAP4gStApaAJxAJZAK9wCpwCbYZIuE8YwEMEYV9HV4koA6BSFarOOZnLgQIR2AXtggYAs690wksq98C2GhaCuBJfKv/H3Oyi361fv2CAfjvF9/jrwDgs/efLfzsGv/VZ8289ckj7g2uir3HdhLPgAAsDbC55wDoStwqXaglHpzvEP/69InvPHTKCx988sh5F5z02kFXHHDaIYf96Q9vHfUfCDwESARBFYaGjoOLh09AREUjnFaESEbRTMysLjnjsnduJIQ4iTySpPDLkClLgSLFSpQqV6dBoyYtRhqj3Vgdxvk+CHDR354Y8swvnnsVJPg/M3wx2V3/uOpr9guAn+yyO6G899nxMNhpinv22Wu/Y9DAIMGCAgMOIqEogoVgY2BiISMkIyahIPWGnEEUHT0LtWZO8excHBK4eaXzSZVmhBy58iQrU6VCpRoBv6vWZpRWo3Wq10WpNkSIDKGhIPCjO2667Qe3QAAawUBQ4cB3J7Y89hD2Gr1LGwCxW1MVQgDAc4EIIZs1E6iDUNhZyC0Z/JpugDAMEq0bhQXAHmrdJBwAPri0WXibUMu7VBq+othaswXbPMzaAEPvNq09/bYDdo6BeDORK8AHhYD3ZTCQ4aFl5fl+hGKdZJAnx6xlcSVYGQECqMR4hotbCM7uUcRK/Jy37ApQ9WL8RsLkhF0xgCt442S+o+WuvPR5UDn2sVD6m8gsvpXKBMjRbiXZ33xQ/CuLOVrEOCWVEmsYJwErppoahlsnsr0dC4OJKyo1hQooyclvAYGB4k6Lw5zDh06lxFh0YgzFsTIkqaQfct4Xdx11KQY0a/uxiZAcHRX10rV1kquckgCLqabieDcZ2r298PD9Zk3WhFT2OOAtcV+lZWUCtC+Cu+J8ebkJNN6wBhqUDEVx1MjQjm3+oLqfPHKmzBnI5Ie2vk7rgJyc0En9gdNT4NocmP08uXWNnT6sHux4varalrPF7awd3OetseYmtuUg1cXAgcEy7t/NCcpdPU84mLFqrXE/OuJldKf7VsXZYW/X8fO4vQ9NiEZlqVgtynV4RQORf3tp/vrddipyW3J2JWOgugYJMY2gCCCzXlZtxolCrrC1ulf9Cf2zoAS3nxnKamdnp/rDcoGFmC+20A62Q9hsNOl5FkqmWs62/IQu+VXIxznFaONeXKdmOoK36UA17uHHm1pagmDsBxBXpvLU2aEH3rD6XPJfIDyvanMcNFDUPOhj5FdhGdd5MTdQ2QheBcWipNuWGLLwISqMoku87ISI1qKIglzV05bKhyYSim+DWcaNWNQPWDklJJxayjismoHpcd6RWHDlmFSvmMSdvUThEY562TNChTWyOu5lzJtWYaUgcXh+XxwEQStk5sCHHljWD9h/FM2r+yIpK5pVOBL5Q1SQMhZuLPgirRnyF2O9KZ+IBcaUryGVq2s6mR6Xg5p0Ipjp2oXOsrBKzlzUwXGDHIlKkUlaJGM9M8aUaVCChpdvyrAIGo7eWpZB4dY+3wJTJKG3ReZi1mwpNekqPKdmn7cy0WXdbD/OO1Yte5YWt2E0pBwILpb0py2NPXp2GzdSUYFQeOiZ2TkdhyYBuONlitAorYkJ8b7GrjgX9oflPSjihDugyCtXUoWbLkTGVH5XfjoWpm3EurhS/m10ySI2nUl8kVCpDvQKpU3ko4Di8oFAWM/nE1lsW2tE40vxYmaQPsJDU+xamiQmxShEgECot7bWIX/EDKtmlG/8f1DEP0GSKd7ix0o9bZgjdxSjkAs/RJIRIuGtmaTYNoskwfaOoqL2qbnhKdtGpEMr1RQ0hXtUlzTTPcZwvQ1txcR6yoxJ2ekwhRbVqAFfwsCh0VzNSkOlc0rF54EwKzmTtXh9XljwQzRLkboGgt6NXdr2HDk6Ig2Gl5j8PDl3Ad1SDn3qcY2J+9HtJ3PhXDElFDMDIOmA6H9QpSBjUCtCsQix5GA1eKvLcBxyHCcU9Gyywb+oUFxldYtZYgCqGpEDrurJkbWuarGOTAwz5aI9BVLKI29ZKnZN01E6DdtdsD4Rw5ju4O9wtr7Uq8j7dSomlPvXd0xML/42REuOBMO2L5DGI1Zn1U5ZxFE7lVl1mXQxKIl4lVSsLFGm4/28uAvkzC+IviJndtVnYLeWWzlKS1QgZYl+mcXSpwaOSrPrFLKn0Ja9VEf6VhNs8Kx8mhePlixxA8x0mlwxrGkVwJVUkXNXaoLi3IJUGLFwfsvIXirJYpZAkrQYBz/y/c7yx/llDvdLr4TS1X9yyHc1iqcpbnDfK6aG3SyydWJDkJE5EOwiFpadj5Tj5YmkdORTMpVBY5sTz0IiCzC5aryRty4qPho/4ibMPbLgTV6vseoBB90s79FUScbgSFuXiPaP14n5ILOcy9BjPmruPKdCh+9c3JxDkHGtHAy5V2m6hLcVRmQCKzwdQ70Q8+JKeTRF7QnzNN5RkiWpbtomeqLyV0vivvaskMdYw0eLr8KIOYTkXdnpsvSqDqrdqwOHrKzLuLsWJBaBoVsmlcpkFQcYJqRmp4OoFgD07a5YiVWw2J2dZ7e33sxz01MUoCU2oTjyGEDQu9JzdeIWPXQPcl/LmPpp3RTuSSp2SbNXMBqIGW8hHJaZeE+xgicdlBo1dYBakmdd9pH66WAWVTaa0zt4HdwhlXSci5LmNFUEzFlEmvxmMAWm7yeZGIpptgvQAn3aeKAha48ljjvBDsJZEigHR/st6vcw0SYmNDYk6mxyAu8Uj0ha/H8KGqNxcTc2Nj6mcxAKM+nriHOFVbAnN0ln11yHHtT30BMX5haovoEWl+B5vdwwH7bdvq0biEmaXYM1F5pn13A8KfgUiWtwmo+7UT7ua1y54wBHIHzbSwaxGnFKEgVY7EehWLCkl4k05NXn89sCBdxLuIWxOlR6FyMv+fCGUkz8G9ZSAu4E+KQe2FXwOTIQ6qvroXplanAYkzhGqIkS/g0RyX2yNytQJIeH+ugoI40CwwUxfRmt+NiLsYuzigt+ENdx2Dme9+PgoRu3s5GAhOQ+CP6wS7jQGAUo1isqdLc0ctaG0bSFXmqOVKV2LDhIAHfDEhT8KYYe9n3Biq6W202StsnzZQ72XPyFbHw6oeM/QXiR8yX0sWLYZ+9a2QCJWBg8Vlnt5T+tkH6N91idV+R61Mk97sJysWq2wLliBgsfSMtyJBqQdevqIw/rNnSRIehloX0baUUKkpZGcQUk+0xPqGbFpb38X8FDpRZdOEUHLQnJUWE1wCx84jLYGxNHFQ7lybURuQTC+GvELLmYYh1IXu6qFZzUcYd5fgSUd6lGzOPclTxpObwnhnIe/1oUOzpIAQDtWMpwA+ESejDexBv04Grfz4kabFgu5LcyRIC6Ipl1pXDeCVv3TLrAd73vEOmU7wrSHulq3xXkksK4oZe1WGXMJMwspX5FzRCxvszwNPs5EKj7NXRGkjyyQT5g2ivoYKHmozEbN2FKLb5yrkRDA2U8mlOuc1yF9bLXmSRCVmu1BQSA6vAioVcbH17TMa8Se0cA6QAlPbp+Gk00kQTjrlAoZAIeLPqvqj3pyEyKlJ9uTO5WoftqjOgno6qwpvgn6522rgs3FtoZPdKaH50w1ttAb0MiiNO80Gm8dpVsgC/QMEYv/Y6bAim+Ut9OHR9NyB3bLW7p39VTrCgU19lb/6C4Csd7UIwCDL3ziag+RV8wfT2Lp9aTnyElMVcHImxscObGdns+mOM59qIdGDlkxoMky2FTxwkjv65j0I7Mqu8RWsVW5ju8yC2kvZqlHVH36uzSm8fxNhVspLMO2uBnYKHRMjckkrONqee6H19IarzJy1M8fTzG2bGbjPsqfxhqpfqPr5Xpppzyzy+zh7idU/z+Re7gKaFyk53KfBDGhiFe3SETBQ+ZV4URDsZBeiK1Z5nISJOSTJoOex8kLUBmJakfm7NZk8pJ2tq0Goyj1IhXhkKVUpSPBb+Qw7Iw/bHlAgfdsyh1dPrC7sFQkAauex0rJ8GVN/imTrsJVCbIn2N+Ec+cwdNp6Yz+8DRt+kxsOTfRbXVcH/p4mfpTBPUJkufRuPtP90xcsEq8R1PKhskHWnoPNpfI+jSYY9z8vDL4hVBnjDi6nwn832/8yjQ7GLKZsTzZB5mjqQbuS9BQPf8celJ6WefxIvvSaVhtxiK3iwyRTRVk2uoeYoBT4Om3SPJI+suwfSQS/fZ53yvu+W8K+cuH9LZwNFmGQS8iItuhk5SmwLc7bVSeIhkn43PJwBxNEGSN8MsNkrGjCOvyw6KGyowjqTTLgd3RSq8iOWSW0nf9Af99cLb7aG/xFOzpEMLCWENYoY8cJfMnz4GW0wb7QsrBxG0qciB0J2b+hjFrJZWcm76kwIFWq4aUksyIKerL930QXm2uyDKaQ6BvH1AXh3yKZMzsnXPtmo1l3SB3CUv+dDuI5xeIuSRaPYMVTc2lTCcjP46Omm2t5wWovGGg078D3FX9ZsTp4TISWlFhKUcZl/AydczdUXmQezGTzZcKj3xxelwiQN/Ug5dM5YbdnApcbUPd6Kerv0PioT70f/7lYh2f83dUH9YNs3M5JuFj+zExK3qeVT+bS4fnv4ctO/btT0NlIb748l7LaKm/fxLc0APzq7NOZnHJH/IymL8Ms64N+ojL4L1JkCP86G6T1vV31/a3ZNWOzK4BLKi1tjS1lBjHQDPfKq1v6IEn1TCfp92o1mzUfhtq1BvvUBeHhi6hUpfI82Kk//56tEUgWSlkndhNJ5NDXXxJj4h5YzWdxA8FqPTtpS0LwzdZWzhRBzkt/bL5dtf8scNHDwkVo1GHoaSFvkIp8O1oN+Uqo1L08ieqT8i8IaEr3G7OKlHE/NP8TOmL5Iw4J37QdJM32U3X/Cq7BzoJdQuT0ga79+/cvjxnmsXfVjBZp3KliKNcIwyqmlRamqomX+82pIpULl1PQXrbNPPqY5W/mZmVFVVErSMTCQwNKS+taO6xZXTmypHngG9HaO2CpPSB9jHpi/vGtXOb50UmsWnMTFOY+aLSXq/LyHlAFWgLyJVw37FvB71l0ea6lrpDy1qOKe8TabLe3PjAE2mw5vRsedf+1szU1SfPW7x/Gf7e0nDI0+JhgH7Cyp1bDnVmDg76mp2jufmxUYXxU4SnRA6K1JTJqWflxYRlhNcURbpj8sU6lw7zoLF4ZDE+5VGCLCME+Hb00e30vh19crv8wtjxbXbRSsv6VzRiRvQhbYSh0PQBhBB89eGm/ARZryy82WQ0ehyn+09nmprqotM3EhdhW4kLIy9eejm2sfRRRp8tf1Q025WG8Vm7twuwvHFrahq6Ly3/KbpQCxXCDjSW8TnYXTtyWsfIqdmvf8/F4qFkyMcvBL4d3ZKF7tt7w1BkFmnR+B3jpIvHOaNRJDZ5Sd6UoH/kudEUQsMyX+byjs7MwT7Y0LjUF+vsmIvM0tBkSOMWsHMtNCs7r6DVDZetWXlWmoWVWx3EFGo8c6tDYOPR41ukOoX01MxvxWrVg1q+OvhvOKL5ktGUakklZb0/tM57qnNwNHDGR9BbBjbXt9QfGmzhRoxfmIi9fT943458X4UxqtyVoK+sjk699q7ykq7eIJ54T3wJZOzoazmfu02C69ZOTH43pGswiF6TIcDsHdU+Mhh7eF1NLFqVLVmywP6s4v+0XOer1EeVOhJiqr+dRZ09/usPw42PdCP0wu47okcghWCpYaQbwtOi0QREP4xHCks8jCihPK1tcxDX+L2P6g/z8S6JnRGRCk+ytpIWYyqjJUUqkw3EXjxX/kIV/ieFwYw67wv103zcy2KHNjW5uE8J3i15MNIy8mEcqCUU9Fpc7SN29W1Lz/T7fNn+9G19u0a423steakFv4m1Y5iNod8k1zHgsqBKSDodn1LM3wRwDsj/ts9ac8fS2a5Ayas6YlbfnbrwroEzh7dPbz6kzMzhodjqlGh09aGN1assKzk5j/Hvfek6sn1R88nwgIuLJCdmqZtOAsKHmifulYufo96/jRY9cX2sXbETi96OBSF0zMDAPiFqj3A2eoC+5Kbye//cuCaQ3RIW3zQstQA3IXWk1OazYvpoTyZKw7+QIoyoZfmKGE+ZMaIm5d++zzGXzREOpSjLdqhvl0tS6XYE+EgH5MjfjMl/xIIYz+7vkGrGg/ME2vRUVmR0RGKuooPiVdNvuaTSef+Rye1IPCbc6CgVxXuL5OFJxn9DS0mC7AUFHFbP8Rw08ulPiEreT29JbIapiFQlDsFrSeXgD/7+iY93MSG5TuBDXX9rbX+9DF5cik2WECSWNV9MivyLpfdDVUMPPHFVYHutnqrWPM9lrEY9dh/1Wyp16eLq8m0VU6pFdcr5LwksJ/736bfwqMRCxQSK7+aeLVQqTuL+291oR4XIGZfD3fomm2PyVZn1Y0okFRSGs0xDb7j7ntmhEyW9zaRHOUslt3NXJQcLy4QUCo9LiwkQ94mp6hL+rz8Jf99eRJdZ9oM8gj5LsQSDc1fd6oLRH68fl8QUWPQdpWW6ziJLdW24k+Yxkc00rzOcf/b7R3KSgeFxAzYhs9Fq7Cwpje5otGYYM5jruKmGbmnpBbHSyEi2kMyMlGyN6MIocXsUN3VRJhvBY3wA+q36UbUXW3SdZaX6jkKLVXL8+kc03HWrCufGTMtWEGtVRobHQJI/+v4sP9xJ85rJJprHCXSE3NEWS0dxnr6jIi6Rfkiuu/0vdTXBXYn+HU80zN4YHzFtkOAuQq+yNHE73cWWjlZLbmXkOpbXRDKzvGsjI9cmGXGWpHVARMhusZo6S0pNHX1/tq+a+YFqCvPG4fRxd1G5LPr25Bc8DjDkSS6jpIwv1Nlt1I3VL9TWbfwe6Sf1dBs3deSFGv6dV7DFF/AliJsXG4KeHViQo6NV02JLA6VbwOL94ge5Co3oTcN5jqw7OlHm0ZoMaVVqLzcvT7IQjBWv/5s+ebnUpEuvUHszwsoppITQlzE+X2y41pOlNJ/MOxl6GRPEwjG+Z/xPp78ZW2u0azTpRmO6hlv3AjhudUEY5JM1Ep1PrE5PqByXyjkzxUITpv8i1QF7SVtXW2cJuYsMHN+pCWlspouNn6YxjjJ67leyoixyCpXWTLrdACsOI//z44JsXdj91TN02YRNY4F5fwbS9kbWDz2Zs/PSYcfMca9Sk1dEs94CDnI1zo3B7Jsk0nqkMYP38PY+cYRHqEx11HX52ftcv4Zwn2yU6rbwVkE5cjryuayRFeVOKaa4u2mkIuSOtlo6S0otHX0wN6/VGiwtsXSSFgSSzWQheR1P3UUwKe7JXcS6VifkLna00dW4immOdiiuHp54b0892JJxoMVbuytYJSfkjCpI7M8jx1Em+/BLsdSeqo671FBYu7xndsZ09s3elx/KCooqIxayks1Eyye9KEL7/x0imVkpCyNevhT+frSIIbecBfZt33Wbw5ZkKfSOoi71pkr0nQWWmAO/bsd1/aOVbobXSJQ//B6pf3oX0VKwWGc7dBctZ75/qCCypP6F214feq2FluJYSdmp4cUWuz5bMc3u/CS/+xMnOHv4oZxoZHiNqi4bRfnv+kzMkov3hZT1FaOl/D8R7yVBgESw5DCWXRSjMHAHjITxf9q4rNevqKxx9uAkrCPMgVLImQcyQiMjfKGTngswJGgsJrR+p4BhatpNCP0h4q4lhWrnd0ZqRfaX2cEgBcTKshKMBQyDOYd5jedQWOOyKEhHiKfSGRNdXGlMqAjkioLW8gVrteKs+jTO9PEc9ViLrOuZDAMuEaLaGwW6+IAzbH75gsJAoSwslxaRveDcO7BF8JVkBiq7dO/5Xkl0XeQqxXR+N6UqUBPnQBvPLFAJ55A9U1rE3zlUakSBqP83ABdOkXqy3/ixnHxU7mdcRdab7tMksGqQNMHLzekqhtFRnRWoBFZ/ItsWGM1Bs8tHaz28MctIvTGfdDvnCNCYrPV9tk9Af0fe8XVhzRp03ZoZOz8fDp7fth89Zj+Ysl96X5BnDlsU1n6Z1FP+uezZBzcqbtHG/bb0/7t3/v2rJAXnFETLoGcoLlUOvhzxjMWF7zEzLLiR/wW2mvGjaAEg2G8r5RvtOvzYsGnTGeoJxyL4KOSNtVJfWWbA26Vjn21nhon9n+TB467Z+IUPC3lpD/p0TV1GPUyI/SzT9RpDHzj9o6Xh4+2wumrOJtST7fKx17Vl1Rbg6GF76B6afsTmOQoNvK8skkD0VfhfgrOTQsnJSsmT+iRCuIDcXkKnzZyHJ6RCBIQ2WR8TvnmXaAvpNSYsOnNyMM1djXz33x+MsDBGCOhkMkjzk8HpJKNXLs6Ijxf7vTJjtEcm9vP8DI/caI/iv4uwRm6ElmPA0dgB+ARznsCWzp9WV5fFXrQDm8251yKzmSojfqYEUgyplOqfI7RwFfAZfP/8AIOKwPpdG1Ju+mlZwpDY5CUBoBeG85OKnNGMFUlx4d7wMMslmYwxS6TsQoYGJTsLmlUOV66cFOLmRgrSLK60uGstx4PmeJuBkJDepDMXxQV1h+hum41/mdSaXqElEMtDXRGLvr3F5b9bKqR0My2W7Opwp6taZcmyKS7S/0CmJ2a5bLF5DVqQ+q02IHckzDB9G5rdc0beElEXUaBwHj+xvY9FvJ9lzcsJ5HwLeARvozEmkDhBdsgmFnEvh6sOsASMiXd3jiazx01vEeA33YsiCCyFEcZyX4qlrj4aaAkxRUKHT9hT2iCYE5dTKI1JKTarS23dEtFSYRSVUg4S8ho/Kr2FVnWVwx1TVRPtrZRBnWJpB5DJKB0ycScFLMhWrHIvyOk9ndfy2s/wlDubDGN43fF6wCfkNhijCkxmQ/bAq3B/FMU5AX1KSqVel0OR1v9qgz7bbNr+QOuNORWWQzr9QYvlvF53wWyOrIiMCERGZUdEZoIwAkXblsUugqRUAGdi0y9hmmp7YkxgqTOmuAE71Qvm/kbEUimjdEolHRSZDOqQSDsAED7/a4nixdUwZ3H7NnZo2bWBZDHLLoLypCAj0SPwn1Qqd39jnsTZ2e5WJAjSzWyzXSCMP/99PBLY3dmnsnXQll04BSfFDfRM3ra1ZR+1fLKFGVywlkJNQfCwUtt+caQ4isZm/uTTfD9v83I32E2IT4jRY1PxtA1MSt1pSujPi4P4TiHZuzcoaI2JRPLuIeNTyfwvtWJp9e9CzulxyMOfBELyNHAieUnsVdWoIHtmC8MxtHN5urXo2PF49YDSoUwGuwjWRJspjXK+MYi+g889TKOM63JhSSd+cC/wLXoVysfdUtpcdrCXEP6W70tI5uc8C3eY7BG+sAKWjEE62spU2tpEpmRHjJ21i8YaYrGG2LTjoDKaXarPp29wow27YrMUxXpsCBbsJGgH5/LYM4aKa2jcHQ0KReEOLq2maWgrm7dq5hPmJhp9I5O1kU7bxByke0KpHjo9jxqaB7YRSmyuZ17gsV6mIny00JzstGop+jmrOcMaYtOPsVjH6cyjYJenDTYTn5XsL7qspIOeO15t3r7mjSAImvrxrKQLPF3n2XJFVnJ78HSdZ3PxBzncJQdvH1uzLwnCs9nvFGj5m1oWocQ71AvH+lEUFPRN+0tvew+0n4JzAARn0T7lQx7ic83tmdgD0tbo+5+85cT1TBhjlXjOgNpZo0TP+O8YqPh3B6PfxtlK1QxytWtGv4o8wbBhSPDn7KsXGLrQklcR3/TJ4e+Jf8YjlGO9K9LHsPBFMfMl0rP+VjKGhO5GCkii2Ip9aVSdMpHcWO8Ra1cO3pz3LU8w9njhfeFbbz/JK9p3a4Siw7sivY1N5oVHk3AkZHdYKM4LWNC8akmV8q1bstUsmZy1OvNek8uiwHovflJNitTRamo1S+0Nn+VStqF9tHm0admKYoAGyV5XxQjWpMSKQtWFgPJCx5tUqXwVZexJaRUV0r1Vsjv3+OawzvnwThBFElPyTQEoI7dyPiA4Wia2AGlFxjzWXwczivJednfl/ZJRkF5kmy9akZYmWmVbUAS6HmcW5ZZwH8osTG+Mjd5v6aKVsQsaQcaK8GR8ycWIU/TDS2kFtKVHaKciLpYk48M9YYdf49HnYHM8XsVsgdDncA8O04DpMfjLox3ZElYQtuUwXfsN96QQxf3j72+mg8ZVPddya27X5IIXj88WyH8Y+WXkT/GnwneFirwqW5T9ORt4WxyekIlEup/Xx7EBfV9bsn21J2+vNUaaeHYDasdPb/npcPWAgofgxvhZ5zu9sPX8bt1npwdqSZlVsMcA8yCWB1IHgvoX9Cyg9Tf9LZFxlwTESKQeSW8bPX4XZlVczpvDSFUqGekzq4YdgxSmQuFjHpo6rA/S05VKeurKvMt1D1JZSkUa68FCutarVaeGh6tTkrRfXvNHByepHvhY+j8Np238IO5mQnydIDveOuJVks+GCcHhgrE2X9Kr+ZSy4+qE8ZyaqRXRB+i6HMHwgu77nC+FYD77fuXG21/vIh39QHTF1BogrXZ+lx5Ib07Q5ZWqExwlSkN2AqkrmJvXxuX2u9ndKwOrCEdM1eDZwAnficTc6tKkyjUz/p1ZebLnj0MmlOnw2wmlJyf1vz07tnCx72jiUe05AN53nU2Trn5X8d218mtDFUNXQcbVirsVYKvM5Z53FxJc8+fNnz+2F3z8uS7XvDbIuFJ5t1J6uaG1YdQCcLLR1ePeuVV+txwUwE1dC7rmN9870wkE8L3TnQO7ecqXTgmIs0rw2LPiB+u82LKzZ0DMFdIdXH77yastK+ZNkXCirn4CToDrJ9fNLnuDBA3SZVMbBqfW1rNr2cB+6PykBFS3cm9SCJ95lBzJoY8BR95vL/+4nePXJQlkqe7EzHuq03sEr0eiW5bm4euSlIu0JN62C2zFhnCSdv3HDTovIHi5ZaVYQ5rm1Qe0xBiHOIqBcKJ2AFy7dmOW3rD9TNjVNgzoDfD2mmCcabiRe+PxH6px2xlwb8mkE7k1B+d2JK3vrd6kLS1dqWof4Zhd5eIGIl337CFcDa44DPX34AQpVfn6hTpqZ5q0IciuoO6ChYL0u0RSIxKHVn7O5VscmSKFM/In+qhQ3oCsJKuhcPKquPqx29KLV4/bunnLHrYX6yJ5U8e6CYnoUBS35+gldnBUBiFYEPLqd+Am+Lu07jybx+dfiZQmJNhtzqwOlT91dLgj28LsogjxtzVCn0XKFBBy+AkBu/hpoUoa56RFRP37l/jCj4Gicnts6VgDQGxcbyrX2kq9fntps9KFt9mY2UwnE7D2R6SGTn4uwBKh8cigjSMVDFFfLIWu25bIdgu32VQcf+3KFxO0ctz5zFAdqIYhJVHkA2XbO0+z2sTwaFZKzNxQwecyB0urnkPlf8nwp6YE4wmpvYaSEkNvamrmvdZr2I+Psm+OLU0jLfJ6jdubyGZxS/heY4r4N4PQGJngpkYWXRILqokCj5qf5Aq35OZO8qVMqd2UyXDsyWOYbE+xA7uZI2LO+iERWzR4wh7vMis0EbmbM1IHa5Y/amCL+HwytwE8og+MrNChArrmgeRIZFWEt9qANCaC9BmJZYkz0sH52coEuTxBqcrceW29XU2llL2CIb7gOwH/0pPMhVwGYmTwd21w/KFbs/hjNuX4guIFz4L8ruKuIkb1loBIL3jJMHd0luhsy0CgLYi/SuYtabPjH1MPl9iZ+NULGvZkRWWB624KM/1HLyU2ZmffJKJ3rEave/xoI9LMpOC7eAKaEqPes2c3MTib6AkNzVNHscCZto42wuU3WpdurZxKpbNb1SE2Ij61QNCPHYLm+x4Q/FWy/vlgB/4x9dWSrn9+lfBvX2Xqhy+/M5/+6OkdBZ7eFY5vnf99h77wjZYnV/+0j4eXz0MPnRGXN2w+7ZVgprf5/ThLnOeacnVRsRnbXM/+O+jj3hXliqJqA7ahlnRlwacPXgZs30kM2YH/Bkgzj34Pw1dAqwwJ19kuxyPy/U6ghvzQGhaGs+F1FpqpsunZumx/di17m+PQ4jw3785n59773xgTZgcWha3EXsBF4GbhXuNH4R8T6IQcwgHCP8Qe4iLiBRKC5CJNI50m/UUuI08jbyJfJ/8W5A3aTiFRFgcrg0+GFIa8Cd1ALQsLCxsZdoaWRFtHF9HH0m8xohnLGB+ZOuYzlpBlZCWyylg9rKWsHawLrM9sOdvHLmaf56A4bZyjXBI3wD3KI/FKeHf4tfzTAqGgW7BDGC/cKnwlEotqRLtFX8VOcaP4qviDxCaZKXku+Sotlp6W6WSTZH/Km+XPFRGKVsU/yhjlfOVeFVX1jeqKWqxeqD6lMWjWa/4P54ZPCP9Ha9LO0n6N0ESsiAyKzIvsiLwR5Y2aFHVdp9Zl6U7pefpq/VT9U0OeYYHhidFqrDDeiA6PToveaOKZtKZ9Zpb5uvmpBW1hW5IsVZZeyworydptnW7dbX0aEx4TH5MRUxHTFrMq5nKsMnZK7LLYXbHHYi/H3o99FfufTWCrte2y/RvHj0uMC8T1xS2O2xZ3M+513Id4OJ5891dmQ/xTe6f9b4fD8a1jq+Os40fHZyfLGelMcVY7ZzhPO+85/0owJxxM+CHhneucO8ndmehMPOFhe4o8cz0bPRc89zxvvaFemdfjrfX2eOd713kfJwmStEmBpNakaUmDSbuSLib9iyF/brKbf8cv5PfzPyYHQpzSnuIXPhNWC3dTHF/S1+6L9JWIX4hbxRO+burL0ic7OKGnABEsEFhAnoHbNBJFu7yuZnLja/L/yWlAwyK/umlfJB96LPTT1Z37b82xHCBYQFUSOQoHOSXztSH4wM4rh7P1VYqm46Odi03uJr4xN6ji3zdpOrRsaHmBB9woAojNH9bBRD8/Wq1VK5VapzlcRANRzLplIBE66eXw71u1zd35X/A977L927nrJNt1jLDUyH5/Rxb8kL147x3gZU+p75sNTPQYpV+V2wwV7drFWz7TigWraLzmysdYtLRdmq5iaNBN3mIUa/DCbpqtVpmBsd3I8Tgq/VqwDJeUU2AG++LV13iNvzT+u9utJ2f5AVJ6EET2Eo/Xf/R11DApPOMbPFsGoBBFx2MXWWFfE4ax12/XyDjnZv7Bww7J061OL6YMs8HZr/obqFxyHmnpIcavPpyf85zqG7SwkQGKoHTxSa8IvQgORboTpEVFCyoiz+g8Le2mhhAoaFXSwI10uGsHVBqbAUlRgUyRopjKEVShEwcdqMlBDdpet4263bB24b95JHTIl4IKYrqeI1mPUK48NrZc2Xd9SPGuKELLsA2j2Wj0eIHuEe1ezwt4vKzRIEKyruVER+OYE9Ln4RF/Yk6mBS2eLg55qVbj/ZHN9yTk3NvcVPBTHLloSqDAdUWBNMJmVoEkQDw4RY3N7f2jjQyPfCzCAXf5Ymy1ZBjVhcpgbZCMC+Kd9f+Ltyz/XjplvjUF/xvAG3pclrFONQch9tXNSze9ND2WDeNf4It/Tn4qjfMIA+XScVFYTGWA96rnog+0J29sLR+gYKLf7bZqldHRSq3V7fEVMiBX9CP2k6Dedez4dZ3rBrYds3xkZR4kIr4+0lqBNocicBU5wrHJUxKiZDKzvwpreY0Zjfw/s5ejcG3aZYy7OyNnsSzJsihIOFusVB/0jsxm1vlq9SF5yczNzlfBi1oAYwwJt96U0Dxisf0ys+jWtCDHmKj0NpnGDB7wFE0AudVAUi0x/jU/fh98/DNtrRHDYKa6Jy6IUESJGeECfe4ZIFx3ZbISnkineq2YeSxlLqLCLuJOD3oB1nHL4fB9Neq0grsNieIB1Z0O4ZpyHAJLzIJc4jIEZ7uyTNYrGB/ue7x1djK6cCSJQwfChQ7oOJIVNskJFV0PXGhm0+HkVxCW9imGiYd5SyVc4KN5KfEkGIzxVNgjtruY6+dmS8/2Zerc9bbg7YTyGrbOUwWaFXK5VeYK6NkemiG08glc3uFyg6KPlaXJkmyDEUxYjNgnkfXjLS3K+vSoxT0UMf1iVAZH4yInhL7YTH+1IlPTFuZAuZIY4g32mmlB+9Rkvnq5sb+G1eK9pPZV0MVUABGs9/Qb5kRBRmfRi3kVXCEMNog72lu/EMnJIjPvq9ciiDG/O57PkLp7uvEEUEIhBLGglS2OIRjkUWs9vat6jdz5/1teTQn4h9+EfVOiqMN757aejLFDKGOkunqZXozBInq5VbeuObTstu8rI86bvyUo0OUTiNLY0TpAzrS9gIkOCmKdHr7N789f4lPMDkF4VaK/X7/mOzH+4fKbGoh+DonVx6s/+CqiGWQx19hURhTUphTWMFDyhQLB29jCS5/cC6bzNxPQekPkPLWKBU9IAwSuBMHSlqVL7N5wcqr7UcnPUq+s8YafOTy+Dhu5bQAAEiOlmgyyLGqtr1/emTV858VZW95c9lX0q5EavHfsYSo1jGAFzoUgChA6mkBfIs3zyn355ZCHV3ipcFHoth+cWlf1Omq/PsrwxC5C7pUa+uRiy2AmdfLFY3iVslv1WSWFrenRUVSqyHAbIwOaOxLehG3VOBgkyf8J+nAicpb3C0IcBtEh414/92fKAu4JjOQxiypsPABYTTEeEnte0JaT7QTnPne87lFdT/e3ODV+IGPKP3/x8PI/X1+D90FI2Dx0bifiJlV0AUGPE6DhlwTiEgCNaHd5GfCWE1ia3/coA8wVIAPDQVMMnl78P4He569RzG3ZVVfLt3YOQR4qAkhFptRBGPAcbJlx51p/ha6aLbZ1VsiYo2et+O3ULT0WxkrSplTJFAQdBoWRkWe2R9/yKW436mD0hUW0O2WH7T77g3PjxhrAGxs3QnX269mwyQBoQBMynwh9G+RleqklT8hzUfULoIipRvFtxSYyUjfNFJ5ws+hcpvdY5CrqEdtTcmcU7QGZmIXP5TRdpBONZRsA1FjVD+xeCTeE+z5l6MfdfjJwgRVgPwM5Rt9/8h5Hp/DgCsyDI9nnTnz75N7BHkxnlAeYQaDK0Bv/iBhwBDe9TmxyEbM7FMYZOT2/qy7YHYFBLgSI7/0iSifbUEg666a//rJFnFirNcZsc7kfRV64cPn6jZs3r1/TWxRgevscw+Kwhp4xuHbtmiWT7MNCP25sXrhYr1e6W7p6cePackx6fWxW49jtV6gyRx80KRNTMzMkDtAH+hhRpkVqg3Cd2bI0GBMbl+CGuGblGex6Dofevk5mW2TGwugd+7PXBMwwKzDcW15+0YZd5fKhE60+k48/0hwZHBwqH9vLNzBBIukuvyFXaAxWi7+Jv/92br3A0XpMgD3mWGnpJVvWLF++euuuIh615zMCJqeGNfHARx/vfP0a9/Yfsq+Xw6Z9Tc1OUVaW4/iZUIVJX2VQro59bRL6rJwyQFh36WHt6j9m5XLGEZnrZm3j7e1YrUDyq9a1cyLZUUGDpEnymHPXlMSA3DmE4PMGGqe3GbT/uuufaWc5yFa3pVy9NZnUmfjYVwSqK/O0X9YMTRT84M+6XLh+hLmCM2xbB4yH/ururSX8frPcqqdnq8tT4MWMIwR9sT1f1sBo9KlqtmEkEf2SKpzjIuMA/LyRzSC4S7BehAVdMyl9TWIKnYN6tNBvd/3DfIPzyRN7QB+zGKGKb1YXUIJMNzOttruNnk0rrN+SwPbu0mI2Qdudo7RdgFPlxPINrWn2f9SpZO4N+KXiNu5Op+WK0mq8TEKK/fXkZP//xGvrxyghg5ny0KnMqIeL65/b40U06ZocN6hFXGTkyS5456brPRY6HONGtwvMPNOc6Xmn596ccKPcfZn6Ydq6LmL/1Xvk3N56gS4vNewhG/InIYRjZY/zdpN2/4edSmQaJ2M07HRqVW9CO1yHHujpgvUv+j6exRhzAi/EvDHGKqJWGaZU0OGZzpQvMdmp+e/w/4tBM2SttJwe0opCHJgyQayEJeOdXliJEoZqqL4OzrijOtVaFz4tCLHFFmUWEB9rMp5G6BXMQo9gxea+qDQBdwrgcOjDL5m1IO3+c5QXoTqc270tzIUb1gsRfLDj9yZ9GgwJDDtVL4q2rGIUNZ4KAatphtnKXkfbFF4Kd+YUNkSBoZCP2C6elBFYdP48cGZ5Pltp0H8OoqxoA6eju74E8LolGcHR+lZ2buMuzfNJsBhfrQb+dcgGUmAfAkNMnaCwijNUGAK4vqUxHuGoXCYgGsxri1L+X9cmjSSQrv5mIHTueoNEpP0mfKng3FOYJxO/xQvgbou7HJpJbOfdnXdvAXXdmKAXzb4Q+FluNCRgeC8IYmoAeApTgL4IKoCTLYQhm4TCLBRA4YlEP4k4A8meXr1N1KnPpYiRnhBVfz5aIEOsWb0AYdP2udK+F5XZ6U2rde06mLURuewllYQeHcfXdotx432eGTxgOhkMtGP512B/rm+fWvsTm4OcU/Pgzwxoeaud8sBvzFmZtUcQXMukeVBaYr8+eEi/uS/8qNmG2EBSpkQbwzNtG4IzsNrhgOikCcNkmOqt/fqGW5II//DQRMTBrpeevY7xcGbLTN9Um8o2N4KQK1Amkc+/z+JSk5TtSE0JgEbEmIUzWEWkCnGdG6TVJO5e/xI/ihuSpkncoF8vTc+NmfagHXO4mkIqUc1paZi2h6D6Z/6qPXAvhNbdKoiYyCO5tSfxApZU0wmZsINzoWjEk2VjPzcUdM3idhkXcxLPkHjMGHIDmGK2uFSNFtnzPCcIKZjp4fga3VW2UliKZATZMwHAzhRUMk1i5syBbQYtSdlTolq6MRAIwWvQ1N9pQKNXVVlK3gV2HDMPdwaLTyRfS5k4AXcj0cnfUHt15Sr5LVABoiDjErixMOod4vYcprkouOUQAPljyga9PvnBYoeDJoyixiEQJVrC4u7aJlvdURYeWyIn48z4WOBN3dn/enPXtB+chsi177KamWAG27gK0dfC+eiRckPrjCbU3jFuYOOjFvuXN3uU12RRJh1hckPVs+3maVCrh62feP4cCFE4qLGn4+nCYrndanVuLtdYKuX/I+0XHpP54OGodVGCi63mMwhB+zkJJoPtF6/eefrsxa9//z/Mqh0HV3r7cD/fO711zZptZx8+mxIMYapFIkWUwWRNSE7GVtaDBnPlbAfBt6AXWZaZWTrRMdSWE52kg8G4z6k6CLX/ytUfHj19/vK3P/5+h9966vT312/+ePfhT8+efzm86/Nvr3/56cmDuzcvXzoGjvX24W9cOblv58493525eqP33Wd679Hz12/040QSbazTGaeTiSapf/6cJxGLpTKpVC5XKL9EFgOLweIJeDweh8XemC/1LYvNotNo1BAKxQq0SIeSWWRxoy75Ss36C80zx3yLfli4yIDF2kCjLsjkn20vPYeGrWMe02j307FU33G0xDkQfgAN0oZNv/9qe30h+GUHO/0zX4Nh+7rwXOr502GYfxLx35+fqs83omt3Gfy5rykERfO3IhKGTQvBMNyrKy+vD5jAnGO1jgQ2/Hx2641TGXBjfjQcc2gxeiuf4hwHKufVw/6y/hflqqm4vjgO4c4agfHywANJm/4Jj838J91byR38nSV3w/hhI7KmrXRryYQgI8SCwzDg3yzxlxj/e0Lo05cQ/9UUKb4Z/QOH2ehP8pfL7yXz8y0XkJsNyrRGxK28foiHvhlNhg0zg5H5zzCKx6uon3jO5waUUu1qUfvY8qSUARelpFIGmjZwLiV+m/8nqnW+liKVEGYxe0zpFDLdX+Jj1dQVy3he0TUs4DA2PrFo8qOTqJwXNGKJ0oB2W3JTiSaBcxUoTGVdJeFsudrnyLMQmBJu+AeFUH7UpMivqiODx5ZG/87z36lDpPx9owALW0OuWnBHYb7ps4scI3+giBfBu4AGyS6EqRuTgNe9GH7ohSnCGsa1CIKqyI6QdvACT+8k/jMYrQpJbAbHNY3TYprM6JrcRT8dpwdK/defXiTeZSqBfsGs3OGFkRTCvTAbKSqgagMkWE9mfuuPcgWpFkXPIRssi1E0iVPFJOt8h6hKulJA8uEFogZq47qBRCXasMnEC4Pam+WfMZoZTkxz1sgzqO+5pkQvchu6r+Q3iMcxC7Rgi6kSCCUFY2O8K6nSDquRFARSd4ygVXViYKLXsX1ozihlPOp0yPrBYKK5990a30jBlKN9Lk9uhqv+zH+zRMFssx+VOWL7O3sId7bBJfl99i8jNzBrGx+4O240qb9rrdltrpg6W28O3qK6+7v/2nt3mEwyPSGcW3ltZ/jHMc97BYnYj42J/g7dYn+XNnUw8+yVunmwXJrmfSl4lEJP8zHgk3K4zc/59/5sg9J3PMOaqrf8Gtgm87M8sP+MYfc2fqD/mkNeGnCUq0GtgHJKUV0cJV6hbfGkqt4u2shhQmstjuZS6oLbaeg4DdNiSos08mmUFqOju+DvvHMzidmwgzoMl20lOO2RXjR/TH2exySM5AgJo6xS6zyveTDXdOnEwQjBrZ1mHpo2KMpV1IKaoZ3cIoQfuo9Fa96J5tc5uVwbDMpEuLAFhhDUk943wKDHVRoUxUpRqRo0ZkgqwLbE7uQGwfmBqEkaCwfHW50DUGqOTZyLyGXWEPzeVaa35orFhvg9DjyfGu0ny12S3j7oHPQ/Prho93ER677+eiKiW8l6F8w4vqFmsLBXoiPwkHTetUJoseyb3yq8qXpqn7GGL3u4O2S2xnq5QSjWuQgrSxYtm+bScjYej732M9ndl0GgTRKysNfy1zdBKWd2RCk2xru8royaNhQlRbnJdkeMTq0eNxzTWu73RMrEXKZRTmeEUNA0ibE89mKVSmuIifPkFAHfyEZhM6l20wlwZGHnXfEdh/7X1qZdzWNJZFs6ivb81kcEsWeZ1tFgSym87zelBstyRWYGHHAaMiEvKriXyx8e5tflS/3xs8Xiwy0XzVCuuA44bazvDx2pvtfqJQaUMEy17uMJtYuYcIhtr2XyzKi9OFpJfZ3cbdpxI4Nk7+JxFWbnpmtOSBPha5KMQWR2xS4zOjNeVl1NPQocBSkYxozFEQDf1/RwVlad0Zujs+U6zmK0Nu2k3ZUANaRCWug8skeahrxUoNAqFM40sWybz/8l8SzOxqnvr8VtcQrIYBwG9Nn2PKWyCetmU/DY7KSb9aIasye64YhB8rJPXmiyaS+ffka3bW+apOXsCo1FKlLkcG+gZ0KgA4sAwTYgYMgRymUW64n2J+DaY6NVZjBoGWekwwSYeORXOCUJRkKEVplZu6r/damUzx2rweDfkqkDOLjpyC/JmX8YMlxPorBdlBTTO0x8WphVqxxvxQUHsJdTZwgZkFc4yhj6mrJAMCq047yaXuIc7F9W0gljPqAEIrezglcoUFLAwMkAV5T2XVpTdKraMBf81BXm+EypdbLlfAbJOsxaZrlGHe2dUetX06/gvuOu8l2KUYaSmW9YD/ftZr26ueQy58UtFbsYwxhiaafcoTEuTPc+XV3KQQSdMGaWtE5aDoi4nGNUQaLpww2eZen/bdi4ectzxnbh7NHKPSfCMNi+0VZCw3a7Vvz/cXXtMviYMTsG4jhCktKqpuiwPQoZiUOYWIBYMwLVJtaBt1s1adJZnW2kDpvdbKNWQObPsI2JViBoqBwmlBPSJEmw3Kqz42Rc+f6V0K+HIYqIGY7BdWfcyUo9cYExZrMJozmT4gdWPLAcjfsiEARAaEGlde06RhlB4lUBGV3LFPBYd6X7ONE1WYcUyCh6m6G7CYaVhizGr+Zu7SILF23ouP9Fqz58depFq/9uRKT/gY+t9Nt0kSRf/lJtiujlaX5EMsZkI/30jbB/gaaOBcuvzxQpBg/loyK0rPF391QT2Q3TCdJieshAvWIUW1CtHQJVYdKlDnkonIwY6SkU6v+MNem9W/zt5Jyz+VvaB5g7m1oTAGBcJiAPyicjw/061Jx75UWy3EvIOJqMafSP+uXEDS3ih1LSJdnYAWq5bce9q0VM/hMxxJ/lOx7nJosrjDyTnK+7NVXVW2k20DcfqiFHPyzXE6X5wKNObXdAww2a1wfQ9Es1opcAJUAwYMB6epMCAAms9pZtdVuHmauN2tn/X3yH3AZS3ROFvD3LgQUBIRVKiagxmw6Hy9uimGXEb9zUkIk6H3JJ+Hzc5UYZJRuBQCVhLWPTg82wrbh2BTFaJQhePZV+ErIjG47rJtUbmWyhpEkITZql0F3YPTm93zKdaVASKQ8idDiQTn96kd6XJtP0bLO6U5rogn87U1bcd905TbV0yYCGSLZwL1CpEk5NQ0lXuTXZhKTcqwhGRNjM90mKj0D9kmIAXk+HolmTQtWSSAyn/XzCuJSulaYuZkXktOP5Mqu5zufzCs/yihBLKyWOYqna7u2ciULTyQBXHEl9k5pVdG5Tbdqwq2tO8tAlXv6pbDiGFhAZYNLiebLTJICGwq2TuM8pI4Rr7jTU8Tcrgtt5pcryJKmkZPrMW4X1CTaNoj8vAXRNsd2yYCGS/RL6BbSl1atkG/ebBcubey7cvTUkYwJoDzOvvpVPFcsN7cJGa+Ar9I1IzqSL1SJxYy8ynGR1y4UsiBoKIRlQmVRhJh8MaMJdPCOONZfDwDvQXPlSZ7r4DqR7XHEj/zNBLdpeMh4giRifDRdBKikPeF2IvI+bVZAH0T0/EH43fxMkAFUrZQGXKRL5G7kx+qPVKj5mLfpW3fkmDFp0K/u8UnIAtyhfku876Xzr4kbHPNwhFYM3u0kADNuys8elKedv70E++Nh8St5DKQI1i0iQ3AsgIlI/ypUvfekcI0K478DF3DuQjqX0s3wVkNsAIGaF614la0eF7Q61KBuFdeBk30vCnhwBVdt8saaCQP3VuqwGQMLkByJoRKJWx5aL8chVj2NeLR+g2S0SRp70b4NV6es+DmeM9dj/wjUS16L6KZoFbwfT+CvrSRy67wFCOiw7NN7rvCctUAz1LJ3Dm+l0sUMxmq2pZl8IKXmwq8IjkcahI5LdPkwhGxb+XA7g3/xde570uOx39rOoh4lyY/l4Vm3sIMdK6+0HMLAU+sKqWt7OF7TJeDydv3hOwzTYAGuvNPeufJrL5ivdsbP7wwwnzkaHpabXHsxomP06mfTEzF7Wm4ztlDySyfJjeTvWoBwjS9MpNDuA+K1A1Pp901td5+H+SoUnZg0/PZakf9n9OZH1EDpBjev6dwxjVE1kOIJhMLWJekM2B48zqf0V81MQtnVnuL6aVgqqqkTLSKMIhU0u2kQH0avHaBU1/LwEoILDEAwrpcByDjEsKQ+Yj91ZQFhVCe1culWuLcBpp1U5FMj8zqwXSZCx3vp2AZWGrYVipsaF2k430QISW1GxSmHdBWhPb7UK2ZBp2laNFkzXN9ZPpsCNhYDUypnhgIDWnAd+K+EdzvbVE9EnAMDuy6oQ0cmZtd+vFem6az9Ko/JEbJ2Kl+qc4IEREwzxvVaW4JV0XHbQhHTMCebo5IpaenUyZdUtJykFrXxaYuJqDxbj4TeVIn6GN/nlnOMOCa5Duiv+R9XhEOPX5camctBwIwMkQEYn3Yw+/qtC32KciGQ/9lM0ZtrX1oOwU7FV6JSlHIQG6Oxk9Q4HBI0EQTN1S9cb9TrG8RSGtzAM9WIyzpTWBBcy8g4/tqYzop7MllcEuV4XArEjYIoUgrlOzXVWiUVhGJdvDuvCd+bkyq03tkWR0byhwEbUXveqoM/3aqb1b7jk+mvjKAHKnDpqYsgGHJ7d+Y49j1/JndUJnozp/GV430r8vKkjFtcoGeqF2hlnZxCEYbo0nFlYau1kjV2PVoxOrZ+fFVBl2pUGRIPn8PnJDasRKEONZnBm3KQmfiSqIoXXpV5WY5Cd2WB540uNB8NzAySvsVpYgASVeQZClbBQzg4dbYf8WiuD59rHiyXnPWA9ylxNl3IgX6q0T/JbR1u23+9/4cXBEPjjzRTC/luSAyvgKTOaUaGLOg5Cq0jTjs+NOVsr/tzr+KW5qLXJ1mdEOW5JosOHaZ7nuMArNmE/Fc0YrW8nobJR+6RMSM8oGcZDDEZr71y1gfm4kzRnna5h0mnl1WlVFc6VK7l8ZmDsnzu8ejaXLn4FB+0YUVWmv91oXZ1Agn1GuSm7+BSphL4B3HHQDbm2eqcaOTmNq4yjE/PpldNERZEKbVIct1TcEVAaI3TXTedXZPdzMgfJTNsTTQjV2H1amySvswrVduEJjqMFxgJZ7UQHGHBOqkGBVMYTYYAhSZV28hcIb0ix49ABrpTr45KxnvDl/pNJFOXG1dzuZJsVBQC2ga43jWUNz5x29U9nNkRC0mM5nRa7ZXPbIRauFyYEG1+G/BC2MTpSK+lM15A42/dsbbkzBBWEqxgp30ofXGn3z6U/Q+1zV9tdHQv6ciq47klAfilGJfMgfeA8YAnv5DL5CqX4Yn1dryKZxBoyphVhdYwu71HHaI0KZsB0Yf2taAYUSuizg/j02CXKnEW4gKVHpTXhAYnzVOWq3u9xWKZ/Nw8vVHDvagMt7Lfici9d7oArjOVzSgSXWnMM1xoVtUi4s+6cYZpQE1iMAca4ZNITxZgfWiPFzT2+V9W5DjXNiVxCBvmVEGK5klJdMke5qZAdib0WT3fRJ1NU10wjXt3VReEs9trO9BoZx+PAcooNP8XlZQwOSMSW5Nw0GeWcEeK2DhKjWrxCY00WRNUaJYKiEAK9l85ap9Y59xYoZyJdY3jdkKkucVJCAKrdQmGStKSkHilMxHFaN2tWVNjj1kpuVlu2sKNgNmZEvlM7aAEEGSWKU9xXMRUSrE+0haRnvCOUpyaz0CKPWNDueFMU0/vFGakJaN/Bou2wcjaLPLNG94viuBAZs+BOzi72bFdi8eTi5HoFqGJqZ5SW40gdyCxilBAsctkzjoFUGlfoMzmSMc2q4hbB2dQA9HiIDoXNYaeJuaNqjfUySZb1dIGMw0iAImA8wlvP3N4i6zOl9/6x4rqTjcd9968JiGDtcX+h/J7+ixd92/rVn2sFsAd9jDkOcdve4gWBjcV//qLpeyLYEgYDGIMjD+aQ/8PnajijJVrN/UXlaI3sggGfYmhapuSv0MMDRZSlUZ80KKRY9OrUityM2XgZ20xX/738O6FASJT9VBhtbhEANcXxi+3FeyaEGGvNxAgW3UG0Q8GTl9T+qdvY9F323xC1mTokv0nMWQPArntwdCjyWpvQ75TmbAlLaDirtyg9vA3U4XwM0cIwMfcNnsBzlAH6NAc+LQp0UoeUcYumU7BooJUL7ZH+NZjo96mF0jlouMHLAAhBapPxlv5DiuEEUZShba/8dxuuKsjvZLPFarVcyBc/oJbiLm8SxUmWl0VG/G5G9Ut04ac86RTLfi7B0os20AOg6v+zfov8o26XVnSoO33h/6Xe6J3NHhbqPdL8Zt8voshRBNGpVeoH4F9WkDNd9fL5YhfGmZzAtVo+j4qR6ssX4uH6OhNQlfiBvnxx//FwFsrpSQvZcoPCYcpS3S7m4+cvXjMw2QyzjHTU4nW5W7dbjXqzViyUu2B3ZE4xDE9cGqatn1DG80p1+GIRHnfYpMjzuf6z14twb/ng3SMnjx8/sOdEc2hrwxJ+eP3/4+qeW2lgVLnP/QstkX+0eyXyt3YhaZi38e8mEAc/ab3enVX3oFNEaV2B4Gn7dfXEGP6nzlpqfWDHYVD7w1abFGRFNRwPJv9dqTQmqqCMCQn/LOIdYO8qX7ar+VyuUG11eynyTDIH1kSLbadiWhWa6PNdR2Hg++EnwnWI301J434IMgWemmZsVvoawXAqiNJRrcuIfQ+BSanJcgAu8B0JC82VWTgf1ss07YT/xtPjq89EpiiuKkUCfsg8Ei66O3BNfEtZ1v54ktCW2IOPRArpONy/PdO021y7FRJVZbl6zDrBgNXBzzP+9fOPteUXzyDa2/oSyh8GF393KK3Lh8nyuK3WCYVh9BFr+WF66lT1Qp00QwzHsiCpHnkMD9bP5GtyRJ5Sjfaugk/YMsuLVkFlVUIeqyrjuB0uJd/bq45iN/YqU2QYSLeorRwMbSKf/0FquWqv5zeWQTpwRJ7Dk9SFfKskN0bHIgOvwDwPXryw4wk+pTQSZUL9/tZ5BgWLMXPaYVgwbTSbPsVwBgaGn30hSsp4IAJQNVnzoD9VXsf/8z+1PLT3TUeHXr/+Q965zn1gnqdslNpaoBoaJmt+VvL+PjyX7/WGlc59sUQGy7HV0dG1hodrNQrFam27quA7J4WTlGDpeHgWzy93iL2eK50/Eugh8XbDKhj+Krs7jGCtm3I3OMasnWRSs2fOT/nm1ezf1x3ctHHNstLG0s39F7jM8I1Zdp7hbLEdqhQX0c9Av2m+Md8Kq9Mu6/GLaBd+wFjldomFZwXswUZGE242W7dbIoVcbz4QavOTPy2MhEts4aNz1gr2viDLLs9jF+ayjZJR9JLHySiLOnikhG9s48YxL8xsDLwc8xg5oKLLahrWwPcP+xjl6EOfQgr5uxUPAedwgjI2cer8BdYrisd/jun50obqbVsf6aNgTce+P7bKA70WMT6gvuMDwbZ0gtQcUBuscm6Xc+7Gbr7XmWvy5Jdo691pI5KXH7MuLFVshihYCm/lg91K7VukRABgYglbCKmhGrMW87hJ8NhzOacliSi+o0cHWtT5TIVDc1sFdEFXuDgayFbQ0HUaCJ3ukJVcwkw5fm7YDVUYoLEvqxXXkUcr0qzMf4bmidOggIK5OKt8pYVI67wgj0EZUVnAeyKRzhNRRk85SOwg7DfRy5MZ2Y4rK1poKrIoGfCqKHTnbUSJW6OpxP+mgqmau9SrxTqchOKgfy/me3GFTt2OShIBImYuQmyYBYynDBX0+WxqOIWQvSCBYh9Lo9ep0UD1mkEYtktijfZSOmM5wAEOWzsJRrCKVqZhKd0K6VQywSX2LB7YJJjA2549W2+GbUr8uDFnKqmerUpIiNp6S8jzVHXtlNChU5IUsdccGACcMZvFR4MeNs5lk52j9rRjcr/kOB27Oe0qkZGv3C1nn6ww5+b9e8a3wnBMX2zn/om+oIBJxgQMgL463/NYjwAAGJ1vYf12MXVmRqMASxuHvxWQ1AXyHeY8CzPJvf5Ixzjqix6oqAYFJrNNYoU3YVCExeq6eLAteiHA/gZMzOgDIF6lz/LrnGP5Ce5G56PRHnOXQBgJm4sqDErs7ab+79bV68WdkdLuleK9u42tvPheShZMdsvrvFKqOxf8rc9UdxaNx4I8KHbjKrAn0p1LZ8huZ39cGkv8azRKrHZ5V7Qto/fn9r2DGMBGLQncVWXFHsbu6qQiNqz3Af+V3nRcmuFlVaNe/pDJvDfZCIcqZCjCQ0FbtaNEf8sEZuk5O7tWaqmoZGWpbsxrNShEM4HrNQRFJvLCFCm9PjSnTrTBIzUMAbwmXrpIOq7bjqvKdIB6aA2nhVQG8jy9Hx68aUawcomedi9cQ8gA2av8Q/5FHkOlJEKlV1MTpRXIMxYrGINQbxTEuHEjkslDpE+n5WQWhlRNyhP1TY8HLnGh/z/vPC/T9tlGXcvnzO6hnFhVucYgCUIvyUgDOYujG6Va3JbW6w07nVaDh0JsJkH/Omf32mIu30wZ6SKRlQLFUM6ahnplw69ELiPFMWPEREoMYCRq1KJ2qlxg1PPDlWb/bGYqCxhk5NeuKOY3OWii/LLxURySWC1ZPdYh/M9rmN6NyTa8ZflBoCscC0gc+KlCEaIWhawEs6tkszkc8vpCAeoZkxMoVAFExWqVmWaDel3bcUzzNcEBqZAZeELIMP13696gObP4dCxim6w/Kx1uuQDvZ0u47lEbScEE+jdbat7tFIRaBjh5qqwT8Y2edmf933AgHzYnkgzSt2Qkk6eErmlahqxYumnwoh0A6DezDlNDz9efbmnqqzAlxGUKvQWdlEnX0yow7di68HZh3YQer8ZM4KjBNTS4wxwwTVsHcMUJuXwVDw62sn+NnmMN1Qy4mJCz5RXkZy+2s397ZwXJcIQyLVbG9ZKEmj6Tzwzw9U9hkxaYlD3ZBXLQqgcVaq+H/v6jgMw6Rh9kTLFV0vWz+4OBL4/jfL4hSKWpxGf3VKFiJLA0FWl2WExn3iSXDHma8FxaaReCua3rQuGQF8lGz0akdZxjJF7l2tSikRaEgXC6KgDkRC6BQWnSWc85Ga4LZPXgyf1NAzdQvhnNluv1VriRm1QtF4s2x4GkRt4+9PvFYq2jy9rvvmTT0VIlk8slIYE1tQ1ZtqApHJmACaNevd9GghhFMS0MJ2LCuGM2dO3y7yv02fxQRaXLzQNHUo0OqarH9AhhjDw5/kpcRO+0+SCaD0XtcK0oy7MZeyqFTV5sIbPP+YML0bgQMerGUXhYot1Ouc3S3khmqRBtWBqPoEXtaDRxpsWnnp7yQKS2U7JIAEpBpiqtRBMnApQFTBcfogicloX7htUrugyPucm+hBQyG9maJrmhj+Ymd/iQ3KcIQfwSxuhrDfAUo+xeISQcbBcv4F2UryVnpY0Z1AsY2K0LvczEVEKYnoEBEIICOtvA+8A/NVNrTjstsRwy60qEj8nJQZIGUJbErknnDTwXbixPb9W6OlZLpNc34ZAZZJNFE+yMd3tpWhnWB6xiGqIuVRVHKK2JDiCyoMzFgiJmF7eSDjldF2NowqC7a9LyY3rLkScrzNF5/8T5dRji7njpyqmLpPsO0Ju08BwxgRQTpFPn7vQGmnHQ4w91STZIejRZLS7e1QTkw6dI241m/1J8I+me6GpvYXonUx2hCtilYxcKZzaZIquV/n5xNPGPUUu+0uEc0TJ17I9tewb/hED3t7n8XNrfz37G6R1v3zXzEZr9SYzSs4foiLB58U/yFzLO55yhyrTtQD4+BAc7/h9Dvhc1J7/j2mn+zOBIrTM+PpVZ1DL4U4vj8okBuq+qkc/rkRWLS69zy67cdZmBeTX/YrHT8ZMO8gOncK1Lz5YvmZPJS1cjVkBspH9ebfwPU/bhhd51RtZ9rn8ZqcGOvw3k2y8Au2nH9VEJFeWhi2rt8I//HzpUvUX1aAmK6cbSsRLZrRH2/8NOpSgPcj+cx3JUWezQzUL/RqezHzhOUM7m1Z0Sf1xcrwnJmKnwHOJVK8yLizsLQD5IlNbNLDkW/0OxU9xr2vHCl34UIXkFjQG/S5GkXKXJiYR88A7peJYg4LQ0pDkqdY0KrKgzy0N7h5R5+f2f9FYweZESh7//e5Y/Arrfd9I6qSU/xa2wx3OdxWedNuu5GqP2XY6ktFsd0pCraFR3s+LsLkF+MEXkiNts6n/UL0lh9/I1GmVRT+EKklorgTkjfOrSFYRSZxuZvx8fEyzQYRvK7zIbgwkTynzBqFmjWzj5RtuTzcmgXaECiPmsrb051rPs0cZ+EBaNLqpGHkw3kdBKDzMh7K7MriZTV8NQg0kNOobjTLQl+rxabSISvselNKphCEktn+4AgAymLu5Do+VOwbasUb1iwrWNk1ClwMZDGU+Z9nxc5p9NtrydiOqIe15vlgKyj4IJQHST7clWt9nWZxhvqqFYQoFFL44PBLCNxguw0TZkddbvVqaoRBkVCiyq22prraQwhSy/l7bGGjVWEBnPcQyln2mL3MSiElbhbDIsCrzVKrdizEbK9dRfS+QOH/Kjp5jwWLofUKFd368NaPoBwEgY6U6SAm7kByYFvqGYSfBxjR/4YBaRSF6vtEkfMamEkEx5a7SnuGgkVOgsbvAOyIxsqF2yj7CJVchQglWy06irsD7GhQti3hYHc5d7PztyxsnQgu3dtPR9z4Y6UyWRZ0kT6Y6TVevK5WKxoSgSx5gLZkBu0Roq5foup4QgsFZKWzCedvY7ZHf4VEEqTDkHzOhUpQl9PgiKpQg9WrC8JE8kl5ZybEY0WwJRurTeG2ulOIZ1xD8vtxjc369TPfAuG5fOTtbiPNJ64BPsfD5fre4KXI9TsDVQyVgoCBTmzYgw8P2++6/JQiK4lTARgv7QZD3emI2onuFrZCQ4X8IZ1XJHHEcWqBuw6CzXqO91pCC4qOxB4bV0UgEMZBA9R9VpR1TWnUDhGQwvtZ07a1nMLxY3OSdSTH0KH+XVQQQueubEesYmVNvYbTQ+hJy8B7IH/UxbY7pWtXqGBJ/g3zhj2bbri2LWiiia7vQchT4vYUcadxTbgVvbOOjlIQMIRi9Po8SZV7RxMkAyS2yXK44T6eYhseebtm87YR64+VJPTQ0DgmGhHTK4ImgvLshcqeZJUy4wxkzxmOPchjAS+imY90GTLWm8pfpkJpu13hFGaED1FtbWeyvr3rzG8xf2QB+8I9wuyhITAIwBiHQdfGc6nk7XzRIlgYAqWx8ESHNRsFjHliXlPCcgh/2O05mrt8bisVBcScUok4zxdofvJAMMU5faXG2I4xa8ydq3vMrEAtg6j7wTMazcCcxki8FLBNBoRSWwqFJEoKYBzXxFr8SX19ixA3WTqtA1O8Z2CIXQlByrgOpOL7WnBggMUhZTLQkIjb7GVhuw4FGCHFEmGbO2iUUR2KQv4kRO9rBW/01ZgZ6h+wdo2ChLCVyXLvVI0qLt6RaWE327wJLAAS8sDpVmaKV6ZYDRk3Vfx5HHrSVwFckcM+p0VjJ0WVNFRlappljTSmar9WcJhCZAKw+lhJlwrA39pUfXIjaB+A1aG3I6/58yINh6HwOwPjQOf9lKb1Nqc2qruj9C5G2OWhX+5pZ6v+ErY9L/s6U9wADhvmth/3ndX05+9MtnX0coAvgZRsMMIXLdoRWHJVi7DUOSHbzTNmCMDWBsDXMpNq+cjdkjU6c7CU9XgQlMJYHOS4kb0sldys3QSPneQAuR29nASu8vByu0e4Mh6+u6puocJ0wQq7PJUwG+iYzLYSkUgAIja0aZxmQqMFLJU5kC9mAeY+vI93aF+VvV83Z2ZJ56PF5AHtSs1DhGFs+lvN0+wMyRz+S7a1oTie5RfIStzRbz1fk6Yimzp4vdwwjS7hrGU+brreevn02rmcmg9ToFUz27uiM7rJdemrv9oPuI9k0l2AgHnTUrB4Okp1k+As3oKF+qkRxY3hwN+VKyBA+PnCM6ynv70wHmNWAIJj36ddniHRTU4K3nl4HHzyAgPBXArSdDQVimb0XMugZQ3CrmK4j592sgEWo700hoEQSb6vPfxQ6ChDHeWCF9/mc952wkIFMhu0ev3swnKLr6Vynus3vnViH8D1FQgEwxGFpiF0V9+LJ7nfvPu8MJwisJUeUWZvZt35CUOdE/te42b/DUnwG+IFhJnnMJw/+gOCzq2Xcagrj36QtKrO4SOxm/DzpK2HrBsPPiav1nwaE0N29HcCQ1fx/b1O9WAAa+Q0agNnhPruh50Qt44RQoY+E2AreB5XbJBBrQFnSa4Mfqcs2IuEEdXDvA13by2JwyfF5fMEn7FPF6ObG+RNaRQi2p80GZBBPGhaSdpVt4/u/jR+mRH33kDrAzw9qyih/+zerVWiPeb/EbTaiywKN+qfCSOZ9sWMO19FToUCkEm8qQkYKeeUQ0RTARXBrn1nLhzhzCNK5XL2+iWOWjOFI0/aEkK4y+AVWo65woJqmGZTf1vvrgBfA1m3ZjBlHrrCKC5IUlK1ICTNZpwBiF+kbAXdj3QPVMOC6YauZq1R+iVdJFssZqI2+zdr06Mmyq9G6SFtjykr7/6sG4Kg3hWL3TvT+m6dbPOIm8j4XkBONFrRuKmkyDv3KqUug11BOXlEJon89BGbNn79/Sjs4o8FiVgokcTeDkJGNVJylNo1xpZzs8m+TYa7tvKqqDq+/r223wNWNTqa5xIk7QVzHsVaslbhhRJnztR6pCFhNa4mreLA6VdeBeBPdMbkATdGfPtLoLDxM75/Cjm3H1GfhJEy2N4C8BvGItDAC/HmoXUl20VEK7/5dzXDqhSrw6wEmExAQDJiBPtMSJ5Brtuev6MqmXdBQ2QFkBhUQqxfw6zn44FQZXoXnt+1ZZx0wkc+ItUS1iuvV235oIjapAC96WGVyp1r4VWRmGlWi6GHsiteFROerbrSDxLWjU5QNcN/Z+v/FqeNuFPTHGVnMnqhtPPpHkG8+9BFVGxa7wgfYwLYWImP7obgUccCvtIgvKhT3WpPXj7Wqa5tdwRcHJVitShUGWj5J4CFKFcMJDkKXC0pD+mA8wVpRBBjggy0fc/Lu/wCBbPhi3tb4MsDHBceh+mqc2kiPAS+PlFgBsL1YBTi4/7CUPugiWKwESvgYIzDTS0kz8Uoo1998tW2Lz0xZ+pdGABGQBuSiQgQTtmcH1lsIZLphmVLOg15MKEGKk/qcVVxxkgzN+GEWEfgAEsbkyvnIAa2zKbEyNZbJXul7/vmQakpijdcUuKAMMZuq4R52qsiFneGBdhL7Ngtpb3kHscbbiEqGYHDrfApAOKUxEbEKQPyz4hwuiR8OoAKXoE41Rb+R+H6r1Jg6udG4zTDd3pTuM2KsPwTFWMBdjeo1RVJlUgh3PNHq2ZZWgc6LzJwSEfsNwGJGsk40Nx+gTjGHlRJr2eMKpS7quyFoUWYq4L12muuhzlrbe8SH1DzZ+wkpjtZwXUQqwpVmxMy7AAJQL6rREEflgup7dGfWy8tFDh46W30yhfl4YCjhSVcPASqWWYBpD4nLDoMRa1slBndQUXOjvzAn2wygx5BrjYMk6M3+syX1wPwxJzI1aSKlcL0aI4/16xFMUy9L1Os5y7LDAQc+39tywY79m0h9MTAkV32ixce6gQKNAwbaSjpKGjFU1AMIhiM0fu//v8eoh7cLffzYf3hIZRR0OZg9QyuSbzqTUPnmQ/mawTJ7bTI0WzbcEfp7MfAiv7f+ustH1c0+Rn5LRJ+a5l7Fxqv5wez42qktLsIY+avincAz0oMs5Qh4DjSEhkHd0rlWtuu6fcd6tu+B7kJ8pkjPRK+w1BN0jYLbZ1qIyfszFFIU9mRx4D9u6NhkpvqDTNtrq7tnwKStflGxnr8xdG2Df0ErKfhDdrE8OsE3b3Kk6L+a6BGLRsJJygPH03/zndaly22TbSIZLzvZ6ywY0ew/3LrVJsh4usaIDgi+HuiNGNEzzS6UNg66jd5yY10eTUNMWiwOMg5OCIBGELOnvRT6c4Mv0wHPbNnX9Uvt9dZwEBxd/JOF37ERsVJbN3KujKzk/QQ6M/2V6/uduo95qt5Nwv5vZhQx0Cb+6GDj8vhmVU53XDg5TY+6Ay9KhBdT7A4erYYNg4NXFmq/2fFTW9aK+t3+6k4e8Xn/RMm+Si+CX4PH5IWDEauZCMPLpMPrLspfe3/tyff3NnTNX6brnbxydTJ8cyPlHky3PgW6o7tBP+0CAkO4W2QVglq0UCZ4KEfNEulKm198J6TVbgAQYF4oqvbx2exTix49Xjp469bySTlW/NqAmBrGPhHX8PH1mBGntxsV+vyxFYIzVJIzu5CnDl14K0fS6ZsEIg2VXEs+NBDGfHlCACo/AERc/5JuD5OvEp23+KkUu7dqGocchjYboY+nvUo3GDfMsMtLrlyReE7RFg+PWIinoAFMRWZ+FrTIek5Ympp10gkewnayjBalrjVWiuXVpTh6PbaVxQMN4zo6uVYfDDROabjyulJwkjs09rFKHoMCWNrpl+WkCEwIINqkGCoz7OQwzkp3HidnCxTSWotrWBwE0dzcPPvAYXqgYq6uAMKGsGVqG6JBgXMmOeZtu+W5aDNTfs4JuerTdjqTNqMqs8wjAyORmu58eArI+t0GyArNb47W+a0WKmm0bssMjsy+o0HYUaUEtSTzfD33dGA2TSEJcDG0YzEU3yHw4aILqpp8firFIFPjN3J35FBMCd52Z4VQSd2B4CygZDFpbOv2VSpSfaXZLknN/8L/A7uu0KSKYBwuutvUjnmHGmTvrURoqimHrJcHcqVNiqF494mgNd6adWR1CQ+WZHsW9YEGFCyWlXrA6DDFzuW5Zmf5NTFXtvo3B9vNhPwxHmzvtKA0O2f77d8r51tjOQQSjoG0ZDRMxLp1YqC0e4jbtSM6I0QRCxOSgsn82QN96fDC1j/avqSOGICQaQMysmAUd3mEeiTChdBv6uh/A+OZ4aK5dm45fpoDRsDVml/t31e6lXFr8FX9xvcGguhXmvSlu0wuwWK2Km+1OpyfFrhb1YTbb81xdH4ijfomK3e/9U9cIyMNmTXN3ojumpID+ZawpGgwGYtb/0KRU8qAppkwHhMmCsNDpgsuiYtgRgyYIksaZUs7JLTEHI5HJUCIPIA2FbKNZxrItwqtlP560Xr5+7kO47dOeHVS95/rLwzlioXS24fVzf0vvxTr8WZDtyJAwmcqeXdNI+Eiqt6cWlceLji4f4feDPCkaDZ2PX+FJP4cslHmcxztasN1rhZhoH/M3+GYaHWRAhuOOk7ceVmBVIlpg11OM1l2n7xm5/HG1Xc7wfLPpvWmAgSoN6h0XYonW4jwlf9BrpXcbE2gbTSkbrkzTQ+EVc9SDlOcBgJ0sCtrsgfh0FPbQ6hYx90MvX8yt0ajR8H6FoB6NZbLrHcCE1UMXgWNxWWRZWUY2AgsSytgB7HqZXDRrgIQb8wqAEXcf/KVfqi5Ez1k+9/8Mwmp33LnfX4bLnQ8BzPTVKGp9pKfy9fQQKR5nYOagIzpMbp9H+ws80n3XCb28Ju79uLESNZ72k42OtDIG29TaM3Byf9U9ifdn4E6fLveXB53luV3BHmLE6rdhe3FqTDT06C9/tBswCVPD8BzBF4xJ97vuFuFq54MjV/7CpzzYX2i2sfk0/+08Xm7hOAyi9useMpeGy1vbw+sQcj9nNF9fAWGH4BaohBqC9oTO32IwBrYJ9P3+4Y/wk33pCK/qKzDvAEYs7M+Av2Z70/5SvEBDqO+jEFDtX+Xrx98++/GX6AR7ZiPWqb8AtQR08wcdzMBJ6mdjIJLvy+2T4XryOVcYrILG952LbimGZT5f4Jv6HBWhK3C7JpCSeI2gZ1GKyeOr9DgIh5tPZSXp182KbzIAlKcyDJX2MuQVGBXDYWrJCt9vo88sV8H52LcfUemgS04wV07KcK1jKgYo7JMDCqHcH5IgGAiR8hFcku0Pz0682J59X6e2c/tXvFklyGgmHhjXj7+qW4LFA+n55Ki0E9SL5TacReBs+PC+/qjv9NSQg3WS05cutf+qdqJJo9lQwrLpvbhMeAC0Mf5LrVc9nkqvY/b6ocn/RDqahybVMf13cm8jyXCD8bX0H6Ecl2k80p9ovnZcG0VSXMQEDdTAdJnhyU+yEwEOQu9LjcZEWnOG/Uw1yys0THFjwBH6UEG6l6KhOwpShlYqHaEC1mbTQ85ZKidmDQ2jzqMR99/Xk+xkvXCXQ/JX/sd81X00RVyJ4N1Zi+wsXlVakDTcAWP8HEtWkGyVh1z6qRyBhTQuq9nktdsVEMXUgzFCsRpVO6rMWpriqDFoCEHyroQex708ErHf9U3pWyJgOZ/0EAwVaZFKa69AjjVNoAFjqrUWQ1FbsmubJoLN4YMdrsuXfdLTtGaK1Ac0vZPhmZOwPUdKskwAAxhBBzfp4+5jq7YTJ6hxhUQ37Lmz7Vpgmqcbnt1XOjTVdRZoBC7BpXDNpOvH0zzFcAwqvAar2EEYuGxblczEot5cPEZed7xW3l8JJSFBBC08HTdmXaT2cFHpDeKEVIIxYaPn9sryMR9cq/ESLQUcj0sum2kJKU99xOKsN6G+W9okIDSrhZkPOYNaH8OQh7r1f+8MFsS+1x3VGIeivzdaE3ge0T+stynZ2G7jpt5o1xFcKtvLA+XSpXYrgxrV79a6uDpkK1UMM82jj6Gug9UTETingcECTJQX4ShV5Natw77nXlcXGzSF1CbBsODoQ63zdhRFYYgYk0IblwlAmUwU/y3KZYaG99wi8AU/ZsuFHB0Hx3troRC6lzNGzw0ooQGKPpXa+s4YeF3LBSKkWnL0uXCMCYh2tIigGaaHi68Ed+hsRNP6AJUc1ijlFSdCPF3tEbVLgzJ37gkYxneullHvoeA3Qv1XGhebKbfAn6yEGfhcBJhp0uBgNFNrEtKJQqE3zwkf0ZEfnl//3r5+iM9VHM5fv7+fRCk3M2nGcBgMhVXJN/obE8As8G0k8irKyyoCFY1bXWfmIo+1tFQY5a9EhfnFNbUV/W5wwdqWPcIBaDywg1XuS4zNFY40EWO2lUHeKz1Af64ShnFSNKPEJ0lKJBH0C55Gf9x9L+5UBCUoB6lDRILSeLKib7aq1cc4ioIysTBxnTD/vJ6g6XTklvskFVT2tCyX33zz6VNR3LRAO6sAGpK1vSCM4lv5NUGGy3ASTg9bFyPRiGwaew41Hw+aJys09MSuFUwBZoip0nV7wQ3WCboYV1n/xUbmN1ydQJmbdjxWQsnoa9Jr+wsEu4e7rZ2Bi0w8OkDNHYdZ7S1Gg16V6BacTzQHXfSRShdRsGYrWtnerJxSDRjGrj8bjKiX8MgkdyKgXHH80WLAMecEvTyD88u2IUvifsQzooZ4biwysYXO+Y/wJl46DNFQkrhm0Mtrn2Ar09Syb0ju8jO6otzGvGDlVzgasZyUK5aZyOVLFZQ+TiaJh1zHhEF6T1mBXAf58sZJqlvQl9BXIU27diFoXVimPXhJlVPENRiAhcNSm1CK/oWFYtiQTkjRjMIo6FQu2ja7kGs35VK87xohaoCsUc02tJPOObLjgHricfq5a9b1lCXxYOjxl8UsrGxQFjQNN1Q6ss9fG9+2jUFjG9JUKNNsnVLeiRsnREsASLs4FCVGNcqxGijOfNx8FUc6OF8/ASdPNDkwvGHrzoG5RTY2O9Gn6AHbKyDUnUiIV6iWbkuNw3ckfKz8USqRTcIjaDkIJvTVBRQTjqAShSw+BHehFiBU0FK4lqDGRIh1yCT5GqubZs7aZDUde5DuS4bkpReqKgrCMsreNFz17HL7HTcTw6yNjfFft9qNiihQEQs4s2xlsPfgte766JHZ3KQpnsr5VMgymvBv7pM3Xg0pSg2PJxhIo+ykQDCZPAG1mN14LoqoIY6YBoJ8xB/rd3kK/i5Di15Vbifabrvkf91O+9+wc/9/TB5+nNo9INkvo593YGOlo+Z1IJAICN+QN07Z11vOl9LnG1vx/697PqvrAQIvM0MD/Gr6omm9Xt7Uy+6mOusmIR9yY5rktkgXkwTcWryBrtPR+O7jUei6MCaduyaug5R3r8pWbMmEL0PWDTdKYs1mQRopoXCJ5/MIwA8KbIdo2l6AomwK9QWmAAvHd7nv1b6QsjNzCKgxl++hqdNrYAEr1009kaB+PNGAPpOzpJdrU0XH+pZ2FpwbnZk7H/fPfksh+iSBGgA2J9ow2j/tm5dYM5+4oiHIjmZunSRqBlzCLYGtmiCwP4hAHIMPZpHtvddt9QU2iGrcjqkSPZMHAo0FDJbrz8m0ZU0mtkTiqABP8NPrpGwNf6ZcIH+PPeIInyWr2h9j72pUEM5srMBQlBMFfKFdmojqV1L37r6pi0G4N5Wb6c3nl7UyW9vhUGgN9wu2ymcdRbnQ/GP5neIhIk5ccohfWPXia8JZsjpNfoPnZ1HqmnL7kOT/qUb57DPQ/qCEfBEo1rhDBd5sxH3z4qIN++UBcPDRSgznKyu43zMA6Jf7p6fqSoOOiPtRo8J7azrdQ+8mHgNDQv8zzAXoY+VGkivOVxhGth1dVnlZRow/FY3NnKGdDK9ISqndNc02R0RiQ+EI98iBmNIYYp0Ykn5aR7wz1Ce7BuImOxPeFtJ95iE9Q1eK5XLnI3/kg5ZM3Ki9a/Dbm6WZanwPEMUiekGbhOCFDQkd65VRnOUCoUUE3TAQKinBcc/3rwVMuZKMDcz+cDEpAw4QRt8OjG0meH5T1CTqG6pxNrGTIBgNAxzBK+Hw2qMK4yZSYkaukc+UC01OIuI9pEpU9VAJAG9SYCR+AzSsEGYrQL4ZT4fg4yXEh49HsNxAsI+WL9l3+z+bzVdyj02H/O1Sae5zJhuYuKBlwjjufvZpI7SimgsQuiaNoNPnklZwY0+bhI/1hpoC30OILmrk0G8SQbhYUW590FNEBUEdM00d9lFhJjgIOTEhGKdy5JaZ6QKWpHbAmCZqMbNzSwlTBqdaHGcN7VmRDUdeeDZz6Ga7mPDE/NxsorWYOVyxQY125qIitMR9w+E5mltzvBrnWzI3k7yoAHpsnG/IXrXNvziwqNXedE7gqXYf+Z8WF/k7o+lFZpPznN7gzKweiHEF//F3sfX/2fdrRf+C1qAKSQagMZocMNxq6XXy9cxKdNcUXnyNO5zmrUa8mclKxcEHbc7SGaht4B4+QEt0RluXwNH/BcEhOPxPdFjBk/Qv8bQgptT3kT16g2fuqWDry7kj8ns3O3yrPAKW4QfAz5MTKXVip2L20TCfKLmrXZSn4fsHtVa1ODmE5zquKruDi630YlEXe1mAD+7pNYBy0VsBAdNxXxa/DTxNrzd/gGgRXODndS8DDDcTuChgKgXDQ0A5LuQNSEOFPTISjOl+AICCMcyFiSBiCYexGsl6j6Suw6hyJpGOweENl4c2JEWl9bkuPAw0AzJQPqQjvvgsmwZZBUADjiAIyBouTw5qIYmxECXxPpZ/sTcJ8qF0bPWCrwBlXcIM+VAHZXrijHPNITf0yj/794NuwWd4gP9wMo530PmmuOakEyYlx9q78mTNUQeD3cvcV1VzYelaVAJ/WUAwTiyA5wfQlVW17iy9F5WAIGbH+Ul5zJ9/7ppECIDh/IBuvVV6MfY3bIR4BYAP/83tBgA+OhgfPIxPkaEzhADIgQGAAL0v36zetin8fydGLO5HsWbbTHx1FtRW4L+kd31U1n+DcOx4F99DB3Y1PlaeN1gY62HPoqA5vYC/Cj/WTUjqoIM14MMn4/4aZBAuLOyK1woCe8iQxnBFW9af+QaYdRuvbVkJ3o/k2Q4Ith5CXxfcdT0ZxDEtDSIIY+JtlB9HiZGD/7GtJqKikL+N6CFbOsHlxeH/hcU2Nxnhw2Ht8aklpIpPiY1itivvvctFrsusMA6gFMX0yVPf/3RzUdQoUmKFZB5sOLdgUPYBhInA+wpuR19gVIBULLMmFbInYVuLuEjNQpapiCoeXdkpF+iHNOWAv2ZqQ0MLkSFVJWDIUAR60IActGCFaIjaWZUqsIMeIkABkaYChta6ROOUPBub6XmubAsioiF3QXr81PVVjrOkJaQgWFU4pPE7kkpNNpORxYjLAyMqAFQcrw9NGf+QJtNR+wJzsmhaSE8qipZ3AP+uWf88eCdJ+Xke4zoVg2uBKQFcrU0ZIs6HnS8A7OV+2xi3ji2DvlzI6tvngmnnz6hY8ExvvHWTudTW+FDY5DETcM6NlYJjnGNE3uFcGoyXhNc9jJXWUz3S/8M2s4yP+DMXvXUk8ep63vPtfz1cQIsQeR0prXAsQWs0a57J+o4HFoZ34B1Yq+0bcFHkPI1QnwRoeK2kBsqCyrq3NJAuEEABBwA3D5YfghDUpxAM2d6EELhqUwhJZHWEULCqJIRGW5E3JmPI/zcHARD1ZwgCeL0MwQCrxyEEoOZiCAnwOlGDkhCH0N60L4QBlKwDbNNgCAdCMh3wTT0hAhClJEQE2kSGSEASYogMFJ6HgoDMsRAFlYUseDutoRA0ElnodkQhOkRoGsua8Bq7/mABf8hMc6YanK1OR5psWrNQJZAe2nD9wI9Net8RWYPqdUIZYp7am5pqmtl47H2ulNCX132iIyJI0FPnD6ckyKmDmo7h1bpp4po22JiwfdDKyUYhWmNoaKMU38sd2no0Xsq2PC+ilU3rzbXhKKoncRPrBScRb+GpZo3mmj3e0XPaP/U0gjbYPpEMKx6orLDyimolNywmke+esYp6EMT3eexV085qaeaPl9GMJHNRMdagMgEa1e978szSC+UbyGasKnvw+iqLlp0PmWN91bDTxlxpw9RBtOiu6ubpqg7uROibd93QWgTV7psZd627bpy2S9+zEx/LW9Dcmx5PGgxPD8c0eL4wEobB94HBeRW2q7TDXFIyAXK/UqhywUWXKKmoaVx2xVXXXrv9vY9STee6G2rcMs9Ou+j9zvBC7h/ObT+o9SMLqxixfmMLAkJCKOB6Afe51GvWZBW3RC08XvNCmnxtj5IkWQqfO9q0Gxs0GCM1GJAmnV+GDpk6jdOty2rj7ZblD9ly5PpGnnwT9Og10QgFChV544jiYCHc/9vAhZMgMjjhpOVWCH3NePkV3X+tZuMkCKIoWCEKFVVhookuBqDvCv4JK7U0CpdWEQx5570PggXBxbMVkrVE1jhtKhJoQsQnUlEQIFKiTBw7SnTssZfTGWfts98BB222xTHHocCDkF4GGRXNJEdhZGKygZgh89afDhEQ4lug3DqOWMDKqhjEcEwzxQzTzdSfWNko9SpxipddDjmVIJfcSpRHXiUxW4JZ7nrknvseJ1kp8ilVaUqXXxnKVJaylaNc5SlfI1SgQhWpWORoOYiupT/W3VXP1NSmqSJxoapqc1u322RWZ0XBPWIXXsgJzrkxQlAs6H5W1f9siTjh5We9kb66bLxCvdnX0FK/3V/JyfZon5g6NwtkmN13mIauE/aTlOHywDfudefKfGCcHD0u3+l09JQcEIhn8iYgnpPGqAPD3R+6FEJ3ESWQEMYZIjLcRIyI6iERiOQkkVwRiSATOiMCQQkEQQYRgRiBgKCTAiICgUCMPuhlCBmOm9AUdtf/gKa27sT4XtMUUdheQA83yuSmPQQtfYiKpkx4kcrtcyzDssuudKb8ZagvMJTY34ZqWeaT+YkbvREYcXiGMOJwj6D8bUiSFG6AIaGzUq5FeFvfpn731hNKp9Ozrvt7IbPr2aNpT6npw5ReR/jPD01z4mpBpJXneqbtYUGylI5p8bWXRi+b0a7P749emIx8kWfEwadlaT0fU0b3++uvzJIoev6PgCnjzFjylcYh1F9c7aElq2pNad3tSUO5Eo1O6Dk7+z96yONYf00yrFn6pS//vD1kjqAEpuDx+ZArnkK0YPiXMhkYAAA=') format('woff2');font-weight:100 900;font-display:swap}\r
@font-face{font-family:DeadwaxMono;src:url('data:font/woff2;base64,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') format('woff2');font-weight:400 500;font-stretch:87.5%;font-display:swap}\r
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
