// src/lib/motion-core/multi-cursor-builder.mjs
import { createSurface } from "../../_shared/motion-runtime";

// src/lib/motion-core/multi-cursor-builder-fonts.mjs
var documents = /* @__PURE__ */ new WeakMap();
function acquireBuilderFonts(owner, definitions) {
  let cache = documents.get(owner);
  if (!cache) {
    cache = /* @__PURE__ */ new Map();
    documents.set(owner, cache);
  }
  const leases = definitions.map(({ family, source, ...descriptors }) => {
    const key = family + JSON.stringify(descriptors) + source;
    let entry = cache.get(key);
    if (!entry) {
      const face = new owner.defaultView.FontFace(family, source, descriptors);
      owner.fonts.add(face);
      entry = { face, users: 0, ready: face.load().catch(() => null) };
      cache.set(key, entry);
    }
    entry.users++;
    return { key, entry };
  });
  return { ready: Promise.all(leases.map((l) => l.entry.ready)), release() {
    for (const { key, entry } of leases) {
      if (--entry.users === 0) {
        owner.fonts.delete(entry.face);
        cache.delete(key);
      }
    }
  } };
}

// src/lib/motion-core/multi-cursor-builder.mjs
function createMultiCursorBuilder(target, initial, CSS, MARKUP, FONTS) {
  const scope = createSurface(target, { css: CSS, markup: MARKUP, width: 1120, height: 760, responsive: true }, initial);
  const { root, on } = scope, owner = target.ownerDocument, browser = owner.defaultView;
  const scene = root.querySelector(".mc-scene"), port = root.querySelector(".mc-port"), pauseButton = root.getElementById("mc-pause");
  const fontLease = acquireBuilderFonts(owner, FONTS);
  let options = { playing: true, speed: 1, skipIntro: false, showToolbar: true, ...initial }, dead = false, visible = true, embedScale = 1, announcedPhase = "";
  function normalize() {
    options.speed = Number.isFinite(options.speed) ? Math.max(0.25, Math.min(2, options.speed)) : 1;
  }
  normalize();
  let innerWidth = scene.clientWidth, innerHeight = scene.clientHeight, scrollY = port.scrollTop;
  const performance = browser.performance;
  const scrollTo = (value) => {
    port.scrollTo(value);
    scrollY = port.scrollTop;
  };
  const document = { createElement: owner.createElement.bind(owner), querySelector: root.querySelector.bind(root), querySelectorAll: root.querySelectorAll.bind(root), getElementById: root.getElementById.bind(root), body: port, documentElement: port };
  const PAL = ["#0d99ff", "#9747ff", "#ff24bd", "#14ae5c", "#ffa629", "#f24822", "#00b5ce"];
  const NAMES = ["Lei", "Ada", "Kai", "Momo", "Ren", "Yuki", "Sol"];
  let seed = 7;
  const R = (a, b) => {
    seed = seed * 16807 % 2147483647;
    return a + (b - a) * (seed / 2147483647);
  };
  {
    const chips = document.querySelector(".chips");
    [["Three.js", 0], ["WebGL / GLSL", 1], ["TypeScript", 0], ["React", 6], ["GSAP", 3], ["Blender", 4], ["After Effects", 1], ["FFmpeg", 3], ["Node.js", 3], ["Figma", 2], ["Python", 4], ["Playwright", 5], ["Web Audio", 2]].forEach(([n, c]) => {
      const s = document.createElement("span");
      s.className = "chip";
      s.innerHTML = `<i style="background:${PAL[c]}"></i>${n}`;
      chips.appendChild(s);
    });
  }
  {
    const h = document.querySelector(".heat"), G = ["#ebedf0", "#c6e9cf", "#86d39b", "#3fae66", "#1f7a44"];
    for (let i = 0; i < 53 * 7; i++) {
      const s = document.createElement("span");
      const col = Math.floor(i / 7), r = R(0, 1) * (0.5 + 0.5 * Math.sin(col * 0.35));
      s.style.background = G[r > 0.82 ? 4 : r > 0.62 ? 3 : r > 0.42 ? 2 : r > 0.22 ? 1 : 0];
      h.appendChild(s);
    }
  }
  {
    const av = document.getElementById("av");
    NAMES.forEach((n, i) => {
      const s = document.createElement("span");
      s.style.background = PAL[i];
      s.textContent = n[0];
      av.appendChild(s);
    });
  }
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const io = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = (t) => 1 - Math.pow(1 - t, 3), back = (t) => {
    const c = 1.7;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  function docPos(el) {
    const r = el.getBoundingClientRect();
    return { x: (r.left - origin.x) / origin.sx + port.scrollLeft, y: (r.top - origin.y) / origin.sy + port.scrollTop, w: r.width / origin.sx, h: r.height / origin.sy };
  }
  let Y0 = 0, VW = innerWidth, VH = innerHeight;
  let origin = { x: 0, y: 0, sx: 1, sy: 1 };
  function refreshOrigin() {
    const r = scene.getBoundingClientRect();
    origin = { x: r.x, y: r.y, sx: r.width / scene.clientWidth || 1, sy: r.height / scene.clientHeight || 1 };
  }
  const blocks = [...document.querySelectorAll(".b")].map((el, i) => {
    const B = { el, i, k: el.dataset.k, n: el.dataset.n, s: 0, dir: 0, w0: null, att: false, doneT: -9, last: -1, top: 0 };
    if (B.k === "text" || B.k === "head") {
      B.html = el.innerHTML;
      B.txt = el.textContent;
      B.em = el.querySelector("em") ? el.querySelector("em").textContent : "";
      el.textContent = "";
      B.pre = document.createElement("span");
      B.emv = document.createElement("em");
      B.car = document.createElement("span");
      B.car.className = "caret";
      B.inv = document.createElement("span");
      B.inv.className = "inv";
      el.append(B.pre, B.emv, B.car, B.inv);
      B.split = B.txt.length - B.em.length;
      B.inv.textContent = B.txt;
    }
    if (B.k === "text") B.D = 0.45 + 0.14 + B.txt.length / (B.txt.length > 60 ? 110 : 46);
    if (B.k === "head") {
      B.T1 = 0.22 + B.txt.length / 34;
      B.D = B.T1 + 0.38 + 0.18 + 0.55;
    }
    if (B.k === "rect" || B.k === "card") {
      B.cv = el.querySelector("img.art");
      B.D = 0.6 + 0.38 + 0.8 + 0.3;
    }
    if (B.k === "kids") {
      B.kids = [...el.children];
      B.kv = B.kids.map(() => -1);
      B.D = 0.25 + B.kids.length * 0.15;
    }
    if (B.k === "grid") {
      B.kids = [...el.children];
      B.kv = B.kids.map(() => -1);
      B.D = 0.3 + 1.9;
    }
    if (B.k === "carry") B.D = 0.32 + 0.72;
    return B;
  });
  function layout() {
    refreshOrigin();
    VW = innerWidth;
    VH = innerHeight;
    const saved = blocks.filter((B) => B.k === "head").map((B) => ({ B, raw: B.el.classList.contains("raw"), morph: B.el.classList.contains("morph"), transition: B.el.style.transition }));
    for (const { B } of saved) {
      B.el.style.transition = "none";
      B.el.classList.remove("raw", "morph");
      B.el.style.height = "";
    }
    const scaled = blocks.filter((B) => B.k === "kids").flatMap((B) => B.kids.map((el) => ({ el, transform: el.style.transform })));
    for (const { el } of scaled) el.style.transform = "none";
    for (const B of blocks) {
      const r = docPos(B.el);
      Object.assign(B, { ...r, x: r.x - (B.tx || 0), y: r.y - (B.ty || 0) });
      if (B.k === "card") B.th = docPos(B.cv.parentNode).h;
      B.side = B.x + B.w / 2 < VW / 2 ? -1 : 1;
      if (B.kids) B.kp = B.kids.map(docPos);
      B.last = -1;
    }
    for (const { el, transform } of scaled) el.style.transform = transform;
    for (const { B, raw } of saved) {
      B.el.style.height = B.h + "px";
      B.el.classList.toggle("raw", raw);
    }
    wrapEl.getBoundingClientRect();
    for (const { B, morph, transition } of saved) {
      B.el.style.transition = transition;
      B.el.classList.toggle("morph", morph);
    }
    documentHeight = document.documentElement.scrollHeight;
  }
  function pose(B, s) {
    const x = B.x, y = B.top, w = B.w, h = B.h;
    if (B.k === "text") {
      if (s < 0.45) {
        const k2 = io(s / 0.45);
        return { x: x + w * k2, y: y + h * k2, t: "cross", drag: 1 };
      }
      if (s < 0.59) {
        const k2 = io((s - 0.45) / 0.14);
        return { x: lerp(x + w, x + 1, k2), y: lerp(y + h, y + 10, k2), t: "ibeam" };
      }
      return { x: B.cp ? B.cp.x : x, y: B.cp ? B.cp.y - Y0 : y + 10, t: "ibeam" };
    }
    if (B.k === "head") {
      if (s < B.T1) return { x: B.cp && s > 0.22 ? B.cp.x : x + 1, y: B.cp && s > 0.22 ? B.cp.y - Y0 : y + 12, t: "ibeam" };
      const P = popPos(B);
      if (s < B.T1 + 0.38) {
        const k3 = io((s - B.T1) / 0.38), c = B.cpEnd || { x, y: y + 12 + Y0 };
        return { x: lerp(c.x, P.x + 150, k3), y: lerp(c.y - Y0, P.y + 44, k3), t: "arrow" };
      }
      if (s < B.T1 + 0.56) return { x: P.x + 150, y: P.y + 44, t: "arrow" };
      const k2 = io((s - B.T1 - 0.56) / 0.55);
      return { x: P.x + 150 + k2 * 10, y: P.y + 44 + k2 * 24, t: "arrow" };
    }
    if (B.k === "rect" || B.k === "card") {
      const H = B.k === "card" ? B.th : h;
      if (s < 0.6) {
        const k2 = io(s / 0.6);
        return { x: x + w * k2, y: y + H * k2, t: "cross", drag: 1 };
      }
      const fx3 = x + w * 0.5 + B.side * Math.min(VW * 0.46, 640), fy = y + H * 0.5 - 60;
      if (s < 0.98) {
        const k2 = io((s - 0.6) / 0.38);
        return { x: lerp(x + w, fx3, k2), y: lerp(y + H, fy, k2), t: "arrow" };
      }
      if (s < 1.78) {
        const k2 = io((s - 0.98) / 0.8);
        return { x: lerp(fx3, x + w * 0.5, k2), y: lerp(fy, y + H * 0.5, k2) - Math.sin(Math.PI * k2) * 30, t: "arrow", grab: 1, img: k2 };
      }
      return { x: x + w * 0.5 + (s - 1.78) * 40, y: y + H * 0.5 + (s - 1.78) * 40, t: "arrow" };
    }
    if (B.k === "kids") {
      const n = B.kids.length;
      if (s < 0.25) {
        const c = B.kp[0];
        return { x: c.x + c.w * 0.5, y: c.y - Y0 + c.h * 0.55, t: "arrow" };
      }
      const u = (s - 0.25) / 0.15, j = Math.min(n - 1, Math.floor(u)), f = u - j, a = B.kp[j], b = B.kp[Math.min(n - 1, j + 1)], m = io(cl((f - 0.4) / 0.6));
      return { x: lerp(a.x + a.w * 0.5, b.x + b.w * 0.5, m), y: lerp(a.y, b.y, m) - Y0 + a.h * 0.55, t: "arrow" };
    }
    if (B.k === "grid") {
      const c0 = B.kp[0];
      if (s < 0.3) return { x: c0.x + c0.w, y: c0.y - Y0 + c0.h, t: "arrow" };
      const k2 = io((s - 0.3) / 1.9), ky = cl(k2 * 2.4), kx = k2, last2 = B.kp[B.kp.length - 1];
      return { x: lerp(c0.x + c0.w, last2.x + last2.w, kx), y: lerp(c0.y + c0.h, last2.y + last2.h, ky) - Y0, t: "arrow", grab: 1 };
    }
    const ax = x + Math.min(w * 0.35, 64), ay = y + Math.min(h * 0.5, 16), fx2 = ax + B.side * Math.min(360, VW * 0.3);
    if (s < 0.32) {
      const k2 = io(s / 0.32);
      return { x: lerp(ax, fx2, k2), y: ay - 24 * Math.sin(Math.PI * k2), t: "arrow" };
    }
    const k = io((s - 0.32) / 0.72);
    return { x: lerp(fx2, ax, k), y: ay - Math.sin(Math.PI * k) * 14, t: "arrow", grab: 1 };
  }
  function popPos(B) {
    return { x: Math.min(B.x + B.w - 210, VW - 260), y: B.top - 96 };
  }
  function setText(B, n) {
    if (n === B.nn) return;
    B.nn = n;
    B.caretDirty = true;
    const a = Math.min(n, B.split), e = Math.max(0, n - B.split);
    B.pre.textContent = B.txt.slice(0, a);
    B.emv.textContent = B.em.slice(0, e);
    B.inv.textContent = B.txt.slice(n);
  }
  function apply(B) {
    const s = B.s, el = B.el;
    if (B.k === "text") {
      const q = cl((s - 0.59) / (B.D - 0.59));
      setText(B, Math.round(B.txt.length * q));
      const on2 = s > 0.45;
      if (on2 !== B.on) {
        B.on = on2;
        el.style.opacity = on2 ? 1 : 0;
      }
      B.car.style.display = s > 0.55 && q < 1 ? "" : "none";
      return;
    }
    if (B.k === "head") {
      const q = cl((s - 0.22) / (B.T1 - 0.22));
      setText(B, Math.round(B.txt.length * q));
      const on2 = s > 0.05;
      if (on2 !== B.on) {
        B.on = on2;
        el.style.opacity = on2 ? 1 : 0;
      }
      B.car.style.display = s > 0.12 && q < 1 ? "" : "none";
      const raw = s < B.T1 + 0.56;
      if (raw !== B.raw) {
        B.raw = raw;
        el.classList.toggle("raw", raw);
      }
      return;
    }
    if (Math.abs(s - B.last) < 5e-4) return;
    B.last = s;
    if (B.k === "rect" || B.k === "card") {
      const H = B.k === "card" ? B.th : B.h;
      const k = s < 0.6 ? io(s / 0.6) : 1;
      el.style.opacity = s > 0 ? 1 : 0;
      const ch = B.k === "card" ? 1 - k * H / B.h : 1 - k;
      el.style.clipPath = k < 1 ? `inset(0 ${(1 - k) * 100}% ${ch * 100}% 0 round 4px)` : "";
      if (B.k === "card" && k < 1) el.style.clipPath = `inset(0 ${(1 - k) * 100}% ${100 - k * H / B.h * 100}% 0)`;
      const f = cl((s - 1.78) / 0.22);
      B.cv.style.opacity = f;
      if (B.k === "card") el.classList.toggle("ok", s >= 1.9);
      return;
    }
    if (B.k === "carry") {
      if (s < 0.32) {
        el.style.opacity = 0;
        el.style.transform = "";
        el.style.filter = "";
        el.style.willChange = "";
        B.tx = B.ty = 0;
        return;
      }
      const P = pose(B, s), ax = B.x + Math.min(B.w * 0.35, 64), ay = B.top + Math.min(B.h * 0.5, 16), dx = P.x - ax, dy = P.y - ay, done = s >= B.D - 1e-3;
      el.style.opacity = 1;
      el.style.transform = done ? "" : `translate3d(${dx}px,${dy}px,0)`;
      el.style.filter = done ? "" : "drop-shadow(0 8px 16px rgba(20,20,40,.12))";
      el.style.willChange = done ? "" : "transform";
      B.tx = done ? 0 : dx;
      B.ty = done ? 0 : dy;
      return;
    }
    if (B.k === "kids") {
      el.style.opacity = 1;
      B.kids.forEach((c, j) => {
        const v = cl((s - (0.25 + j * 0.15 + 0.06)) / 0.2);
        if (v !== B.kv[j]) {
          B.kv[j] = v;
          c.style.opacity = v > 0 ? 1 : 0;
          c.style.transform = v < 1 ? `scale(${back(v)})` : "";
        }
      });
      return;
    }
    if (B.k === "grid") {
      el.style.opacity = 1;
      const P = pose(B, s);
      const mx = P.x, my = P.y + Y0;
      B.kids.forEach((c, j) => {
        const r = B.kp[j], v = (s > 0.3 || j === 0) && s > 0.05 && r.x <= mx + 1 && r.y <= my + 1 ? 1 : 0;
        if (v !== B.kv[j]) {
          B.kv[j] = v;
          c.style.opacity = v;
        }
      });
    }
  }
  const fx = document.getElementById("fx"), ctx = fx.getContext("2d");
  let DPR = 1, canvasScaleX = 1, canvasScaleY = 1;
  function rs() {
    innerWidth = scene.clientWidth;
    innerHeight = scene.clientHeight;
    VW = innerWidth;
    VH = innerHeight;
    refreshOrigin();
    const next = Math.min(2, (browser.devicePixelRatio || 1) * Math.min(1, origin.sx) * embedScale, Math.sqrt(24e5 / Math.max(1, VW * VH)));
    if (next !== DPR) {
      for (const key of Object.keys(SPR)) delete SPR[key];
      for (const key of Object.keys(NT)) delete NT[key];
    }
    DPR = next;
    fx.width = Math.round(VW * DPR);
    fx.height = Math.round(VH * DPR);
    canvasScaleX = fx.width / VW;
    canvasScaleY = fx.height / VH;
    needL = 1;
    if (initialized && reduce.matches) layout();
  }
  const SPR = {};
  function sprite(col, tool, down) {
    const key = col + tool + (down ? 1 : 0);
    if (SPR[key]) return SPR[key];
    const S = Math.ceil(44 * DPR), c = document.createElement("canvas");
    c.width = c.height = S;
    const x = c.getContext("2d");
    x.scale(DPR, DPR);
    x.translate(10, 8);
    x.shadowColor = "rgba(0,0,0,.28)";
    x.shadowBlur = down ? 2 : 4;
    x.shadowOffsetY = down ? 0.5 : 1.5;
    x.lineJoin = "round";
    if (tool === "arrow") {
      if (down) x.scale(0.92, 0.92);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, 18.2);
      x.lineTo(5.1, 13.4);
      x.lineTo(12.9, 13.4);
      x.closePath();
      x.fillStyle = col;
      x.fill();
      x.shadowColor = "transparent";
      x.lineWidth = 1.4;
      x.strokeStyle = "#fff";
      x.stroke();
    } else if (tool === "cross") {
      for (const [w, cc] of [[4, "#fff"], [1.6, "#111"]]) {
        x.lineWidth = w;
        x.strokeStyle = cc;
        x.lineCap = "round";
        x.beginPath();
        x.moveTo(0, -9);
        x.lineTo(0, 9);
        x.moveTo(-9, 0);
        x.lineTo(9, 0);
        x.stroke();
        x.shadowColor = "transparent";
      }
    } else {
      for (const [w, cc] of [[4, "#fff"], [1.6, "#111"]]) {
        x.lineWidth = w;
        x.strokeStyle = cc;
        x.lineCap = "round";
        x.beginPath();
        x.moveTo(-4, -10);
        x.quadraticCurveTo(0, -10, 0, -7);
        x.quadraticCurveTo(0, -10, 4, -10);
        x.moveTo(0, -7);
        x.lineTo(0, 7);
        x.moveTo(-4, 10);
        x.quadraticCurveTo(0, 10, 0, 7);
        x.quadraticCurveTo(0, 10, 4, 10);
        x.stroke();
        x.shadowColor = "transparent";
      }
    }
    return SPR[key] = c;
  }
  const NT = {};
  function nameTag(col, name) {
    const k = col + name;
    if (NT[k]) return NT[k];
    const cv = document.createElement("canvas"), x = cv.getContext("2d");
    x.font = "600 11px LeiBoxBuilderInter,sans-serif";
    const w = Math.ceil(x.measureText(name).width + 12);
    cv.width = w * DPR;
    cv.height = 19 * DPR;
    x.scale(DPR, DPR);
    x.font = "600 11px LeiBoxBuilderInter,sans-serif";
    x.beginPath();
    x.roundRect(0, 0, w, 19, 4);
    x.fillStyle = col;
    x.fill();
    x.fillStyle = "#fff";
    x.fillText(name, 6, 13.2);
    return NT[k] = { cv, w };
  }
  function drawC(c) {
    if (c.a < 0.02) return;
    ctx.globalAlpha = c.a;
    const s = sprite(c.col, c.tool, c.down), S = s.width / DPR * c.sc;
    if (c.rot) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.drawImage(s, -10 * c.sc, -8 * c.sc, S, S);
      ctx.restore();
    } else ctx.drawImage(s, c.x - 10 * c.sc, c.y - 8 * c.sc, S, S);
    if (c.name && c.nm > 0.03) {
      const t = nameTag(c.col, c.name);
      ctx.globalAlpha = c.a * c.nm;
      const ox = c.tool === "arrow" ? 9 : 11, oy = c.tool === "arrow" ? 16 : 11;
      ctx.drawImage(t.cv, c.x + ox, c.y + oy, t.w, 19);
    }
    ctx.globalAlpha = 1;
  }
  const BLUE = "#0d99ff", RED = "#f24822";
  function pillT(t, x, y, col, a = 1, anchor = "c") {
    ctx.globalAlpha = a;
    ctx.font = "500 10.5px LeiBoxBuilderInter,sans-serif";
    const w = ctx.measureText(t).width + 10;
    const lx = anchor === "c" ? x - w / 2 : x;
    ctx.beginPath();
    ctx.roundRect(lx, y, w, 17, 3);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(t, lx + 5, y + 12.2);
    ctx.globalAlpha = 1;
  }
  function selBox(x, y, w, h, a, label, size) {
    if (w < 1 || h < 1) return;
    ctx.globalAlpha = a;
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w), Math.round(h));
    ctx.fillStyle = "#fff";
    for (const [p, q] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
      ctx.fillRect(Math.round(p) - 3, Math.round(q) - 3, 7, 7);
      ctx.strokeRect(Math.round(p) - 3 + 0.5, Math.round(q) - 3 + 0.5, 6, 6);
    }
    if (label) {
      ctx.font = "500 11px LeiBoxBuilderInter,sans-serif";
      ctx.fillStyle = BLUE;
      ctx.fillText(label, x, y - 7);
    }
    ctx.globalAlpha = 1;
    if (size) pillT(size, x + w / 2, y + h + 8, BLUE, a);
  }
  function redV(x, y1, y2, a) {
    if (y2 - y1 < 6) return;
    ctx.globalAlpha = a;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, y1);
    ctx.lineTo(x + 0.5, y2);
    ctx.moveTo(x - 3, y1 + 0.5);
    ctx.lineTo(x + 4, y1 + 0.5);
    ctx.moveTo(x - 3, y2 - 0.5);
    ctx.lineTo(x + 4, y2 - 0.5);
    ctx.stroke();
    ctx.globalAlpha = 1;
    pillT(String(Math.round(y2 - y1)), x + 6, (y1 + y2) / 2 - 8, RED, a, "l");
  }
  function guideV(x, a) {
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = RED;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, VH);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function popover(B, a) {
    const P = popPos(B), s = B.s, clicked = s >= B.T1 + 0.56;
    ctx.globalAlpha = a;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.14)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(P.x, P.y, 232, 78, 10);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = a;
    ctx.strokeStyle = "#e8e8ea";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(P.x + 0.5, P.y + 0.5, 231, 77, 10);
    ctx.stroke();
    ctx.font = "600 11px LeiBoxBuilderInter,sans-serif";
    ctx.fillStyle = "#111";
    ctx.fillText("Text", P.x + 12, P.y + 20);
    ctx.fillStyle = clicked ? "#e7f4ff" : "#f4f4f6";
    ctx.beginPath();
    ctx.roundRect(P.x + 12, P.y + 32, 150, 30, 6);
    ctx.fill();
    if (clicked) {
      ctx.strokeStyle = BLUE;
      ctx.stroke();
    }
    ctx.fillStyle = "#f4f4f6";
    ctx.beginPath();
    ctx.roundRect(P.x + 170, P.y + 32, 50, 30, 6);
    ctx.fill();
    ctx.font = "500 12px LeiBoxBuilderInter,sans-serif";
    ctx.fillStyle = "#111";
    ctx.fillText(clicked ? B.el.dataset.f : "Inter", P.x + 22, P.y + 51.5);
    ctx.fillText(clicked ? B.el.dataset.s : "15", P.x + 180, P.y + 51.5);
    ctx.fillStyle = "#8a8c92";
    ctx.fillText("\u25BE", P.x + 148, P.y + 51.5);
    ctx.globalAlpha = 1;
  }
  const ripples = [];
  function ripple(x, y, col) {
    ripples.push({ x, y, col, t: 0 });
  }
  let workers = [], crowd = [], all = [];
  function makeCursors() {
    workers = [];
    crowd = [];
    for (let f = 0; f < 7; f++) workers.push({ x: VW / 2, y: VH / 2, a: 0, rot: 0, sc: 1, col: PAL[f], name: NAMES[f], nm: 0, tool: "arrow", job: null, f, down: 0, home: [0.06 + 0.88 * ((f * 0.37 + 0.1) % 1), 0.18 + 0.64 * ((f * 0.61 + 0.2) % 1)], ph: Math.random() * 6.28, tr: null });
    for (let i = 0; i < 5; i++) crowd.push({ x: VW / 2, y: VH / 2, a: 0, rot: 0, sc: 1, nm: 0, name: ["Nova", "Jin", "Mia", "Theo", "Lina"][i], col: ["#7b61ff", "#1bc47d", "#ff7262", "#18a0fb", "#f7b500"][i], tool: "arrow", f: i, ph: Math.random() * 6.28, tgt: i % 7, sw: 0, ox: 0, oy: 0 });
    all = [...crowd, ...workers];
  }
  let documentHeight = 0;
  on(port, "scroll", () => {
    scrollY = port.scrollTop;
    if (!reduce.matches) wake();
  }, { passive: true });
  const logo = document.getElementById("logo"), bar = document.getElementById("bar"), pct = document.getElementById("pct"), wrapEl = document.getElementById("wrap"), flabel = document.getElementById("flabel");
  const TOOLS = { arrow: "t-move", cross: "t-rect", ibeam: "t-text" };
  let curTool = "";
  let needL = 0;
  const contentResize = new browser.ResizeObserver(() => {
    needL = 1;
    if (initialized && !reduce.matches) wake();
  });
  contentResize.observe(document.getElementById("wrap"));
  let mode = "intro", introStart = 0, introT = 0, last = performance.now(), frameN = 0;
  let rafId = 0, nextFrame = 0, initialized = false, logicalTime = 0, suspended = true;
  const media = browser.matchMedia("(prefers-reduced-motion: reduce)");
  const reduce = { get matches() {
    return options.reducedMotion ?? media.matches;
  } };
  function wake() {
    if (dead || !initialized || owner.hidden || !visible || !options.playing || reduce.matches || rafId) return;
    if (suspended) {
      last = browser.performance.now();
      nextFrame = 0;
      suspended = false;
    }
    rafId = browser.requestAnimationFrame(frame);
    document.body.dataset.animating = "true";
    scene.dataset.running = "true";
  }
  function stop() {
    if (rafId) browser.cancelAnimationFrame(rafId);
    rafId = 0;
    suspended = true;
    document.body.dataset.animating = "false";
    scene.dataset.running = "false";
  }
  function staticView() {
    stop();
    blocks.forEach((B) => {
      B.s = B.D;
      B.w0 = null;
      B.att = false;
      B.last = -1;
      B.nn = -1;
      apply(B);
      B.el.style.willChange = "";
    });
    mode = "build";
    wrapEl.style.clipPath = "";
    document.body.classList.remove("lock");
    flabel.style.opacity = 1;
    bar.classList.add("on");
    logo.style.opacity = 0;
    ctx.clearRect(0, 0, VW * DPR, VH * DPR);
    needL = 1;
  }
  function frame(realNow) {
    rafId = 0;
    if (dead || owner.hidden || !visible || !options.playing || reduce.matches) {
      stop();
      return;
    }
    const interval = mode === "build" && !workers.some((w) => w.job) && !needL ? 1e3 / 30 : 1e3 / 60;
    if (realNow + 0.1 < nextFrame) {
      wake();
      return;
    }
    nextFrame = Math.max(nextFrame + interval, realNow);
    const dt = Math.min(0.05, (realNow - last) / 1e3) * options.speed;
    last = realNow;
    logicalTime += dt * 1e3;
    const now = logicalTime;
    frameN++;
    scrollY = port.scrollTop;
    const T = (now - introStart) / 1e3;
    if (needL) {
      needL = 0;
      layout();
    }
    const Y = scrollY;
    Y0 = Y;
    ctx.setTransform(canvasScaleX, 0, 0, canvasScaleY, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    const W0 = workers[0];
    if (mode === "intro") {
      const cx = VW / 2, cy = VH / 2;
      all.forEach((c, n) => {
        const g = n % 6, k = Math.floor(n / 6), an = g * 1.047 + T * (g % 2 ? 1 : -1) * (1.3 + g % 3 * 0.15), r = 92 + g % 3 * 30 + Math.sin(T * 1.7 + g) * 10;
        const lx = cx + Math.cos(an) * r * 1.5, ly = cy + Math.sin(an) * r * 0.66, ta = an + (g % 2 ? 1.57 : -1.57);
        c.x = lx - Math.cos(ta) * k * 22;
        c.y = ly - Math.sin(ta) * k * 22;
        c.rot = ta - 1.25;
        c.a = Math.min(1, T * 1.8);
      });
      if (T > 2.3) {
        mode = "burst";
        introT = T;
        logo.style.transition = ".5s cubic-bezier(.6,0,.2,1)";
        logo.style.opacity = 0;
        logo.style.transform = "translate(-50%,-50%) scale(.5)";
        for (const c of all) {
          const a = Math.atan2(c.y - cy, c.x - cx) + (Math.random() - 0.5) * 0.5, d = 260 + Math.random() * 240;
          c.bx = c.x;
          c.by = c.y;
          c.ex = cx + Math.cos(a) * d * 1.5;
          c.ey = cy + Math.sin(a) * d;
          c.br = c.rot;
        }
      }
    } else if (mode === "burst") {
      const k = cl((T - introT) / 0.6), e = out(k);
      for (const c of all) {
        c.x = lerp(c.bx, c.ex, e);
        c.y = lerp(c.by, c.ey, e);
        c.rot = c.br * (1 - e);
        c.nm = k;
      }
      if (k >= 1) {
        mode = "board";
        introT = T;
        W0.bx = W0.x;
        W0.by = W0.y;
      }
    } else if (mode === "board") {
      const r = docPos(wrapEl), wx = r.x, wy = r.y - Y, ww = r.w, u = T - introT;
      if (u < 0.35) {
        const k = io(u / 0.35);
        W0.x = lerp(W0.bx, wx, k);
        W0.y = lerp(W0.by, wy, k);
        W0.tool = "arrow";
      } else {
        const k = io(cl((u - 0.35) / 0.75));
        W0.tool = "cross";
        W0.down = 1;
        W0.x = wx + ww * k;
        W0.y = wy + (VH - wy + 40) * k;
        wrapEl.style.clipPath = `inset(0 ${(1 - k) * 100}% calc(100% - ${Math.max(1, (VH - wy + 40) * k)}px) 0)`;
        selBox(wx, wy, ww * k, (VH - wy + 40) * k, 1, "Desktop", `${Math.round(ww * k)} \xD7 ${Math.round((VH - wy + 40) * k)}`);
        if (k >= 1) {
          wrapEl.style.clipPath = "";
          flabel.style.opacity = 1;
          W0.down = 0;
          W0.tool = "arrow";
          ripple(W0.x, W0.y, W0.col);
          mode = "build";
          introT = T;
          document.body.classList.remove("lock");
          bar.classList.add("on");
          needL = 1;
        }
      }
      for (const c of all) {
        if (c !== W0) {
          c.x += Math.sin(now / 900 + c.f) * 0.15;
        }
      }
    }
    if (mode === "build") {
      for (const B of blocks) {
        B.top = B.y - Y;
        B.want = B.top < VH * 0.82 ? 1 : B.top > VH * 0.92 ? -1 : 0;
        if (B.want === -1 && B.top > VH + 60 && B.s > 0 && !B.w0) {
          B.s = 0;
          B.last = -1;
          apply(B);
        }
      }
      for (const B of blocks) {
        if (B.w0) continue;
        let need = 0;
        if (B.want === 1 && B.s < B.D) {
          if (B.top + B.h < -20) {
            B.s = B.D;
            B.last = -1;
            apply(B);
            continue;
          }
          const P = blocks[B.i - 1];
          if (!P || P.s >= Math.min(P.D, 0.2) || P.want !== 1) need = 1;
        }
        if (B.want === -1 && B.s > 0 && B.top < VH + 60) {
          const N = blocks[B.i + 1];
          if (!N || N.s <= 0) need = -1;
        }
        if (!need) continue;
        const P0 = pose(B, B.s);
        let best = null, bd = 1e9;
        for (const w of workers) {
          if (w.job) continue;
          const d = Math.hypot(w.x - P0.x, w.y - P0.y);
          if (d < bd) {
            bd = d;
            best = w;
          }
        }
        if (!best) break;
        best.job = B;
        B.w0 = best;
        B.dir = need;
        B.att = false;
        best.tr = { x: best.x, y: best.y, t: 0, d: cl(bd / 1500, 0.22, 0.55) };
      }
      const caretReads = [];
      for (const w of workers) {
        const B = w.job;
        if (B) {
          if (B.want !== 0 && B.want !== B.dir) B.dir = B.want;
          if (!B.att) {
            let P = pose(B, B.s);
            w.tr.t += dt;
            const k = io(cl(w.tr.t / w.tr.d));
            w.x = lerp(w.tr.x, P.x, k);
            w.y = lerp(w.tr.y, P.y, k);
            w.tool = k > 0.85 ? P.t : "arrow";
            if (k >= 1) {
              B.att = true;
              ripple(P.x, P.y, w.col);
            }
          } else {
            const sp = B.dir === 1 ? 1 : 2.2, s0 = B.s;
            B.s = cl(B.s + B.dir * sp * dt, 0, B.D);
            const marks = B.k === "text" ? [0.45, 0.59] : B.k === "head" ? [B.T1 + 0.56] : B.k === "rect" || B.k === "card" ? [0.6, 0.98, 1.78] : B.k === "carry" ? [0.32, B.D - 0.01] : B.k === "grid" ? [0.3] : [];
            for (const m of marks) if ((s0 - m) * (B.s - m) < 0) {
              const Q = pose(B, m);
              ripple(Q.x, Q.y, w.col);
            }
            if (B.k === "kids") B.kids.forEach((c, j) => {
              const m = 0.25 + j * 0.15 + 0.06;
              if ((s0 - m) * (B.s - m) < 0) {
                const r = B.kp[j];
                ripple(r.x + r.w / 2, r.y - Y + r.h / 2, w.col);
              }
            });
            apply(B);
            if (B.caretDirty && (B.k === "text" && B.s > 0.55 || B.k === "head" && B.s > 0.2 && B.s < B.T1)) caretReads.push({ B, w });
            const P = pose(B, B.s);
            w.x = P.x;
            w.y = P.y;
            w.tool = P.t;
            w.down = P.drag || P.grab ? 1 : 0;
            if (B.dir === 1 && B.s >= B.D || B.dir === -1 && B.s <= 0) {
              B.doneT = now;
              B.w0 = null;
              w.job = null;
              w.down = 0;
              w.tool = "arrow";
              w.tr = null;
            }
          }
        } else {
          w.down = 0;
          w.tool = "arrow";
          const tx = VW * w.home[0] + Math.sin(now / 1900 + w.ph) * 50, ty = VH * w.home[1] + Math.cos(now / 1500 + w.ph) * 36, k = 1 - Math.exp(-dt * 1.4);
          w.x += (tx - w.x) * k;
          w.y += (ty - w.y) * k;
        }
        w.a += ((w.job ? 1 : 0.85) - w.a) * (1 - Math.exp(-dt * 5));
        w.nm += (1 - w.nm) * (1 - Math.exp(-dt * 7));
      }
      if (caretReads.length) refreshOrigin();
      for (const { B } of caretReads) {
        const c = docPos(B.car);
        B.cp = { x: c.x + 1, y: c.y + c.h * 0.55 };
        B.caretDirty = false;
        if (B.k === "head") B.cpEnd = B.cp;
      }
      for (const { B, w } of caretReads) {
        if (w.job === B) {
          const p = pose(B, B.s);
          w.x = p.x;
          w.y = p.y;
        }
      }
      const busyW = workers.filter((w) => w.job);
      crowd.forEach((c, i) => {
        let tx, ty, k = 2;
        if (busyW.length) {
          c.sw -= dt;
          if (c.sw <= 0 || !workers[c.tgt].job) {
            c.tgt = busyW[(i + Math.floor(now / 2600)) % busyW.length].f;
            c.sw = 2 + Math.random() * 2;
            const an = Math.random() * 6.28, r = 80 + Math.random() * 80;
            c.ox = Math.cos(an) * r;
            c.oy = Math.sin(an) * r * 0.6;
          }
          const W = workers[c.tgt];
          tx = W.x + c.ox + Math.sin(now / 900 + c.ph) * 10;
          ty = W.y + c.oy + Math.cos(now / 800 + c.ph) * 8;
        } else {
          tx = VW * (0.08 + 0.84 * ((i * 0.29 + 0.13) % 1)) + Math.sin(now / 2100 + c.ph) * 40;
          ty = VH * (0.2 + 0.6 * ((i * 0.53 + 0.3) % 1)) + Math.cos(now / 1700 + c.ph) * 30;
        }
        c.x += (tx - c.x) * (1 - Math.exp(-dt * k));
        c.y += (ty - c.y) * (1 - Math.exp(-dt * k));
        c.a += (0.85 - c.a) * (1 - Math.exp(-dt * 3));
        c.nm += (1 - c.nm) * (1 - Math.exp(-dt * 3));
      });
      for (const B of blocks) {
        if (B.top > VH + 40 || B.top + B.h < -60 || B.s <= 0) continue;
        const ft = (now - B.doneT) / 1e3, showDone = !B.w0 && B.s >= B.D && ft < 0.8, act = B.w0 && B.att, a = act ? 1 : showDone ? 1 - ft / 0.8 : 0;
        if (a <= 0) continue;
        const x = B.x, y = B.top, w = B.w, h = B.h, s = B.s;
        if (B.k === "text") {
          const k = s < 0.45 ? io(s / 0.45) : 1;
          selBox(x, y, w * k, h * k, a, s < 0.45 ? "Text" : null, `${Math.round(w * k)} \xD7 ${Math.round(h * k)}`);
        } else if (B.k === "head") {
          selBox(x - 2, y - 2, w + 4, (B.raw ? 26 : h) + 4, a, "Heading", B.raw ? null : `${Math.round(w)} \xD7 ${Math.round(h)}`);
          if (s > B.T1 - 0.05) {
            const pa = a * cl((s - B.T1 + 0.05) / 0.2) * (s > B.D - 0.3 ? (B.D - s) / 0.3 : 1);
            if (pa > 0) popover(B, pa);
          }
        } else if (B.k === "rect" || B.k === "card") {
          const H = B.k === "card" ? B.th : h, k = s < 0.6 ? io(s / 0.6) : 1;
          selBox(x, y, w * k, H * k, a, B.k === "card" ? "Thumbnail" : "Rectangle", `${Math.round(w * k)} \xD7 ${Math.round(H * k)}`);
          const P = pose(B, s);
          if (P.img !== void 0) {
            const iw = lerp(150, w * 0.5, P.img * P.img), ih = iw * H / w;
            ctx.save();
            ctx.globalAlpha = 0.94;
            ctx.shadowColor = "rgba(0,0,0,.25)";
            ctx.shadowBlur = 24;
            ctx.shadowOffsetY = 10;
            ctx.drawImage(B.cv, P.x - iw * 0.5, P.y - ih * 0.5, iw, ih);
            ctx.restore();
            pillT(B.cv.alt.toLowerCase().replace(/ /g, "-") + ".jpg", P.x + 14, P.y + 26, "#111", 1, "l");
          }
        } else if (B.k === "kids") {
          const cnt = B.kv.filter((v) => v > 0).length;
          let lastR = null;
          B.kp.forEach((r, j) => {
            if (B.kv[j] > 0) lastR = r;
          });
          if (lastR) {
            const bx = x, by = y, bw = w, bh = lastR.y + lastR.h - B.y;
            selBox(bx - 6, by - 6, bw + 12, bh + 12, a, "Auto layout", `${cnt} items \xB7 gap 10`);
            const j = cnt - 1;
            if (j > 0 && act) {
              const r = B.kp[j], p = B.kp[j - 1];
              if (Math.abs(r.y - p.y) < 2) {
                ctx.globalAlpha = 0.9;
                ctx.fillStyle = "rgba(242,72,34,.18)";
                ctx.fillRect(p.x + p.w, r.y - Y, r.x - p.x - p.w, r.h);
                ctx.globalAlpha = 1;
                pillT("10", (p.x + p.w + r.x) / 2, r.y - Y - 20, RED, a);
              }
            }
          }
        } else if (B.k === "grid") {
          const P = pose(B, s), c0 = B.kp[0];
          selBox(c0.x, c0.y - Y, Math.max(c0.w, P.x - c0.x), Math.max(c0.h, P.y - (c0.y - Y)), a, "Repeat grid", `${B.kv.filter((v) => v).length} cells`);
          selBox(x, y, w, h, a * 0.35, null, null);
        } else {
          if (s < 0.32) continue;
          const P = pose(B, s), ax = x + Math.min(w * 0.35, 64), ay = y + Math.min(h * 0.5, 16), dx = P.x - ax, dy = P.y - ay;
          const near = 1 - cl(Math.abs(dx) / 40);
          selBox(x + dx, y + dy, w, h, a, B.n, near > 0.6 ? `${Math.round(w)} \xD7 ${Math.round(h)}` : null);
          if (act && near > 0) {
            guideV(x, near * a);
            const Pb = blocks[B.i - 1];
            if (Pb && Pb.s > 0) {
              const gap = y + dy - (Pb.top + Pb.h);
              if (gap > 4 && gap < 160 && Math.abs(Pb.x - x) < w) redV(x + w / 2, Pb.top + Pb.h, y + dy, near * a);
            }
          }
        }
      }
      const tool = busyW[0] && busyW[0].tool || "arrow";
      if (tool !== curTool) {
        if (curTool) document.getElementById(TOOLS[curTool]).classList.remove("on");
        document.getElementById(TOOLS[tool]).classList.add("on");
        curTool = tool;
      }
      if (frameN % 8 === 0) pct.textContent = Math.round(100 * Y / Math.max(1, documentHeight - VH)) + "%";
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.t += dt;
      if (r.t > 0.45) {
        ripples.splice(i, 1);
        continue;
      }
      const k = r.t / 0.45;
      ctx.globalAlpha = (1 - k) * 0.7;
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3 + k * 14, 0, 6.283);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const c of all) drawC(c);
    syncScene();
    wake();
  }
  function start() {
    stop();
    logicalTime = 0;
    nextFrame = 0;
    last = browser.performance.now();
    scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.body.classList.add("lock");
    bar.classList.remove("on");
    flabel.style.opacity = 0;
    makeCursors();
    blocks.forEach((B) => {
      B.s = 0;
      B.w0 = null;
      B.att = false;
      B.dir = 0;
      B.last = -1;
      B.nn = -1;
      B.on = null;
      B.raw = null;
      B.cp = null;
      B.cpEnd = null;
      B.doneT = -9;
      B.el.style.transform = "";
      B.el.style.filter = "";
      B.el.style.clipPath = "";
      B.el.style.willChange = "";
      B.caretDirty = false;
      B.tx = B.ty = 0;
    });
    layout();
    blocks.forEach((B) => {
      B.top = B.y;
      apply(B);
    });
    layout();
    blocks.forEach((B) => {
      if (B.k === "head") B.el.classList.add("morph");
    });
    wrapEl.style.clipPath = "inset(0 100% 100% 0)";
    mode = "intro";
    introStart = 0;
    logo.style.transition = "none";
    logo.style.opacity = 1;
    logo.style.transform = "translate(-50%,-50%) scale(1)";
    if (reduce.matches) staticView();
    else {
      if (options.skipIntro) {
        mode = "build";
        introT = 0;
        wrapEl.style.clipPath = "";
        flabel.style.opacity = 1;
        document.body.classList.remove("lock");
        bar.classList.add("on");
        logo.style.opacity = 0;
        needL = 1;
        for (const c of all) {
          c.a = c.nm = 1;
          c.rot = 0;
          c.x = VW * (c.home ? c.home[0] : 0.15 + c.f * 0.14);
          c.y = VH * (c.home ? c.home[1] : 0.2 + c.f * 0.12);
        }
        if (scene.dataset.preview === "true") {
          scrollTo({ top: 220, left: 0, behavior: "instant" });
          layout();
          for (const B of blocks) {
            B.top = B.y - scrollY;
            if (B.top < VH * 0.82) {
              B.s = B.D;
              B.last = -1;
              apply(B);
            }
          }
          layout();
        }
      }
      wake();
    }
    syncScene();
  }
  function syncScene() {
    scene.dataset.phase = mode;
    scene.dataset.frame = String(frameN);
    pauseButton.textContent = options.playing ? "Pause" : "Resume";
    pauseButton.setAttribute("aria-pressed", String(!options.playing));
    bar.hidden = !options.showToolbar;
    if (announcedPhase !== mode) {
      announcedPhase = mode;
      options.onPhaseChange?.(mode);
    }
  }
  function replay() {
    options.playing = true;
    start();
    options.onReplay?.();
  }
  on(document.getElementById("rp"), "click", replay);
  on(pauseButton, "click", () => {
    options.playing = !options.playing;
    if (options.playing) wake();
    else stop();
    syncScene();
  });
  on(port, "click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href").slice(1), destination = hash ? root.getElementById(hash) : null;
    event.preventDefault();
    refreshOrigin();
    scrollTo({ top: destination ? docPos(destination).y : 0, behavior: reduce.matches ? "instant" : "smooth" });
  });
  on(port, "keydown", (event) => {
    if (event.target.closest("button,a,input,textarea,select")) return;
    if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      replay();
    }
    if (event.key === " " || event.key.toLowerCase() === "p") {
      event.preventDefault();
      options.playing = !options.playing;
      if (options.playing) wake();
      else stop();
      syncScene();
    }
  });
  on(owner, "visibilitychange", () => owner.hidden ? stop() : wake());
  on(media, "change", () => {
    if (reduce.matches) staticView();
    else wake();
    syncScene();
  });
  const viewportResize = new browser.ResizeObserver(() => {
    if (dead) return;
    rs();
    if (initialized && !reduce.matches) wake();
  });
  viewportResize.observe(scene);
  const intersection = new browser.IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
    else stop();
  });
  intersection.observe(scope.element);
  on(browser, "message", (event) => {
    const data = event.data;
    if (event.source !== browser.parent || data?.type !== "leibox-render-size" || data.slug !== "multi-cursor-builder" || !Number.isFinite(data.width) || data.width <= 0) return;
    embedScale = Math.min(1, data.width / Math.max(1, scene.clientWidth));
    rs();
  });
  const ready = fontLease.ready.then(() => {
    if (dead) return;
    rs();
    initialized = true;
    start();
    scene.dataset.ready = "true";
    scope.ready();
  });
  return { ...scope.controller, ready, update(next) {
    if (dead) return;
    const previous = { ...options };
    options = { ...options, ...next };
    normalize();
    scope.controller.update(next);
    if ("skipIntro" in next && previous.skipIntro !== options.skipIntro) start();
    if (reduce.matches) staticView();
    else if (options.playing) wake();
    else stop();
    bar.hidden = !options.showToolbar;
    syncScene();
  }, destroy() {
    if (dead) return;
    dead = true;
    stop();
    contentResize.disconnect();
    viewportResize.disconnect();
    intersection.disconnect();
    fontLease.release();
    fx.width = fx.height = 0;
    scope.controller.destroy();
  } };
}

