// src/lib/motion-core/spider-music-player.mjs
import { gsap } from "gsap";
import { createSurface } from "../../_shared/motion-runtime";

// src/lib/motion-core/spider-music-player-art.mjs
var KNEES = [[24, -42], [35, -18], [39, 11], [25, 28]];
var FEET = [[17, -94], [62, 4], [53, 54], [17, 76]];
var SPIDER_MARKUP = `<svg class="sm-spider" viewBox="-104 -104 208 208">
 <defs>
  <radialGradient id="$spider-id-abdomen" gradientUnits="userSpaceOnUse" cx="-4" cy="-25" r="28"><stop offset="0" stop-color="#292a2b"/><stop offset=".42" stop-color="#151617"/><stop offset="1" stop-color="#050506"/></radialGradient>
  <radialGradient id="$spider-id-thorax" cx=".36" cy=".26" r=".75"><stop offset="0" stop-color="#303132"/><stop offset=".42" stop-color="#202122"/><stop offset="1" stop-color="#08090a"/></radialGradient>
  <radialGradient id="$spider-id-gloss"><stop offset="0" stop-color="#96989a" stop-opacity=".46"/><stop offset=".75" stop-color="#8a8c8e" stop-opacity=".3"/><stop offset="1" stop-color="#77797b" stop-opacity="0"/></radialGradient>
 </defs>
 ${Array.from({ length: 8 }, (_, i) => `<g class="sm-leg" data-leg="${i}"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g>`).join("")}
 <path class="sm-abdomen" d="M-4.5-5C-9.7-8.5-13.2-16-11.3-22.4-9.4-29-3.5-32.1 2.8-30.3 10.5-28.2 14-20.5 10.3-13.4 8-8.9 5.6-6 4.2-4.7Z" fill="url(#$spider-id-abdomen)"/>
 <path d="M-5-8C-10.2-15.2-9.8-23.4-3-28.6" fill="none" stroke="#9a9a9c" stroke-width=".65" opacity=".08"/>
 <ellipse class="sm-specular" cx="-2.4" cy="-23.5" rx="5.6" ry="3.1" fill="url(#$spider-id-gloss)"/>
 <path class="sm-palps" d="M-5.4 4.7Q-9.8 9.4-11.1 10.9-7.5 10-4.3 7.4L-5.8 14.8-1.8 8.1-1.3 15.8 1 8.3 4.8 15.4 3.5 7.8Q7.2 11.7 10.7 12.1L6.1 5.4Z"/>
 <circle class="sm-thorax" r="8.1" fill="url(#$spider-id-thorax)"/>
</svg>`;
function ribbon(a, b, firstWidth, lastWidth) {
  const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy), nx = -dy / length, ny = dx / length;
  return `M${a[0] + nx * firstWidth / 2},${a[1] + ny * firstWidth / 2}L${b[0] + nx * lastWidth / 2},${b[1] + ny * lastWidth / 2}Q${b[0]},${b[1]} ${b[0] - nx * lastWidth / 2},${b[1] - ny * lastWidth / 2}L${a[0] - nx * firstWidth / 2},${a[1] - ny * firstWidth / 2}Z`;
}
function createSpiderRenderer(svg) {
  const legs = [...svg.querySelectorAll(".sm-leg")].map((node) => ({ coxa: node.querySelector(".sm-coxa"), femur: node.querySelector(".sm-femur"), tibia: node.querySelector(".sm-tibia"), joint: node.querySelector(".sm-joint") }));
  const gloss = svg.querySelector(".sm-specular");
  let distance = 0, stride = 0;
  return (moved, angle) => {
    distance += moved;
    stride += (Math.min(1, moved / 1.8) - stride) * 0.32;
    legs.forEach((leg, index) => {
      const side = index < 4 ? -1 : 1, i = index % 4, phase = distance * 0.13 + i % 2 * Math.PI + (side < 0 ? 0 : Math.PI), lift = Math.sin(phase) * 6 * stride;
      const anchor = [side * 3.6, i * 3.2 - 6.2], hip = [side * 8.3, i * 3.7 - 8], knee = [KNEES[i][0] * side, KNEES[i][1] + lift * 0.65];
      const foot = [FEET[i][0] * side + Math.cos(phase) * 3.5 * stride, FEET[i][1] + lift], dx = foot[0] - knee[0], dy = foot[1] - knee[1], length = Math.hypot(dx, dy), nx = -dy / length, ny = dx / length;
      const cx = (knee[0] + foot[0]) / 2 + nx * 2.4 * side, cy = (knee[1] + foot[1]) / 2 + ny * 2.4 * side;
      leg.coxa.setAttribute("d", ribbon(anchor, hip, 3.1, 2.65));
      leg.femur.setAttribute("d", ribbon(hip, knee, 2.65, 1.9));
      leg.tibia.setAttribute("d", `M${knee[0] + nx * 0.9},${knee[1] + ny * 0.9}Q${cx + nx * 0.45},${cy + ny * 0.45} ${foot[0]},${foot[1]}Q${cx - nx * 0.45},${cy - ny * 0.45} ${knee[0] - nx * 0.9},${knee[1] - ny * 0.9}Z`);
      leg.joint.setAttribute("cx", String(knee[0]));
      leg.joint.setAttribute("cy", String(knee[1]));
    });
    gloss.setAttribute("transform", `rotate(${-angle} 0 -18)`);
  };
}