// src/lib/motion-core/multi-cursor-builder-entry.js
function mountMultiCursorBuilder(target, options = {}) {
  return createMultiCursorBuilder(target, options, `\r
/* Self-contained Google Fonts Latin subsets.\r
Copyright 2022 The Instrument Serif Project Authors (https://github.com/Instrument/instrument-serif)\r
\r
This Font Software is licensed under the SIL Open Font License, Version 1.1.\r
This license is copied below, and is also available with a FAQ at:\r
https://scripts.sil.org/OFL\r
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
\r
\r
\r
Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\r
\r
This Font Software is licensed under the SIL Open Font License, Version 1.1.\r
This license is copied below, and is also available with a FAQ at:\r
https://scripts.sil.org/OFL\r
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
\r
\r
\r
Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)\r
\r
This Font Software is licensed under the SIL Open Font License, Version 1.1.\r
\r
This license is copied below, and is also available with a FAQ at: https://scripts.sil.org/OFL\r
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
fonts, including any derivative works, can be bundled, embedded,\r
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
\r
\r
*/\r
\r
\r
\r
\r
\r
\r
\r
.mc-scene{--ink:#111214;--ink2:#55585f;--ink3:#8b8e95;--line:#ececee;--blue:#0d99ff;--serif:'LeiBoxBuilderSerif',Georgia,serif;--sans:LeiBoxBuilderInter,-apple-system,'Segoe UI',system-ui,sans-serif;--mono:'LeiBoxBuilderMono',ui-monospace,Menlo,monospace}\r
*{box-sizing:border-box;margin:0;padding:0}\r
.mc-port{background:#e7e7e9}\r
.mc-document{font-family:var(--sans);color:var(--ink);min-height:100%;background:#e7e7e9 radial-gradient(#cfcfd3 1px,transparent 1.2px) 0 0/22px 22px;-webkit-font-smoothing:antialiased;overflow-x:hidden}\r
.mc-port.lock{overflow:hidden}\r
#fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}\r
#logo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:16px;background:#111214;color:#fff;font:italic 38px/58px var(--serif);text-align:center;z-index:40;box-shadow:0 10px 30px rgba(0,0,0,.18)}\r
.flabel{max-width:1160px;margin:56px auto 8px;padding:0 2px;font:500 11.5px var(--sans);color:#8a8c92;display:flex;gap:8px;opacity:0;transition:opacity .4s}\r
.flabel b{color:#5d6066;font-weight:500}\r
.wrap{position:relative;max-width:1160px;margin:0 auto 140px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 40px rgba(0,0,0,.05);padding:28px 72px 40px}\r
.b{opacity:0}\r
nav{display:flex;align-items:center;justify-content:space-between;height:44px}\r
.brand{font:500 15px var(--sans);letter-spacing:-.01em;display:flex;align-items:center;gap:10px}\r
.brand i{width:26px;height:26px;border-radius:8px;background:#111214;color:#fff;font:italic 19px/26px var(--serif);text-align:center;font-style:italic}\r
.links{display:flex;gap:28px;font-size:13.5px;color:var(--ink2)}.links a{color:inherit;text-decoration:none}\r
.pill{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:#1c6b3c;background:#eaf7ef;border:1px solid #cfeedd;padding:6px 12px;border-radius:99px}\r
.pill:before{content:'';width:7px;height:7px;border-radius:50%;background:#22a55a;box-shadow:0 0 0 3px rgba(34,165,90,.18)}\r
.hero{padding:76px 0 36px}\r
.kick{width:max-content;font:500 12px var(--mono);color:var(--ink3);letter-spacing:.04em;text-transform:uppercase}\r
h1{font:400 82px/1.0 var(--serif);letter-spacing:-.025em;margin-top:18px;max-width:880px}\r
h1 em,h2 em{font-style:italic;color:#5b5ff0}\r
.lead{font-size:18px;line-height:1.6;color:var(--ink2);max-width:600px;margin-top:22px}\r
.ctas{display:flex;gap:12px;margin-top:30px;width:max-content}\r
.btn{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 20px;border-radius:12px;background:#111214;color:#fff;font:500 14px var(--sans);text-decoration:none}\r
.btn.ghost{background:#fff;color:var(--ink);border:1px solid #dcdce0}\r
.heroimg{margin-top:48px;height:420px;border-radius:20px;overflow:hidden;background:#d9d9d9;position:relative}\r
.art{display:block;width:100%;height:100%;object-fit:cover;opacity:0}\r
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:20px}\r
.stat{border:1px solid var(--line);border-radius:16px;padding:20px 22px}\r
.stat b{display:block;font:400 40px/1 var(--serif);letter-spacing:-.02em}.stat span{display:block;margin-top:8px;font-size:13px;color:var(--ink3)}\r
section{padding:64px 0 8px;border-top:1px solid var(--line);margin-top:56px}\r
h2{font:400 52px/1.05 var(--serif);letter-spacing:-.02em;margin-top:12px;max-width:760px}\r
.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:36px}\r
.card{border-radius:18px;overflow:hidden;background:transparent}\r
.card .th{height:260px;position:relative;background:#d9d9d9;border-radius:18px 18px 0 0}\r
.card .meta{background:#fff;padding:16px 18px 18px;border:1px solid var(--line);border-top:0;border-radius:0 0 18px 18px;opacity:0;transition:opacity .25s}\r
.card.ok .meta{opacity:1}\r
.meta h4{font:500 16px var(--sans);display:flex;justify-content:space-between}.meta h4 span{font:500 12px var(--mono);color:var(--ink3)}\r
.meta p{font-size:13.5px;color:var(--ink2);margin-top:6px;line-height:1.5}\r
.row{display:grid;grid-template-columns:200px 1fr 130px;gap:24px;padding:24px 0;border-bottom:1px solid var(--line)}\r
.row .co{font:400 26px/1 var(--serif)}.row .t{font-weight:500;font-size:15px}.row .d{color:var(--ink2);font-size:14px;margin-top:6px;line-height:1.5}.row .y{font:500 12px var(--mono);color:var(--ink3);text-align:right;padding-top:4px}\r
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:32px;max-width:860px}\r
.chip{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 15px;border:1px solid #e3e3e7;border-radius:10px;font-size:14px;background:#fff;opacity:0}\r
.chip i{width:9px;height:9px;border-radius:3px}\r
.heat{display:grid;grid-template-columns:repeat(53,1fr);grid-auto-flow:column;grid-template-rows:repeat(7,1fr);gap:4px;margin-top:32px;padding:22px;border:1px solid var(--line);border-radius:16px}\r
.heat span{aspect-ratio:1;border-radius:3px;opacity:0}\r
.heatcap{display:flex;justify-content:space-between;font:500 12px var(--mono);color:var(--ink3);margin-top:12px}\r
.contact .kick{margin:0 auto}.contact{text-align:center;padding:90px 0 40px}\r
.contact h2{font-size:72px;margin:14px auto 0;max-width:820px}\r
.contact .ctas{margin:30px auto 0}\r
footer{display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink3);padding-top:28px;margin-top:60px;border-top:1px solid var(--line)}\r
.caret{display:inline-block;width:1.5px;height:1em;background:#111;vertical-align:-.12em;margin:0 -.75px;animation:bl 1s steps(1) infinite}\r
@keyframes bl{50%{opacity:0}}\r
.inv{visibility:hidden}\r
.raw{font-family:var(--sans)!important;font-size:15px!important;line-height:1.35!important;letter-spacing:0!important;font-weight:400!important;color:#111!important}\r
.raw em{font-style:normal!important;color:#111!important}\r
.morph{transition:font-size .5s cubic-bezier(.2,.8,.2,1),line-height .5s,letter-spacing .5s,color .3s}\r
#bar{position:fixed;z-index:60;left:50%;bottom:18px;transform:translate(-50%,24px);opacity:0;transition:.6s cubic-bezier(.2,.8,.2,1);display:flex;align-items:center;gap:6px;padding:6px;background:#fff;border-radius:14px;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 10px 30px rgba(0,0,0,.12);font:500 12px var(--sans);color:#333}\r
#bar.on{opacity:1;transform:translate(-50%,0)}\r
#bar .tool{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:#333}\r
#bar .tool.on{background:var(--blue);color:#fff}\r
#bar .sep{width:1px;height:22px;background:#e6e6e8;margin:0 4px}\r
#bar .av{display:flex;padding:0 6px}#bar .av span{width:24px;height:24px;border-radius:50%;border:2px solid #fff;margin-left:-6px;font:600 10px/20px var(--sans);color:#fff;text-align:center}\r
#bar button{height:34px;padding:0 14px;border-radius:9px;border:0;background:#f1f1f3;font:500 12.5px var(--sans);cursor:pointer;color:#222}\r
#bar button:hover{background:#e6e6ea}\r
@container (max-width:900px){.wrap{padding:24px 24px}h1{font-size:52px}.grid,.stats{grid-template-columns:1fr 1fr}.row{grid-template-columns:1fr}.links{display:none}.contact h2{font-size:48px}}\r
\r
#logo{background:none;box-shadow:none;border-radius:0;width:72px;height:72px;display:grid;place-items:center}#logo svg{display:block;width:100%;height:100%}.brand svg{width:auto;height:32px;display:block}.caret{animation:none}.mc-port[data-animating=true] .caret{animation:bl 1s steps(1) infinite}.mc-port{scroll-behavior:smooth;scrollbar-gutter:stable}.mc-port.lock{touch-action:none}@container (max-width:600px){#bar{max-width:calc(100% - 20px);gap:4px;padding:4px;bottom:10px}#bar .av{display:none}#bar .tool{width:28px;height:30px;flex:none}#bar button{height:30px;white-space:nowrap;padding:0 10px}#bar .sep{margin:0 2px}}@media(prefers-reduced-motion:reduce){.mc-port{scroll-behavior:auto}.morph,#logo,#bar,.flabel{transition:none!important}}\r

.mc-scene{position:relative;width:100%;height:var(--motion-height,760px);overflow:hidden;container-type:inline-size;background:#e7e7e9}.mc-port{position:absolute;inset:0;overflow:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-gutter:stable}.mc-port.lock{overflow:hidden}.mc-document{position:relative;min-height:100%;overflow:hidden}#fx{position:absolute;width:100%;height:100%}#logo,#bar{position:absolute}#bar{width:max-content;max-width:calc(100% - 20px)}#bar button{flex:none;white-space:nowrap}#logo{pointer-events:none}#bar[hidden]{display:none}.mc-scene[data-preview=true],.mc-scene[data-preview=true] .mc-port,.mc-scene[data-preview=true] .mc-document{background:#f4f4f4}.mc-port:focus-visible{outline:2px solid #0d99ff;outline-offset:-3px}#mc-pause:focus-visible,#rp:focus-visible{outline:2px solid #0d99ff;outline-offset:2px}@container(max-width:600px){.ctas{max-width:100%;flex-wrap:wrap}#bar{gap:2px}#bar .sep{display:none}#bar button{font-size:11px;padding:0 8px}}`, `<div class="mc-scene notranslate" role="group" translate="no" aria-label="Multi cursor page builder"><div class="mc-port" role="region" aria-label="Scrollable page building demo" tabindex="0"><div class="mc-document">\r
\r
\r
<div class="flabel" id="flabel"><b>Desktop</b><span>Lei Shifu \u2014 Portfolio</span><span style="margin-left:auto">1160 \xD7 auto</span></div>\r
<div class="wrap" id="wrap">\r
  <nav><div class="brand b" data-k="carry" data-n="Logo"><svg xmlns="http://www.w3.org/2000/svg" width="603.900954" height="208" viewBox="0 0 603.900954 208" role="img" aria-label="LeiBox"><title>LeiBox \u2014 custom ei ligature</title><desc>Existing LeiBox symbol combined with custom vector lettering. All logo glyphs are outlines, independent of installed fonts.</desc><g fill="#111214"><g id="existing-symbol" transform="scale(0.499071) translate(-63.742 -47.613)"><path d="M212 59.403 A88 88 0 0 1 300 59.403 L404.258 119.597 A88 88 0 0 1 448.258 195.807 L448.258 316.193 A88 88 0 0 1 404.258 392.403 L300 452.597 A88 88 0 0 1 212 452.597 L107.742 392.403 A88 88 0 0 1 63.742 316.193 L63.742 195.807 A88 88 0 0 1 107.742 119.597 Z M247 273.618802154 L247 392.618802154 A27 27 0 0 0 287.5 416.001488056 L390.55702305 356.501488056 A27 27 0 0 0 363.55702305 309.736116252 L301 345.85343035 L301 273.618802154 A27 27 0 0 0 247 273.618802154 Z" fill-rule="evenodd"/></g><g id="custom-wordmark" transform="translate(235.900954 60)"><path id="letter-L" d="M0 8 A8 8 0 0 1 16 8 V77 A7 7 0 0 0 23 84 H48 A8 8 0 0 1 48 100 H23 A23 23 0 0 1 0 77 Z" fill-rule="evenodd"/><path id="e-bowl" d="M123.944409 85.395136 A38 38 0 1 1 129.032923 47.27946 A8 8 0 0 1 114.282219 53.477582 A22 22 0 1 0 111.336237 75.544552 A8 8 0 0 1 123.944409 85.395136 Z" fill-rule="evenodd"/><path id="ei-shared-stroke" d="M75.097844 82.27721 L152.097844 44.27721 A7 7 0 0 0 145.902156 31.72279 L68.902156 69.72279 A7 7 0 0 0 75.097844 82.27721 Z" fill-rule="evenodd"/><path id="i-body" d="M142 38 A7 7 0 0 1 156 38 V100 H142 Z" fill-rule="evenodd"/><path id="i-dot" d="M140 10 A10 10 0 1 1 160 10 A10 10 0 1 1 140 10 Z" fill-rule="evenodd"/><path id="letter-B" d="M0 0 H33 C52 0 62 10 62 25 C62 36 55 43 47 46 C60 49 64 57 64 71 C64 90 53 100 33 100 H0 Z M16 15 H32 C42 15 47 20 47 28 C47 36 42 40 32 40 H16 Z M16 54 H32 C44 54 51 58 51 70 C51 81 43 85 32 85 H16 Z" fill-rule="evenodd" transform="translate(168 0)"/><path id="letter-o" d="M236 62 A36 38 0 1 1 308 62 A36 38 0 1 1 236 62 Z M252 62 A20 22 0 1 1 292 62 A20 22 0 1 1 252 62 Z" fill-rule="evenodd"/><path id="letter-x" d="M304 24 L322 24 L336 48 L350 24 L368 24 L345 62 L368 100 L350 100 L336 76 L322 100 L304 100 L327 62 Z" fill-rule="evenodd"/></g></g></svg>\r
</div>\r
    <div class="links b" data-k="carry" data-n="Nav"><a href="#work">Work</a><a href="#exp">Experience</a><a href="#stack">Stack</a><a href="#contact">Contact</a></div>\r
    <div class="pill b" data-k="carry" data-n="Badge">Available \xB7 Dec 2026</div></nav>\r
  <div class="hero">\r
    <div class="kick b" data-k="text">Creative developer \u2014 Shanghai</div>\r
    <h1 class="b" data-k="head" data-f="Instrument Serif" data-s="82">Building interfaces that feel <em>physical.</em></h1>\r
    <p class="lead b" data-k="text">I design and engineer realtime 3D sites, launch films and small tools \u2014 the kind of work where the last two percent of motion is the whole point.</p>\r
    <div class="ctas b" data-k="carry" data-n="Buttons"><a class="btn" href="#work">See selected work \u2192</a><a class="btn ghost" href="#contact">Get in touch</a></div>\r
    <div class="heroimg b" data-k="rect" data-src="hero" data-n="Hero image"><img class="art" alt="Sculptural podium" src="/media/inline/02181580053d.jpg"></div>\r
    <div class="stats">\r
      <div class="stat b" data-k="carry" data-n="Stat"><b>7 yrs</b><span>building for the web</span></div>\r
      <div class="stat b" data-k="carry" data-n="Stat"><b>40+</b><span>shipped projects</span></div>\r
      <div class="stat b" data-k="carry" data-n="Stat"><b>60 fps</b><span>or it isn't done</span></div>\r
      <div class="stat b" data-k="carry" data-n="Stat"><b>1.2k</b><span>albums on the wall</span></div>\r
    </div>\r
  </div>\r
  <section id="work">\r
    <div class="kick b" data-k="text">01 \u2014 Selected work</div>\r
    <h2 class="b" data-k="head" data-f="Instrument Serif" data-s="52">Things that <em>move.</em></h2>\r
    <div class="grid">\r
      <div class="card b" data-k="card" data-src="w1" data-n="Card"><div class="th"><img class="art" alt="Iridescent glass" src="/media/inline/7e2101199959.jpg"></div><div class="meta"><h4>Album Wall <span>2026</span></h4><p>A realtime tunnel of album covers. One draw call, magnetic hover.</p></div></div>\r
      <div class="card b" data-k="card" data-src="w2" data-n="Card"><div class="th"><img class="art" alt="Glass study" src="/media/inline/81daa7fbe284.jpg"></div><div class="meta"><h4>LeiBox <span>2026</span></h4><p>A ninety-second launch film, scored and cut in-house.</p></div></div>\r
      <div class="card b" data-k="card" data-src="w3" data-n="Card"><div class="th"><img class="art" alt="Concrete light" src="/media/inline/3d5396383812.jpg"></div><div class="meta"><h4>Build Reveal <span>2026</span></h4><p>A page that gets built in front of you, one cursor at a time.</p></div></div>\r
      <div class="card b" data-k="card" data-src="w4" data-n="Card"><div class="th"><img class="art" alt="Curved terrace" src="/media/inline/c06975008e1f.jpg"></div><div class="meta"><h4>Motion Lab <span>2025</span></h4><p>Easing curves, springs and timing studies you can poke at.</p></div></div>\r
    </div>\r
  </section>\r
  <section id="exp">\r
    <div class="kick b" data-k="text">02 \u2014 Experience</div>\r
    <h2 class="b" data-k="head" data-f="Instrument Serif" data-s="52">Where I've been building.</h2>\r
    <div class="row b" data-k="carry" data-n="Row"><div class="co">Independent</div><div><div class="t">Creative Developer</div><div class="d">Realtime 3D sites, product films and internal tools for small, ambitious teams.</div></div><div class="y">2024 \u2014 now</div></div>\r
    <div class="row b" data-k="carry" data-n="Row"><div class="co">Pantoria</div><div><div class="t">Lead Motion Developer</div><div class="d">Owned the interaction layer and launch visuals across the product line.</div></div><div class="y">2022 \u2014 2024</div></div>\r
    <div class="row b" data-k="carry" data-n="Row"><div class="co">Freelance</div><div><div class="t">3D &amp; Web Developer</div><div class="d">Campaign microsites, WebGL experiments, a lot of late-night shader debugging.</div></div><div class="y">2019 \u2014 2022</div></div>\r
  </section>\r
  <section id="stack">\r
    <div class="kick b" data-k="text">03 \u2014 Stack</div>\r
    <h2 class="b" data-k="head" data-f="Instrument Serif" data-s="52">Tools I reach for.</h2>\r
    <div class="chips b" data-k="kids" data-n="Auto layout"></div>\r
  </section>\r
  <section>\r
    <div class="kick b" data-k="text">04 \u2014 Activity</div>\r
    <h2 class="b" data-k="head" data-f="Instrument Serif" data-s="52">Shipping, most days.</h2>\r
    <div class="heat b" data-k="grid" data-n="Repeat grid"></div>\r
    <div class="heatcap b" data-k="carry" data-n="Caption"><span>1,284 contributions in the last year</span><span>Less \u25A2 \u25A2 \u25A2 \u25A2 More</span></div>\r
  </section>\r
  <section class="contact" id="contact">\r
    <div class="kick b" data-k="text">05 \u2014 Contact</div>\r
    <h2 class="b" data-k="head" data-f="Instrument Serif" data-s="72">Let's build something that <em>moves.</em></h2>\r
    <div class="ctas b" data-k="carry" data-n="Buttons"><a class="btn" href="mailto:hello@lei.build">hello@lei.build \u2192</a><a class="btn ghost" href="#">Back to top</a></div>\r
  </section>\r
  <footer class="b" data-k="carry" data-n="Footer"><span>\xA9 2026 Lei Shifu</span><span>Designed &amp; built in public, one cursor at a time.</span></footer>\r
</div>\r
</div></div><canvas id="fx" aria-hidden="true"></canvas><div id="logo"><svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="LeiBox"><title>LeiBox</title><path fill="#000" fill-rule="evenodd" clip-rule="evenodd" d="M212 59.403 A88 88 0 0 1 300 59.403 L404.258 119.597 A88 88 0 0 1 448.258 195.807 L448.258 316.193 A88 88 0 0 1 404.258 392.403 L300 452.597 A88 88 0 0 1 212 452.597 L107.742 392.403 A88 88 0 0 1 63.742 316.193 L63.742 195.807 A88 88 0 0 1 107.742 119.597 Z M247 273.618802154 L247 392.618802154 A27 27 0 0 0 287.5 416.001488056 L390.55702305 356.501488056 A27 27 0 0 0 363.55702305 309.736116252 L301 345.85343035 L301 273.618802154 A27 27 0 0 0 247 273.618802154 Z"/></svg>\r
</div><div id="bar">\r
  <div aria-hidden="true" class="tool on" id="t-move"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 2l9 5-4 1 2 5-2 1-2-5-3 3z" fill="currentColor"/></svg></div>\r
  <div aria-hidden="true" class="tool" id="t-frame"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 1v14M11 1v14M1 5h14M1 11h14"/></svg></div>\r
  <div aria-hidden="true" class="tool" id="t-rect"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="2.5" width="11" height="11" rx="1"/></svg></div>\r
  <div aria-hidden="true" class="tool" id="t-text"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3 3h10v2.5h-1.3V4.3H8.7v8.4H10V14H6v-1.3h1.3V4.3H4.3v1.2H3z"/></svg></div>\r
  <div class="sep"></div><div class="av" id="av"></div><span id="pct" style="width:36px;text-align:right;color:#8a8c92">0%</span><div class="sep"></div>\r
  <button id="mc-pause" type="button" aria-pressed="false">Pause</button><button id="rp" type="button">\u21BB Replay</button>\r
</div>\r
</div>`, [{ "family": "LeiBoxBuilderSerif", "source": "url(/media/inline/24e6c99ca08b.woff2) format('woff2')", "style": "italic", "weight": "400", "unicodeRange": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", "display": "swap" }, { "family": "LeiBoxBuilderSerif", "source": "url(/media/inline/37ddf465bbcc.woff2) format('woff2')", "style": "normal", "weight": "400", "unicodeRange": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", "display": "swap" }, { "family": "LeiBoxBuilderInter", "source": "url(/media/inline/f11d729bb0a4.woff2) format('woff2')", "style": "normal", "weight": "400", "unicodeRange": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", "display": "swap" }, { "family": "LeiBoxBuilderInter", "source": "url(/media/inline/f11d729bb0a4.woff2) format('woff2')", "style": "normal", "weight": "500", "unicodeRange": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", "display": "swap" }, { "family": "LeiBoxBuilderInter", "source": "url(/media/inline/f11d729bb0a4.woff2) format('woff2')", "style": "normal", "weight": "600", "unicodeRange": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", "display": "swap" }, { "family": "LeiBoxBuilderMono", "source": "url(/media/inline/35c2a72b759f.woff2) format('woff2')", "style": "normal", "weight": "500", "unicodeRange": "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", "display": "swap" }]);
}
export {
  mountMultiCursorBuilder
};