// src/lib/motion-core/spider-music-player.mjs
function createSpiderMusicPlayer(target, initial, CSS2, MARKUP2, DATA2, ICONS2) {
  const prefix = "sm-" + Math.random().toString(36).slice(2, 10);
  const scope = createSurface(target, { css: CSS2, markup: MARKUP2.replaceAll("$spider-id", prefix), width: 1416, height: 1080 }, initial);
  const { root, on } = scope, scene = root.querySelector(".sm-scene"), device = root.querySelector(".sm-device");
  const list = root.querySelector(".sm-list"), slot = root.querySelector(".sm-main-slot"), covers = root.querySelector(".sm-covers");
  const spiderNode = root.querySelector(".sm-spider"), drawSpider = createSpiderRenderer(spiderNode);
  const thread = root.querySelector(".sm-thread"), cocoon = root.querySelector(".sm-cocoon"), search = root.querySelector(".sm-search input");
  const seek = root.querySelector(".sm-progress input"), playButton = root.querySelector("[data-action=play]");
  const records = DATA2.map((track) => ({ ...track })), liked = new Set(DATA2.map((_, index) => index));
  const art = [...root.querySelectorAll(".sm-art")].map((node) => ({ node, x: 0, y: 0, w: 38, h: 38, r: 7, rotation: 0, jitterX: 0, jitterY: 0, jitterAngle: 0, opacity: 1, z: 4 }));
  const spider = { x: 0, y: 0, angle: 34 }, web = { beam: 0, wrap: 0, strain: 0, alpha: 0, track: 0 }, shake = { x: 0, angle: 0 };
  let options = { ...initial }, current = Number.isInteger(initial?.track) ? Math.max(0, Math.min(records.length - 1, initial.track)) : 0;
  let requested = current, pending = null, busy = false, dead = false, playing = initial?.playing ?? true, elapsed = 85;
  let transfer = null, walking = null, impact = null, labelTween = null, toastTimer = 0, geometryReady = false, fitScale = 1;
  const deviceScale = 1;
  let shuffle = false, repeat = false, side = "right", paintX = null, paintY = null;
  const query = (selector) => root.querySelector(selector), time = (seconds) => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  const rect = (node) => {
    const box = scope.rect(node), origin = scope.rect(device), angle = -shake.angle * Math.PI / 180, dx = (box.x + box.width / 2 - origin.x - origin.width / 2) / fitScale, dy = (box.y + box.height / 2 - origin.y - origin.height / 2) / fitScale, width = node.offsetWidth, height = node.offsetHeight, x = dx * Math.cos(angle) - dy * Math.sin(angle) + device.offsetWidth / 2 - device.clientLeft - width / 2, y = dx * Math.sin(angle) + dy * Math.cos(angle) + device.offsetHeight / 2 - device.clientTop - height / 2;
    return { x, y, left: x, top: y, right: x + width, bottom: y + height, width, height };
  }, coverBox = (index) => {
    const row = query(`.sm-row[data-track="${index}"]`), node = row?.querySelector(".sm-icon-slot");
    if (!node) return { x: 0, y: 0, w: 0, h: 0, r: 0 };
    const box = rect(node);
    return { x: box.x, y: box.y, w: box.width, h: box.height, r: 7 * deviceScale };
  };
  const mainBox = () => {
    const box = rect(slot);
    return { x: box.x, y: box.y, w: box.width, h: box.height, r: 24 * deviceScale };
  };
  const assign = (item, box) => Object.assign(item, box, { rotation: 0, jitterX: 0, jitterY: 0, jitterAngle: 0, opacity: 1 });
  function phase(name) {
    scene.dataset.phase = name;
  }
  function paintImpact() {
    device.style.setProperty("--sm-impact-x", shake.x + "px");
    device.style.setProperty("--sm-impact-angle", shake.angle + "deg");
  }
  function stopImpact() {
    impact?.kill();
    impact = null;
    shake.x = 0;
    shake.angle = 0;
    paintImpact();
    scene.dataset.vibrating = "false";
  }
  function kick(direction) {
    stopImpact();
    if (dead || scope.reduced()) return;
    scene.dataset.vibrating = "true";
    impact = gsap.timeline({ onUpdate: paintImpact, onComplete: () => {
      impact = null;
      scene.dataset.vibrating = "false";
    } });
    for (const [x, angle] of [[-0.15, -8e-3], [-1.48, -0.11], [-3.15, -0.253], [-2.53, -0.297], [0.16, -0.188], [3.35, 0.038], [3.49, 0.169], [0.75, 0.143], [-1.62, 0.034], [-2.28, -0.047], [-0.97, -0.06], [0.19, -0.036], [0.57, -6e-3], [0.34, 0.011], [0.04, 2e-3], [0, 0]]) impact.to(shake, { x: x * direction, angle: angle * direction, duration: 1 / 60, ease: "none" });
  }
  function restingPosition(which = side) {
    const box = rect(query(which === "right" ? ".sm-now" : ".sm-queue"));
    return { x: which === "right" ? box.right - 25 : box.left + 26, y: box.top + 49 };
  }
  function clipScreens() {
    let path = "";
    root.querySelectorAll(".sm-pane").forEach((pane) => {
      const { x, y, width: w, height: h } = rect(pane), r = parseFloat(scope.window.getComputedStyle(pane).borderTopLeftRadius);
      path += `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    });
    root.querySelectorAll(".sm-covers,.sm-web,.sm-spider-layer").forEach((layer) => {
      layer.style.clipPath = `path("${path}")`;
    });
    scene.dataset.screenClipped = "true";
  }
  function paint() {
    if (dead || !geometryReady) return;
    const visible = rect(list);
    art.forEach((item2, index) => {
      const moving = busy && (index === web.track || index === current), inMain = index === current || moving;
      let opacity = item2.opacity;
      if (!inMain) {
        const row = query(`.sm-row[data-track="${index}"]`);
        if (row?.hidden || item2.y + item2.h < visible.top || item2.y > visible.bottom) opacity = 0;
        else opacity *= Math.max(0, Math.min(1, (visible.bottom - item2.y - 34 * deviceScale) / (115 * deviceScale)));
      }
      item2.node.style.cssText = `transform:translate3d(${item2.x + item2.jitterX}px,${item2.y + item2.jitterY}px,0) rotate(${item2.rotation + item2.jitterAngle}deg);width:${item2.w}px;height:${item2.h}px;border-radius:${item2.r}px;opacity:${opacity};z-index:${item2.z};`;
    });
    const moved = paintX === null ? 0 : Math.hypot(spider.x - paintX, spider.y - paintY);
    paintX = spider.x;
    paintY = spider.y;
    spiderNode.style.transform = `translate(${spider.x - 104}px,${spider.y - 104}px) rotate(${spider.angle}deg)`;
    scene.dataset.spiderX = spider.x.toFixed(2);
    scene.dataset.spiderY = spider.y.toFixed(2);
    drawSpider(moved, spider.angle);
    if (web.alpha < 1e-3) {
      thread.setAttribute("d", "");
      cocoon.setAttribute("d", "");
      return;
    }
    const item = art[web.track], cx = item.x + item.jitterX + item.w / 2, cy = item.y + item.jitterY + item.h / 2;
    const heading = spider.angle * Math.PI / 180, startX = spider.x - Math.sin(heading) * 8, startY = spider.y + Math.cos(heading) * 8, endX = startX + (cx - startX) * web.beam, endY = startY + (cy - startY) * web.beam;
    const sag = Math.min(22 * deviceScale, Math.abs(endX - startX) * 0.025) * (1 - web.wrap * 0.6) + 3 * Math.sin(web.strain * Math.PI * 12) * Math.sin(web.strain * Math.PI);
    thread.setAttribute("d", `M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2 + sag} ${endX} ${endY}`);
    thread.style.opacity = String(web.alpha);
    const rings = 6, points = 16, rx = item.w * 0.61 + 8 * deviceScale, ry = item.h * 0.62 + 8 * deviceScale;
    const point = (ring, j) => {
      const angle = j / points * Math.PI * 2, factor = ring / rings, wobble = 1 + Math.sin(j * 2.4 + ring * 0.6) * 0.065;
      return [cx + Math.cos(angle) * rx * factor * wobble, cy + Math.sin(angle) * ry * factor * wobble];
    };
    let mesh = "";
    const amount = Math.max(0, Math.min(1, web.wrap));
    for (let r = 1; r <= rings; r++) {
      const limit = Math.min(points, Math.max(0, (amount * rings - r + 1) * points));
      if (limit <= 0) continue;
      for (let j = 0; j <= Math.ceil(limit); j++) {
        const p = point(r, Math.min(j, limit));
        mesh += (j ? " L " : " M ") + p[0] + " " + p[1];
      }
    }
    for (let j = 0; j < points; j += 2) {
      const p = point(Math.max(0, amount * rings), j);
      mesh += ` M ${cx} ${cy} L ${p[0]} ${p[1]}`;
    }
    cocoon.setAttribute("d", mesh);
    cocoon.style.opacity = String(web.alpha * amount * 0.82);
  }
  function progress() {
    seek.max = String(records[current].duration);
    seek.value = String(elapsed);
    seek.style.setProperty("--progress", `${elapsed / records[current].duration * 100}%`);
    query(".sm-elapsed").textContent = time(elapsed);
    query(".sm-remaining").textContent = "-" + time(Math.max(0, records[current].duration - elapsed));
  }
  function playback(next) {
    playing = Boolean(next);
    scene.dataset.playing = String(playing);
    playButton.innerHTML = ICONS2[playing ? "pause" : "play"];
    playButton.setAttribute("aria-label", playing ? "Pause" : "Play");
    playButton.setAttribute("aria-pressed", String(playing));
  }
  function labels(animate = false) {
    const track = records[current], next = records[(current + 1) % records.length], nodes = [query(".sm-title"), query(".sm-artist"), query(".sm-info"), query(".sm-up-next")];
    labelTween?.kill();
    query(".sm-title").textContent = track.title.replace(/ \(feat\..*\)$/, "");
    query(".sm-title").title = track.title;
    query(".sm-artist").textContent = track.artist;
    query(".sm-up-next").textContent = `${track.artist} is spinning now, with ${next.artist} queued right after.`;
    const tags = [track.genre, track.album, track.year, "Late night"];
    query(".sm-tags").replaceChildren(...tags.map((text) => {
      const span = target.ownerDocument.createElement("span");
      span.textContent = text;
      return span;
    }));
    query(".sm-bio-copy").textContent = `\u201C${track.title}\u201D from ${track.album}. ${track.artist} joins tonight\u2019s eight-record queue. Choose another cover, or let the little spider bring the next one over.`;
    const link = query(".sm-source");
    link.href = track.source;
    link.title = track.copyright;
    slot.setAttribute("aria-label", `${track.album} cover by ${track.artist}`);
    query("[data-action=like]").setAttribute("aria-pressed", String(liked.has(current)));
    root.querySelectorAll(".sm-row").forEach((row, index) => {
      row.setAttribute("aria-current", String(index === current));
      row.querySelector(".sm-next").hidden = index !== (current + 1) % records.length;
    });
    query(".sm-status").textContent = `${track.title} \u2014 ${track.artist}`;
    scene.dataset.track = String(current);
    progress();
    if (animate && !scope.reduced()) labelTween = gsap.fromTo(nodes, { opacity: 0, y: 7, filter: "blur(2px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.28, stagger: 0.035, overwrite: true });
    else gsap.set(nodes, { opacity: 1, y: 0, filter: "blur(0px)" });
  }
  function placeIdle() {
    art.forEach((item, index) => {
      assign(item, index === current ? mainBox() : coverBox(index));
      item.z = index === current ? 5 : 4;
    });
    paint();
  }
  function crossTo(timeline, which, at = 0, horizontal = 0.83) {
    const goal = restingPosition(which), rim = rect(query(".sm-now")).top - 100;
    timeline.to(spider, { y: rim, angle: which === "left" ? -25 : 25, duration: 0.32, ease: "power1.in" }, at).to(spider, { x: goal.x, y: rim, angle: which === "left" ? -90 : 90, duration: horizontal, ease: "none" }, at + 0.32).to(spider, { y: goal.y, angle: which === "left" ? -34 : 34, duration: 0.32, ease: "power1.out" }, at + 0.32 + horizontal);
    return 0.64 + horizontal;
  }
  function walk() {
    if (dead || scope.reduced()) return;
    walking?.kill();
    side = side === "right" ? "left" : "right";
    walking = gsap.timeline({ onUpdate: paint });
    crossTo(walking, side);
  }
  function commit(index, animate = true) {
    current = index;
    elapsed = 0;
    labels(animate);
    options.onTrackChange?.(index);
  }
  function finish(index) {
    if (dead) return;
    busy = false;
    web.alpha = 0;
    commit(index);
    placeIdle();
    phase("idle");
    transfer = null;
    if (pending !== null && pending.index !== current) {
      const next = pending;
      pending = null;
      select(next.index, next.direction);
    } else {
      pending = null;
      requested = current;
      walk();
    }
  }
  function select(index, direction) {
    if (dead || !Number.isInteger(index) || index < 0 || index >= records.length) return;
    requested = index;
    if (busy) {
      pending = { index, direction };
      return;
    }
    if (index === current) return;
    walking?.kill();
    walking = null;
    const backwards = direction === void 0 ? index < current : direction < 0, actionSide = backwards ? "left" : "right";
    side = actionSide;
    scene.dataset.pullFrom = backwards ? "right" : "left";
    if (scope.reduced()) {
      stopImpact();
      web.alpha = 0;
      Object.assign(spider, restingPosition(), { angle: side === "right" ? 34 : -34 });
      commit(index, false);
      placeIdle();
      phase("idle");
      return;
    }
    const old = current, subject = backwards ? old : index, item = art[subject];
    const row = query(`.sm-row[data-track="${subject}"]`);
    if (row?.hidden) {
      search.value = "";
      filter();
    }
    if (!backwards) {
      row.scrollIntoView({ block: "nearest", behavior: "instant" });
      placeIdle();
    }
    const start = { x: item.x, y: item.y, w: item.w, h: item.h, r: item.r };
    const end = backwards ? coverBox(old) : mainBox(), from = { x: start.x + start.w / 2, y: start.y + start.h / 2 }, to = { x: end.x + end.w / 2, y: end.y + end.h / 2 };
    const route = { p: 0 }, control = { x: from.x + (to.x - from.x) * 0.57, y: Math.min(from.y, to.y) - 100 * deviceScale };
    busy = true;
    web.track = subject;
    web.beam = 0;
    web.wrap = 0;
    web.strain = 0;
    web.alpha = 0;
    item.z = 7;
    cocoon.dataset.track = String(subject);
    const rest = restingPosition(actionSide), inside = { x: rest.x + (actionSide === "right" ? -73 : 73), y: rest.y + 34 };
    const face = Math.atan2(from.y - inside.y, from.x - inside.x) * 180 / Math.PI - 90;
    transfer = gsap.timeline({ onUpdate: paint, onComplete: () => finish(index) });
    const needsCross = spider.x > device.clientWidth / 2 !== (actionSide === "right"), lead = needsCross ? crossTo(transfer, actionSide, 0, 0.1) : 0;
    phase(needsCross ? "position" : "aim");
    const startAngle = needsCross ? actionSide === "right" ? 34 : -34 : spider.angle, angle = startAngle + ((face - startAngle + 540) % 360 - 180);
    transfer.call(() => {
      phase("aim");
      web.alpha = 1;
    }, [], lead).to(spider, { angle, x: inside.x, y: inside.y, duration: 0.32, ease: "power2.out" }, lead).to(web, { beam: 1, duration: 0.16, ease: "power2.out" }, lead + 0.02).call(() => phase("wrap"), [], lead + 0.18).to(web, { wrap: 1, strain: 1, duration: backwards ? 0.4 : 0.34, ease: "none" }, lead + 0.18).call(() => phase("carry"), [], lead + (backwards ? 0.6 : 0.54));
    const tension = (backwards ? 1 : -1) * Math.max(0.35, item.w / 526);
    const tremor = [[0, 0, 0], [12, 3.8, -0.64], [9.5, 2.9, -0.42], [-4.8, -1.5, 0.69], [-3.9, -1.6, 0.15], [2.35, 0.87, 0.16], [1.57, 0.67, -0.13], [0.26, 0.08, -0.02], [0, 0, 0]];
    tremor.forEach(([x, y, angle2], i) => {
      transfer.to(item, { jitterX: x * tension, jitterY: y * Math.abs(tension), jitterAngle: angle2, duration: 1 / 30, ease: "none" }, lead + 0.2 + i / 30);
    });
    const at = lead + (backwards ? 0.6 : 0.54), duration = backwards ? 0.6 : 0.54;
    transfer.to(spider, { x: rest.x + (actionSide === "right" ? -28 : 28), y: rest.y + 12, duration: 0.45, ease: "power1.inOut" }, at);
    if (backwards) {
      const arriving = art[index];
      assign(arriving, mainBox());
      arriving.z = 5;
      arriving.opacity = 0;
      transfer.to(arriving, { opacity: 1, duration: 0.34, ease: "power1.out" }, at + 0.27);
    }
    transfer.to(route, { p: 1, duration, ease: "power2.inOut", onUpdate() {
      const p = route.p, q = 1 - p, cx = q * q * from.x + 2 * q * p * control.x + p * p * to.x, cy = q * q * from.y + 2 * q * p * control.y + p * p * to.y;
      item.w = start.w + (end.w - start.w) * p;
      item.h = start.h + (end.h - start.h) * p;
      item.r = start.r + (end.r - start.r) * p;
      item.x = cx - item.w / 2;
      item.y = cy - item.h / 2;
      item.rotation = Math.sin(p * Math.PI) * (backwards ? -9 : 7);
    } }, at).to(web, { alpha: 0, duration: 0.2 }, at + 0.44).call(() => kick(backwards ? -1 : 1), [], at + duration - 0.035);
    if (!backwards) transfer.to(art[old], { opacity: 0, duration: 0.14 }, at + 0.36);
    paint();
  }
  function step(direction) {
    let next = (requested + direction + records.length) % records.length;
    if (shuffle) {
      next = Math.floor(Math.random() * (records.length - 1));
      if (next >= current) next++;
    }
    select(next, direction);
  }
  function fit() {
    if (dead) return;
    stopImpact();
    fitScale = Math.min(1, scene.clientHeight / 1080);
    scene.style.setProperty("--device-scale", String(fitScale));
    if (busy) {
      transfer?.kill();
      transfer = null;
      busy = false;
      web.alpha = 0;
      pending = null;
      commit(requested, false);
      phase("idle");
    }
    walking?.kill();
    walking = null;
    geometryReady = true;
    Object.assign(spider, restingPosition(), { angle: side === "right" ? 34 : -34 });
    clipScreens();
    placeIdle();
  }
  function filter() {
    const value = search.value.trim().toLowerCase();
    let matches = 0;
    root.querySelectorAll(".sm-row").forEach((row, index) => {
      const record = records[index];
      row.hidden = ![record.title, record.artist, record.album].join(" ").toLowerCase().includes(value);
      if (!row.hidden) matches++;
    });
    query(".sm-empty").hidden = matches > 0;
    list.scrollTop = 0;
    if (!busy) placeIdle();
  }
  function toast(text) {
    query(".sm-toast").textContent = text;
    query(".sm-toast").hidden = false;
    if (toastTimer) scope.clearTimeout(toastTimer);
    toastTimer = scope.setTimeout(() => {
      query(".sm-toast").hidden = true;
    }, 2200);
  }
  on(list, "click", (event) => {
    const row = event.target.closest(".sm-row");
    if (row) select(Number(row.dataset.track));
  });
  on(list, "scroll", () => {
    if (!busy) placeIdle();
  });
  on(search, "input", filter);
  on(seek, "input", () => {
    elapsed = Number(seek.value);
    progress();
  });
  on(scene, "click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "next") step(1);
    else if (action === "previous") step(-1);
    else if (action === "play") playback(!playing);
    else if (action === "shuffle") {
      shuffle = !shuffle;
      button.setAttribute("aria-pressed", String(shuffle));
    } else if (action === "repeat") {
      repeat = !repeat;
      button.setAttribute("aria-pressed", String(repeat));
    } else if (action === "like") {
      if (liked.has(current)) liked.delete(current);
      else liked.add(current);
      button.setAttribute("aria-pressed", String(liked.has(current)));
    } else if (action === "queue" || action === "back") {
      search.value = "";
      filter();
      query(`.sm-row[data-track="${current}"]`).scrollIntoView({ block: "center", behavior: "smooth" });
      query(`.sm-row[data-track="${current}"]`).focus({ preventScroll: true });
    } else if (action === "search") {
      search.focus();
      toast("Search by song, artist or album");
    } else if (action === "connect") toast("This device \xB7 " + records.length + " tracks in your queue");
    else if (action === "about") toast(records[current].album + " \xB7 " + records[current].year);
    else if (action === "add") {
      query(".sm-dialog").hidden = false;
      query(".sm-add-title").focus();
    } else if (action === "cancel") {
      query(".sm-dialog").hidden = true;
      query("[data-action=add]").focus();
    }
  });
  on(query(".sm-dialog"), "submit", (event) => {
    event.preventDefault();
    const title = query(".sm-add-title").value.trim(), artist = query(".sm-add-artist").value.trim();
    if (!title || !artist) return;
    const index = records.length, record = { ...records[0], id: "local-" + index, title, artist, album: "Your queue", duration: 210 };
    records.push(record);
    const row = query(".sm-row").cloneNode(true);
    row.dataset.track = String(index);
    row.setAttribute("aria-current", "false");
    row.querySelector(".sm-row-name").textContent = title;
    row.querySelector(".sm-row-artist").textContent = artist;
    row.querySelector(".sm-row-duration").textContent = time(record.duration);
    row.querySelector(".sm-next").hidden = true;
    list.insertBefore(row, query(".sm-empty"));
    const node = art[0].node.cloneNode(true);
    node.dataset.cover = String(index);
    covers.append(node);
    art.push({ node, x: 0, y: 0, w: 38, h: 38, r: 7, rotation: 0, jitterX: 0, jitterY: 0, jitterAngle: 0, opacity: 1, z: 4 });
    query(".sm-dialog").hidden = true;
    query(".sm-dialog").reset();
    search.value = "";
    filter();
    select(index);
  });
  on(scene, "keydown", (event) => {
    if (event.target.matches("input,textarea,select") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(0);
    } else if (event.key === "End") {
      event.preventDefault();
      select(records.length - 1);
    } else if (event.code === "Space" && event.target === scene) {
      event.preventDefault();
      playback(!playing);
    } else if (event.key === "Escape") {
      pending = null;
      query(".sm-dialog").hidden = true;
      if (search.value) {
        search.value = "";
        filter();
      }
    }
  });
  scope.setInterval(() => {
    if (dead || scope.document.hidden || !playing || busy) return;
    elapsed++;
    if (elapsed >= records[current].duration) {
      elapsed = 0;
      if (!repeat) step(1);
    }
    progress();
  }, 1e3);
  const resize = new scope.ResizeObserver(fit);
  resize.observe(scene);
  scope.addCleanup(() => resize.disconnect());
  const media = scope.matchMedia("(prefers-reduced-motion: reduce)");
  on(media, "change", () => {
    scope.controller.update({});
    if (scope.reduced()) {
      transfer?.kill();
      walking?.kill();
      stopImpact();
      busy = false;
      web.alpha = 0;
      if (current !== requested) commit(requested, false);
      else labels(false);
      phase("idle");
      placeIdle();
    }
  });
  on(scope.document, "visibilitychange", () => {
    if (scope.document.hidden) {
      walking?.pause();
      transfer?.pause();
      impact?.pause();
      labelTween?.pause();
    } else {
      walking?.resume();
      transfer?.resume();
      impact?.resume();
      labelTween?.resume();
    }
  });
  elapsed = Math.min(elapsed, records[current].duration);
  labels();
  playback(playing);
  fit();
  phase("idle");
  scope.ready();
  Promise.all([...root.querySelectorAll("img")].map((image) => image.decode().catch(() => {
  }))).then(() => {
    if (!dead) scope.requestAnimationFrame(() => {
      if (!dead) scene.dataset.ready = "true";
    });
  });
  scope.addCleanup(() => {
    dead = true;
    transfer?.kill();
    walking?.kill();
    impact?.kill();
    labelTween?.kill();
    gsap.killTweensOf([...art, spider, web, shake]);
  });
  return { ...scope.controller, update(next) {
    if (dead) return;
    options = { ...options, ...next };
    scope.controller.update(next);
    if (next.height !== void 0 || next.reducedMotion !== void 0) fit();
    if (next.playing !== void 0) playback(next.playing);
    if (next.track !== void 0) select(next.track);
  } };
}

// src/lib/motion-core/spider-music-player-entry.js
/*! Independently rebuilt by LeiBox from a Divan Raj motion reference. Album artwork is third-party content; original rights are retained.
Malibu — Anderson .Paak
https://music.apple.com/us/album/malibu/1065681363?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music69/v4/1b/b7/b1/1bb7b1a0-4ff7-5623-4992-3ef443cd6880/888915169681_cover.jpg/600x600bb.jpg
℗ 2016 OBE / Apeshit, Inc / EMPIRE
After Hours — The Weeknd
https://music.apple.com/us/album/after-hours/1499385848?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/2b/b9/fe/2bb9fef5-d7f3-8345-25a9-db0e79fde4e4/20UMGIM11048.rgb.jpg/600x600bb.jpg
℗ 2020 The Weeknd XO, Inc., marketed by Republic Records, a division of UMG Recordings, Inc.
"Awaken, My Love!" — Childish Gambino
https://music.apple.com/us/album/awaken-my-love/1771719334?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f1/3c/d7/f13cd7ab-7319-028a-8807-5991d0b308d4/0044003187658_Cover.jpg/600x600bb.jpg
℗ 2016 McDJ Entertainment under exclusive license to Glassnote Entertainment Group LLC
Blonde — Frank Ocean
https://music.apple.com/us/album/blonde/1146195596?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/bb/45/68/bb4568f3-68cd-619d-fbcb-4e179916545d/BlondCover-Final.jpg/600x600bb.jpg
℗ Boys Don't Cry
Currents — Tame Impala
https://music.apple.com/us/album/currents/1440838039?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/a8/2e/b4/a82eb490-f30a-a321-461a-0383c88fec95/15UMGIM23316.rgb.jpg/600x600bb.jpg
℗ 2015 Modular Recordings, under exclusive license to Universal Music Australia Pty Limited
Flower Boy — Tyler, The Creator
https://music.apple.com/us/album/flower-boy/1254572564?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/fd/fd/8c/fdfd8c26-b8f9-4768-41d3-b24773250c65/886446605814.jpg/600x600bb.jpg
℗ 2017 Columbia Records, a Division of Sony Music Entertainment, as exclusive licensee
SOS — SZA
https://music.apple.com/us/album/sos/1658650093?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/600x600bb.jpg
℗ 2022 Top Dawg Entertainment, under exclusive license to RCA Records
IGOR — Tyler, The Creator
https://music.apple.com/us/album/igor/1463409338?uo=4
https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/0c/06/05/0c060581-6242-6a2a-a677-20170f2cf8da/886447710180.jpg/600x600bb.jpg
℗ 2019 Columbia Records, a Division of Sony Music Entertainment, as exclusive licensee
*/
var CSS = `.sm-scene{position:relative;width:100%;height:var(--motion-height,1080px);overflow:hidden;background:#d5d5d5;color:#080909;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;isolation:isolate}\r
.sm-scene button,.sm-scene input{font:inherit}.sm-scene button{color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.sm-scene button:focus-visible,.sm-scene input:focus-visible,.sm-scene a:focus-visible{outline:3px solid #5067a2;outline-offset:4px}.sm-scene button:disabled{cursor:default}.sm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\r
.sm-device{position:absolute;left:50%;top:50%;width:1228px;height:868px;transform:translate(-50%,-50%) scale(var(--device-scale,1)) translateX(var(--sm-impact-x,0px)) rotate(var(--sm-impact-angle,0deg));border:10px solid transparent;border-radius:78px;background:linear-gradient(#0a0a0a,#0a0a0a) padding-box,linear-gradient(#fafafd,#e3e3e7 45%,#c3c3c9 85%,#e5e5e9) border-box;box-shadow:0 2px 2px #0003,0 25px 38px #0002,0 45px 65px #0001;outline:1px solid #ffffffa8;transform-origin:center}\r
.sm-device::before,.sm-device::after{content:"";position:absolute;top:-14px;height:5px;background:linear-gradient(#ddd,#b7b7b8);border-radius:2px;width:56px;right:190px}.sm-device::after{right:260px;width:12px}.sm-hinge{position:absolute;left:50%;top:49%;height:42px;width:4px;background:#777;border-radius:4px;transform:translateX(-50%)}\r
.sm-pane{position:absolute;top:8px;bottom:8px;width:calc(50% - 13px);background:#fff;border-radius:60px;overflow:hidden}.sm-queue{left:8px;padding:44px 32px 0 35px}.sm-now{right:8px;padding:44px 31px 30px 34px}.sm-clock{position:absolute;right:34px;top:31px;font-size:16px;font-weight:700}.sm-queue h1{margin:3px 68px 16px 1px;font:400 31px/37px Georgia,'Times New Roman',serif;letter-spacing:-.75px;position:relative;top:3px}.sm-intro{font-size:18px;line-height:25px;color:#4d4d4f;margin:18px 69px 25px 1px}.sm-network{position:absolute;right:31px;top:62px;width:42px;height:42px;display:grid;place-items:center;border:2px dotted #9a9a9a;border-radius:50%;background:white}.sm-network svg{width:20px;height:20px}.sm-back{position:absolute;right:29px;top:130px;border:1px solid #e8e8e9;border-radius:50%;background:#f7f7f7;width:52px;height:52px;display:grid;place-items:center}.sm-back svg{width:20px;height:20px}.sm-queue h2{font-size:13px;letter-spacing:.2px;font-weight:700;margin:0 0 10px 1px}.sm-up-next{height:58px;margin:0 30px 10px 1px;color:#555;font-size:18px;line-height:25px}.sm-columns{display:grid;grid-template-columns:234px 174px 1fr;font-size:11px;letter-spacing:.5px;color:#858585;padding:0 10px 11px 3px}\r
.sm-list{height:480px;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain;mask-image:linear-gradient(#000 0%,#000 69%,transparent 100%);margin:0 0 0 -12px;padding:0 0 100px}.sm-list::-webkit-scrollbar{display:none}.sm-row{display:grid;grid-template-columns:221px 176px 1fr;align-items:center;text-align:left;position:relative;min-height:65px;width:100%;border:0;background:transparent;padding:10px 12px;gap:0;border-radius:14px;font-size:16px;transition:background-color .15s}.sm-row:hover{background:#f5f5f6}.sm-row[aria-current=true]{background:linear-gradient(90deg,#e7e7ea 0 232px,#fff 232px 234px,#f2f2f4 234px 408px,#fff 408px 410px,#f2f2f4 410px)}.sm-row-title{display:flex;align-items:center;min-width:0;gap:14px}.sm-row-title>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}.sm-row[aria-current=true] .sm-row-name{font-weight:600}.sm-icon-slot{flex:0 0 38px;display:block;width:38px;height:38px;border:1px solid #e0e0e0;border-radius:7px;background:#f6f6f6;overflow:hidden}.sm-echo{display:block;width:100%;height:100%;object-fit:cover;opacity:0}.sm-row[aria-current=true] .sm-echo{opacity:1}.sm-row-artist{font-size:15px;color:#555;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 8px 0 16px}.sm-row-time{font-family:'Courier New',monospace;color:#656568;font-size:14px;display:flex;padding-left:14px;gap:9px;align-items:center}.sm-next{font:600 9px/17px Arial,sans-serif;letter-spacing:1px;background:#0b0c0c;color:#d1e97a;padding:0 7px;border-radius:5px}.sm-equalizer{display:none;width:22px;height:15px;align-items:flex-end;gap:2px}.sm-equalizer i{width:3px;background:#0a0a0a;height:10px;border-radius:1px;animation:sm-level .65s ease-in-out infinite alternate}.sm-equalizer i:nth-child(2){height:14px;animation-delay:-.3s}.sm-equalizer i:nth-child(3){height:8px;animation-delay:-.5s}.sm-equalizer i:nth-child(4){height:12px;animation-delay:-.1s}.sm-row[aria-current=true] .sm-equalizer{display:flex}.sm-scene[data-playing=false] .sm-equalizer i{animation-play-state:paused}.sm-empty{text-align:center;font-size:15px;color:#777;padding:35px 0}\r
.sm-searchbar{position:absolute;bottom:24px;left:24px;right:24px;display:flex;gap:8px;align-items:center;height:52px}.sm-circle{flex:0 0 52px;width:52px;height:52px;border:1px solid #e5e5e5;border-radius:50%;background:#f7f7f7;display:grid;place-items:center}.sm-circle svg{width:24px;height:24px}.sm-search{height:52px;display:flex;align-items:center;min-width:0;flex:1;gap:10px;border:1px solid #e5e5e5;border-radius:28px;background:#f7f7f7;padding:0 18px}.sm-search svg{width:19px;height:19px;flex:0 0 19px;color:#888}.sm-search input{width:100%;border:0;outline:0;background:transparent;font-size:16px;min-width:0;color:#333}.sm-search input::placeholder{color:#777}\r
.sm-kicker{color:#777;font-size:10px;letter-spacing:1.65px;margin:4px 0 11px}.sm-title{font:700 49px/54px Georgia,'Times New Roman',serif;letter-spacing:-3.5px;margin:0 0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sm-artist{font-size:18px;color:#555;height:26px;margin:0 0 18px}.sm-main-slot{width:100%;height:374px;border-radius:24px;background:#ededed;position:relative}.sm-main-slot::after{content:"";position:absolute;inset:0;border:1px solid #0001;border-radius:inherit;pointer-events:none}.sm-tools{position:absolute;z-index:6;right:14px;top:96px;width:54px;border:1px solid #ffffff55;border-radius:27px;background:#10101066;backdrop-filter:blur(15px);padding:10px 0;display:grid;gap:4px}.sm-tools button,.sm-tools a{border:0;background:transparent;color:#fff;height:38px;width:52px;display:grid;place-items:center}.sm-tools svg{width:21px;height:21px}.sm-tools [data-action=like][aria-pressed=false] svg path{fill:none;stroke:currentColor;stroke-width:1.8}\r
.sm-info{height:132px;display:grid;grid-template-columns:108px 1fr;gap:20px;align-items:start;padding:29px 0 18px}.sm-tags{font-size:16px;line-height:20px;border-right:1px solid #d4d4d4;padding-right:12px;overflow:hidden}.sm-tags span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sm-bio{margin:0;color:#4c4c4d;font-size:13px;line-height:17px}.sm-tools .sm-source{margin:0;text-decoration:none}.sm-transport{height:119px;border:1px solid #eee;border-radius:32px;background:linear-gradient(#fff,#fafafa);box-shadow:0 14px 30px #00000012,0 1px 2px #00000003;padding:15px 20px 12px}.sm-progress{display:grid;grid-template-columns:164px 128px 1fr;align-items:center;gap:0;height:22px}.sm-progress output{font:italic 11px 'Courier New',monospace;color:#777;min-width:45px}.sm-progress output:last-child{text-align:right}.sm-progress input{width:100%;height:18px;margin:0;accent-color:#080909;cursor:pointer;appearance:none;background:transparent}.sm-progress input::-webkit-slider-runnable-track{height:3px;border-radius:3px;background:linear-gradient(to right,#111 var(--progress,36%),#ddd var(--progress,36%))}.sm-progress input::-webkit-slider-thumb{appearance:none;height:12px;width:12px;background:#090a0a;border-radius:50%;margin-top:-4.5px}.sm-progress input::-moz-range-track{height:3px;background:#ddd}.sm-progress input::-moz-range-progress{height:3px;background:#111}.sm-progress input::-moz-range-thumb{width:12px;height:12px;border:0;background:#111;border-radius:50%}.sm-buttons{display:flex;align-items:center;justify-content:space-between;margin-top:7px}.sm-control{border:0;background:transparent;display:grid;place-items:center;width:48px;height:48px;border-radius:50%;position:relative}.sm-control svg{width:26px;height:26px}.sm-control[data-action=previous]{left:-8px}.sm-control[data-action=next]{left:8px}.sm-control[data-action=play]{width:60px;height:60px;background:#090a0a;color:#fff}.sm-control[data-action=play] svg{width:28px;height:28px}.sm-control:not([data-action=play])[aria-pressed=true]::after{content:"";position:absolute;bottom:3px;left:50%;width:4px;height:4px;border-radius:50%;background:currentColor}.sm-control:active{transform:scale(.93)}\r
.sm-covers,.sm-web,.sm-spider-layer{position:absolute;inset:0;pointer-events:none;z-index:4}.sm-art{position:absolute;left:0;top:0;overflow:hidden;transform-origin:center;will-change:transform,width,height;border-radius:7px;background:#eee;pointer-events:none;isolation:isolate}.sm-art img{display:block;width:100%;height:100%;object-fit:cover}.sm-web{z-index:8;width:100%;height:100%;overflow:visible}.sm-thread{fill:none;stroke:#363638;stroke-width:.8;stroke-linecap:round}.sm-cocoon{fill:none;stroke:#303035;stroke-width:.75;stroke-linecap:round;stroke-linejoin:round;opacity:.85}.sm-spider-layer{z-index:9}.sm-spider{position:absolute;left:0;top:0;width:208px;height:208px;overflow:visible;filter:drop-shadow(1px 3px 2.2px #0003);transform-origin:50% 50%}.sm-leg{fill:#121314;stroke:none}.sm-joint{fill:#111213}.sm-palps{fill:#111213}.sm-dialog{position:absolute;z-index:12;left:28px;right:28px;bottom:84px;padding:20px;border:1px solid #ddd;border-radius:22px;background:#fffffff2;box-shadow:0 8px 30px #0002;backdrop-filter:blur(16px);font-size:15px}.sm-dialog p{margin:0 0 10px;font-size:15px;line-height:21px}.sm-dialog label{display:block;font-size:12px;margin-top:10px}.sm-dialog input{display:block;width:100%;font-size:15px;padding:9px 10px;border:1px solid #ccc;border-radius:9px;margin-top:4px}.sm-dialog button{margin-top:14px;border:1px solid #ddd;border-radius:16px;padding:7px 15px;background:#fafafa}.sm-dialog button[type=submit]{background:#111;color:#fff;margin-right:8px}.sm-toast{position:absolute;z-index:12;bottom:20px;left:50%;transform:translateX(-50%);padding:10px 20px;border-radius:20px;background:#151515eb;color:white;font-size:14px;white-space:nowrap;box-shadow:0 4px 20px #0002}\r
@keyframes sm-level{from{transform:scaleY(.4)}to{transform:scaleY(1)}}\r
:host([data-reduced-motion=true]) .sm-equalizer i{animation:none}\r
`;
var MARKUP = `<main class="sm-scene notranslate" translate="no" tabindex="0" aria-label="Spider track switcher"><div class="sm-device"><span class="sm-hinge" aria-hidden="true"></span><section class="sm-pane sm-queue" aria-label="Tonight's queue"><span class="sm-clock">9:41</span><span class="sm-network" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg></span><button type="button" class="sm-back" data-action="back" aria-label="Return to current track"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4-7 8 7 8"/></svg></button><h1>Tonight\u2019s queue:<br>Late Night Drive</h1><p class="sm-intro">Eight songs for the long way home. Tap any track, or press next and the little spider will fetch it for you.</p><h2>UP NEXT</h2><p class="sm-up-next"></p><div class="sm-columns" aria-hidden="true"><span>SONG</span><span>ARTIST</span><span>TIME</span></div><div class="sm-list" aria-label="Song queue"><button type="button" class="sm-row" data-track="0" aria-current="true"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/f581c54f870e.webp" alt=""/></span><span class="sm-row-name">Come Down</span></span><span class="sm-row-artist">Anderson .Paak</span><span class="sm-row-time"><span class="sm-row-duration">2:50</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="1" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/3e799ec454d0.webp" alt=""/></span><span class="sm-row-name">After Hours</span></span><span class="sm-row-artist">The Weeknd</span><span class="sm-row-time"><span class="sm-row-duration">6:01</span><span class="sm-next" >NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="2" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/f460673f462c.webp" alt=""/></span><span class="sm-row-name">Redbone</span></span><span class="sm-row-artist">Childish Gambino</span><span class="sm-row-time"><span class="sm-row-duration">5:27</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="3" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/8151db165bf2.webp" alt=""/></span><span class="sm-row-name">Pink + White</span></span><span class="sm-row-artist">Frank Ocean</span><span class="sm-row-time"><span class="sm-row-duration">3:05</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="4" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/57c78a0959c1.webp" alt=""/></span><span class="sm-row-name">The Moment</span></span><span class="sm-row-artist">Tame Impala</span><span class="sm-row-time"><span class="sm-row-duration">4:15</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="5" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/0bbbe306786b.webp" alt=""/></span><span class="sm-row-name">See You Again</span></span><span class="sm-row-artist">Tyler, The Creator</span><span class="sm-row-time"><span class="sm-row-duration">3:00</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="6" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/969bf020e840.webp" alt=""/></span><span class="sm-row-name">Good Days</span></span><span class="sm-row-artist">SZA</span><span class="sm-row-time"><span class="sm-row-duration">4:38</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><button type="button" class="sm-row" data-track="7" aria-current="false"><span class="sm-row-title"><span class="sm-icon-slot"><img class="sm-echo" src="/media/inline/6367efecc72f.webp" alt=""/></span><span class="sm-row-name">EARFQUAKE</span></span><span class="sm-row-artist">Tyler, The Creator</span><span class="sm-row-time"><span class="sm-row-duration">3:10</span><span class="sm-next" hidden>NEXT</span><span class="sm-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></button><p class="sm-empty" hidden>No matching tracks</p></div><div class="sm-searchbar"><button type="button" class="sm-circle" data-action="add" aria-label="Add a track"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18"/></svg></button><label class="sm-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input type="search" aria-label="Search songs or artists" placeholder="Search or ask Siri" autocomplete="off"/></label><button type="button" class="sm-circle" data-action="search" aria-label="Focus song search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11v2a7 7 0 0 0 14 0v-2M12 20v3"/></svg></button></div><form class="sm-dialog" hidden aria-label="Add a track"><p>Add to tonight\u2019s queue</p><label>Song<input class="sm-add-title" maxlength="60" required/></label><label>Artist<input class="sm-add-artist" maxlength="40" required/></label><button type="submit">Add track</button><button type="button" data-action="cancel">Cancel</button></form></section><section class="sm-pane sm-now" aria-label="Now playing"><p class="sm-kicker">NOW PLAYING \u2014 LATE NIGHT DRIVE</p><h2 class="sm-title"></h2><p class="sm-artist"></p><div class="sm-main-slot" role="img"><div class="sm-tools"><button type="button" data-action="like" aria-label="Like this track" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4 3.6 12.5a5.2 5.2 0 0 1 7.5-7.2l.9 1 .9-1a5.2 5.2 0 0 1 7.5 7.2Z" fill="currentColor" stroke="none"/></svg></button><a class="sm-source" data-action="about" aria-label="View album artwork source" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.7 4.9h16.6v12h-5.8L11 20.4v-3.5H3.7Z"/><path d="M7.3 8.7h9.4M7.3 12.3h6.4"/></svg></a><button type="button" data-action="connect" aria-label="Playback device" ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.3 18.8H4.6A1.6 1.6 0 0 1 3 17.2V5.6A1.6 1.6 0 0 1 4.6 4h14.8A1.6 1.6 0 0 1 21 5.6v11.6a1.6 1.6 0 0 1-1.6 1.6h-2.7M8.1 21 12 15.2 15.9 21Z"/></svg></button><button type="button" data-action="queue" aria-label="Show current track in queue" ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5h15M3.5 11.4h8.2M3.5 17.8h8.2m4.8-6.3 5.1 4.9-5.1 4.9Z"/></svg></button></div></div><div class="sm-info"><div class="sm-tags"></div><p class="sm-bio"><span class="sm-bio-copy"></span></p></div><div class="sm-transport"><div class="sm-progress"><output class="sm-elapsed">1:25</output><input type="range" aria-label="Playback position" min="0" max="170" step="1" value="85"/><output class="sm-remaining">-1:25</output></div><div class="sm-buttons"><button type="button" data-action="shuffle" aria-label="Shuffle" class="sm-control" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.7h2.6c4.9 0 7.1 10.6 12 10.6H21m-3.5-3.5 3.5 3.5-3.5 3.5M3 17.3h2.6c2.3 0 3.8-2.4 5.3-5.1m2.7-4c1.2-1.1 2.4-1.5 4-1.5H21m-3.5-3.5L21 6.7l-3.5 3.5"/></svg></button><button type="button" data-action="previous" aria-label="Previous track" class="sm-control"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.1 3.6h1.6v16.8H4.1zM18.9 4.1a1 1 0 0 1 1.5.8v14.2a1 1 0 0 1-1.5.8L7.4 12.8a.9.9 0 0 1 0-1.6Z" fill="currentColor" stroke="none"/></svg></button><button type="button" data-action="play" aria-label="Pause" class="sm-control" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.1" y="4.7" width="4.5" height="14.6" rx="1.1" fill="currentColor" stroke="none"/><rect x="13.4" y="4.7" width="4.5" height="14.6" rx="1.1" fill="currentColor" stroke="none"/></svg></button><button type="button" data-action="next" aria-label="Next track" class="sm-control"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.3 3.6h1.6v16.8h-1.6zM5.1 4.1a1 1 0 0 0-1.5.8v14.2a1 1 0 0 0 1.5.8l11.5-7.1a.9.9 0 0 0 0-1.6Z" fill="currentColor" stroke="none"/></svg></button><button type="button" data-action="repeat" aria-label="Repeat track" class="sm-control" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10V8.2a3 3 0 0 1 3-3H20m-3-3 3 3-3 3M20.5 14v1.8a3 3 0 0 1-3 3H4m3 3-3-3 3-3"/></svg></button></div></div></section><div class="sm-covers" aria-hidden="true"><div class="sm-art" data-cover="0"><img src="/media/inline/f581c54f870e.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="1"><img src="/media/inline/3e799ec454d0.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="2"><img src="/media/inline/f460673f462c.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="3"><img src="/media/inline/8151db165bf2.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="4"><img src="/media/inline/57c78a0959c1.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="5"><img src="/media/inline/0bbbe306786b.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="6"><img src="/media/inline/969bf020e840.webp" alt="" draggable="false"/></div><div class="sm-art" data-cover="7"><img src="/media/inline/6367efecc72f.webp" alt="" draggable="false"/></div></div><svg class="sm-web" aria-hidden="true"><path class="sm-thread"/><path class="sm-cocoon"/></svg><div class="sm-spider-layer" aria-hidden="true"><svg class="sm-spider" viewBox="-104 -104 208 208">
 <defs>
  <radialGradient id="$spider-id-abdomen" gradientUnits="userSpaceOnUse" cx="-4" cy="-25" r="28"><stop offset="0" stop-color="#292a2b"/><stop offset=".42" stop-color="#151617"/><stop offset="1" stop-color="#050506"/></radialGradient>
  <radialGradient id="$spider-id-thorax" cx=".36" cy=".26" r=".75"><stop offset="0" stop-color="#303132"/><stop offset=".42" stop-color="#202122"/><stop offset="1" stop-color="#08090a"/></radialGradient>
  <radialGradient id="$spider-id-gloss"><stop offset="0" stop-color="#96989a" stop-opacity=".46"/><stop offset=".75" stop-color="#8a8c8e" stop-opacity=".3"/><stop offset="1" stop-color="#77797b" stop-opacity="0"/></radialGradient>
 </defs>
 <g class="sm-leg" data-leg="0"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="1"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="2"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="3"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="4"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="5"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="6"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g><g class="sm-leg" data-leg="7"><path class="sm-coxa"/><path class="sm-femur"/><path class="sm-tibia"/><circle class="sm-joint" r="1.25"/></g>
 <path class="sm-abdomen" d="M-4.5-5C-9.7-8.5-13.2-16-11.3-22.4-9.4-29-3.5-32.1 2.8-30.3 10.5-28.2 14-20.5 10.3-13.4 8-8.9 5.6-6 4.2-4.7Z" fill="url(#$spider-id-abdomen)"/>
 <path d="M-5-8C-10.2-15.2-9.8-23.4-3-28.6" fill="none" stroke="#9a9a9c" stroke-width=".65" opacity=".08"/>
 <ellipse class="sm-specular" cx="-2.4" cy="-23.5" rx="5.6" ry="3.1" fill="url(#$spider-id-gloss)"/>
 <path class="sm-palps" d="M-5.4 4.7Q-9.8 9.4-11.1 10.9-7.5 10-4.3 7.4L-5.8 14.8-1.8 8.1-1.3 15.8 1 8.3 4.8 15.4 3.5 7.8Q7.2 11.7 10.7 12.1L6.1 5.4Z"/>
 <circle class="sm-thorax" r="8.1" fill="url(#$spider-id-thorax)"/>
</svg></div></div><span class="sm-toast" hidden role="status"></span><span class="sm-status sm-sr" role="status" aria-live="polite"></span></main>`;
var DATA = [{ "id": "malibu", "title": "Come Down", "artist": "Anderson .Paak", "album": "Malibu", "duration": 170, "year": "2016", "genre": "R&B/Soul", "source": "https://music.apple.com/us/album/malibu/1065681363?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music69/v4/1b/b7/b1/1bb7b1a0-4ff7-5623-4992-3ef443cd6880/888915169681_cover.jpg/600x600bb.jpg", "copyright": "\u2117 2016 OBE / Apeshit, Inc / EMPIRE", "file": "/media/spider-music/malibu.webp" }, { "id": "after-hours", "title": "After Hours", "artist": "The Weeknd", "album": "After Hours", "duration": 361, "year": "2020", "genre": "R&B/Soul", "source": "https://music.apple.com/us/album/after-hours/1499385848?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/2b/b9/fe/2bb9fef5-d7f3-8345-25a9-db0e79fde4e4/20UMGIM11048.rgb.jpg/600x600bb.jpg", "copyright": "\u2117 2020 The Weeknd XO, Inc., marketed by Republic Records, a division of UMG Recordings, Inc.", "file": "/media/spider-music/after-hours.webp" }, { "id": "awaken", "title": "Redbone", "artist": "Childish Gambino", "album": '"Awaken, My Love!"', "duration": 327, "year": "2016", "genre": "Hip-Hop/Rap", "source": "https://music.apple.com/us/album/awaken-my-love/1771719334?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f1/3c/d7/f13cd7ab-7319-028a-8807-5991d0b308d4/0044003187658_Cover.jpg/600x600bb.jpg", "copyright": "\u2117 2016 McDJ Entertainment under exclusive license to Glassnote Entertainment Group LLC", "file": "/media/spider-music/awaken.webp" }, { "id": "blonde", "title": "Pink + White", "artist": "Frank Ocean", "album": "Blonde", "duration": 185, "year": "2016", "genre": "Pop", "source": "https://music.apple.com/us/album/blonde/1146195596?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/bb/45/68/bb4568f3-68cd-619d-fbcb-4e179916545d/BlondCover-Final.jpg/600x600bb.jpg", "copyright": "\u2117 Boys Don't Cry", "file": "/media/spider-music/blonde.webp" }, { "id": "currents", "title": "The Moment", "artist": "Tame Impala", "album": "Currents", "duration": 255, "year": "2015", "genre": "Alternative", "source": "https://music.apple.com/us/album/currents/1440838039?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/a8/2e/b4/a82eb490-f30a-a321-461a-0383c88fec95/15UMGIM23316.rgb.jpg/600x600bb.jpg", "copyright": "\u2117 2015 Modular Recordings, under exclusive license to Universal Music Australia Pty Limited", "file": "/media/spider-music/currents.webp" }, { "id": "flower-boy", "title": "See You Again (feat. Kali Uchis)", "artist": "Tyler, The Creator", "album": "Flower Boy", "duration": 180, "year": "2017", "genre": "Hip-Hop/Rap", "source": "https://music.apple.com/us/album/flower-boy/1254572564?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/fd/fd/8c/fdfd8c26-b8f9-4768-41d3-b24773250c65/886446605814.jpg/600x600bb.jpg", "copyright": "\u2117 2017 Columbia Records, a Division of Sony Music Entertainment, as exclusive licensee", "file": "/media/spider-music/flower-boy.webp" }, { "id": "sos", "title": "Good Days", "artist": "SZA", "album": "SOS", "duration": 278, "year": "2022", "genre": "R&B/Soul", "source": "https://music.apple.com/us/album/sos/1658650093?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/600x600bb.jpg", "copyright": "\u2117 2022 Top Dawg Entertainment, under exclusive license to RCA Records", "file": "/media/spider-music/sos.webp" }, { "id": "igor", "title": "EARFQUAKE", "artist": "Tyler, The Creator", "album": "IGOR", "duration": 190, "year": "2019", "genre": "Hip-Hop/Rap", "source": "https://music.apple.com/us/album/igor/1463409338?uo=4", "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/0c/06/05/0c060581-6242-6a2a-a677-20170f2cf8da/886447710180.jpg/600x600bb.jpg", "copyright": "\u2117 2019 Columbia Records, a Division of Sony Music Entertainment, as exclusive licensee", "file": "/media/spider-music/igor.webp" }];
var ICONS = { "play": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.6 4.2c-.8-.5-1.6 0-1.6.9v13.8c0 .9.8 1.4 1.6.9l11-6.9a1 1 0 0 0 0-1.8Z" fill="currentColor" stroke="none"/></svg>', "pause": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.1" y="4.7" width="4.5" height="14.6" rx="1.1" fill="currentColor" stroke="none"/><rect x="13.4" y="4.7" width="4.5" height="14.6" rx="1.1" fill="currentColor" stroke="none"/></svg>' };
function mountSpiderMusicPlayer(target, options = {}) {
  return createSpiderMusicPlayer(target, options, CSS, MARKUP, DATA, ICONS);
}
export {
  mountSpiderMusicPlayer
};
