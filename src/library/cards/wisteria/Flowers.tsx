import { useLayoutEffect, useRef } from 'react';

export interface FlowersProps {
  ids: number[];
  wind: boolean;
  hold: boolean;
  burst: number;
  staticMode: boolean;
}

// 长按期间把花瓣播放速度降到 0.35×：约 200ms 缓入、松手约 420ms 缓出；
// 虚拟时钟 vt 保证爆开、飘落与重生看起来是同一个节奏。
const HOLD_SCALE = 0.35;
const EASE_DOWN_MS = 200;
const EASE_UP_MS = 420;

// 爆开的瓣比松手慢一点：初速略低、阻尼与抬升略大，让整团向外绽开而不是射出去。
const BURST_SPEED = 0.8;
const BURST_DRAG = 0.994;
const BURST_GRAVITY = 0.042;
const BURST_SWIRL = 0.15;

type Pen = CanvasRenderingContext2D;
/** 根点 x/y、末梢 x/y、冠幅、节点数、受光程度 */
type Stem = [number, number, number, number, number, number, number];

// 坐标属于 1000 × 760 舞台，绘制顺序由后往前。
const STEMS: Stem[] = [
  [332, 258, 304, 394, 30, 16, -8],
  [391, 232, 366, 375, 36, 17, -6],
  [481, 147, 458, 321, 45, 18, -5],
  [665, 182, 662, 394, 60, 20, 1],
  [724, 228, 704, 526, 45, 24, -4],
  [365, 270, 319, 455, 44, 18, 0],
  [443, 194, 409, 386, 49, 20, 3],
  [524, 156, 549, 344, 48, 19, 0],
  [594, 163, 585, 489, 56, 24, 5],
  [563, 254, 548, 467, 46, 22, 5],
  [748, 264, 726, 544, 43, 24, -2],
  [768, 303, 790, 603, 45, 25, 2]
];

/** 固定种子的线性同余随机数，保证同一花序每次生长形态一致 */
function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** 超出预置花枝数量的文件用同一套散列生成额外花枝，位置仍然稳定 */
function shape(id: number): Stem {
  if (STEMS[id]) return STEMS[id];
  const r = random(id * 97 + 11);
  const x = 411 + r() * 344;
  return [x, 178 + r() * 74, x + (r() - 0.5) * 92, 396 + r() * 137, 32 + r() * 13, 19, 0];
}

function cubic(
  p: Pen,
  x: number,
  y: number,
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
  color: string,
  width: number
) {
  p.beginPath();
  p.moveTo(x, y);
  p.bezierCurveTo(a, b, c, d, e, f);
  p.strokeStyle = color;
  p.lineWidth = width;
  p.stroke();
}

/** 叶枝：主脉一条，两侧对生小叶，越靠梢越细越小 */
function frond(p: Pen, x: number, y: number, dx: number, dy: number, n: number, light: number) {
  p.save();
  p.translate(x, y);
  p.rotate(Math.atan2(dy, dx));
  const L = Math.hypot(dx, dy);
  cubic(p, 0, 0, L * 0.37, -3, L * 0.68, 1, L, 0, '#344137', 1.1);

  for (let i = 0; i < n; i++) {
    const t = i / n;
    const len = 14 * (1 - 0.46 * t);
    const w = 6.15 * (1 - 0.45 * t);
    for (const s of [-1, 1]) {
      p.save();
      p.translate(t * L + (s === 1 ? 2.8 : 0), -1.3 * Math.sin(t * Math.PI));
      p.rotate(s * (0.79 + 0.18 * Math.sin(i * 2.1)));
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(len * 0.36, -w, len * 0.79, -w * 0.44, len * 1.37, 0);
      p.bezierCurveTo(len * 0.68, w * 0.2, len * 0.42, w * 0.96, 0, 0);
      const g = p.createLinearGradient(0, -w, 1, w);
      g.addColorStop(0, `hsl(121,15%,${light + 7}%)`);
      g.addColorStop(0.55, `hsl(127,18%,${light}%)`);
      g.addColorStop(1, '#203124');
      p.fillStyle = g;
      p.fill();
      p.restore();
    }
  }

  p.restore();
}

interface Floret {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  light: number;
  t: number;
  side: number;
}

/** 沿花枝排布的小花：上密下疏，越靠梢越亮，形成串状花序 */
function flowers(id: number) {
  const [x, y, ex, ey, w, n, light] = shape(id);
  const r = random((id + 1) * 909173);
  const list: Floret[] = [];
  const rows = Math.round(n * 1.48);

  for (let i = rows - 1; i >= 0; i--) {
    const t = i / (rows - 1);
    const q = t ** 1.22;
    const wide = (1 - t) ** 0.52;
    const cx = x + (ex - x) * t + Math.sin(Math.PI * t) * (id % 2 === 0 ? 5 : -4);
    const cy = y + (ey - y) * q;
    const count = t > 0.84 ? 1 : t > 0.67 ? 2 : t > 0.39 ? 3 : 4;

    for (let j = 0; j < count; j++) {
      const side = j + 0.5 - count * 0.5;
      const phase = Math.sin(i * 2.76 + id);
      const offset = side * (w / count) * wide * 1.22;
      const sz = (16.8 + 2.2 * r()) * (1 - 0.34 * t) * (1 - (t > 0.73 ? (t - 0.73) * 2.2 : 0));
      list.push({
        x: cx + offset + (r() - 0.5) * 6.7 + phase * (count === 1 ? 3.6 : 1.9),
        y: cy + Math.abs(side) * 2.1 + (r() - 0.5) * 6.8,
        width: sz * (count === 1 ? 0.72 : 1.01),
        height: sz * (count === 1 ? 1.13 : 0.89 + r() * 0.22),
        angle: side * 0.31 + phase * 0.24 + (r() - 0.5) * 0.68,
        light:
          light -
          (id >= 10 ? 6 + t * 2 : 0) +
          5 * (r() - 0.5) -
          t * 21 -
          t ** 2 * 22 +
          (id < 5 ? 8 * (1 - t) : 0) +
          6 * (1 - t) -
          Math.abs(side) * 2 +
          (side > 0 ? -2 : 1),
        t,
        side
      });
    }
  }

  return list;
}

/** 单片花瓣：径向渐变给出发光的瓣心，外圈再压一道暗边，右翼向内收出折痕 */
function petal(p: Pen, b: Floret) {
  p.save();
  p.translate(b.x, b.y);
  p.rotate(b.angle);
  p.scale(b.width, b.height);
  p.beginPath();
  p.moveTo(-0.035, -0.38);
  p.bezierCurveTo(-0.29, -0.52, -0.56, -0.385, -0.5, -0.075);
  p.bezierCurveTo(-0.45, 0.254, -0.17, 0.362, 0.022, 0.444);
  p.bezierCurveTo(0.244, 0.375, 0.532, 0.079, 0.492, -0.146);
  p.bezierCurveTo(0.45, -0.451, 0.154, -0.482, -0.035, -0.38);
  p.closePath();

  const v = b.light;
  const g = p.createRadialGradient(-0.21, -0.23, 0.004, 0.025, -0.074, 0.71);
  g.addColorStop(0, `hsl(45,43%,${88 + v}%)`);
  g.addColorStop(0.135, `hsl(263,29%,${82 + v}%)`);
  g.addColorStop(0.48, `hsl(258,31%,${76 + v}%)`);
  g.addColorStop(0.78, `hsl(253,29%,${66 + v}%)`);
  g.addColorStop(1, `hsl(251,26%,${50 + v}%)`);
  p.fillStyle = g;
  p.fill();

  const rim = p.createLinearGradient(-0.33, -0.39, 0.24, 0.44);
  rim.addColorStop(0, 'rgba(76,61,102,.18)');
  rim.addColorStop(0.51, 'rgba(66,51,91,.28)');
  rim.addColorStop(1, 'rgba(43,40,75,.70)');
  p.strokeStyle = rim;
  p.lineWidth = 0.028;
  p.stroke();

  // 克制的折痕，而不是平整的心形：右翼向内扣。
  p.beginPath();
  p.moveTo(0.18, -0.261);
  p.bezierCurveTo(0.09, -0.1, 0.087, 0.208, 0.015, 0.402);
  p.bezierCurveTo(0.155, 0.19, 0.263, -0.089, 0.18, -0.261);
  p.fillStyle = 'rgba(64,54,106,.15)';
  p.fill();
  p.restore();
}

/** 主枝与四条带叶的侧枝，画一次即缓存成底图 */
function branches(p: Pen) {
  cubic(p, 341, 291, 400, 187, 561, 99, 707, 224, '#514354', 3.3);
  cubic(p, 707, 224, 749, 237, 770, 290, 777, 319, '#534959', 2.1);
  frond(p, 331, 270, -51, -28, 6, 18);
  frond(p, 501, 170, -58, -44, 6, 20);
  frond(p, 666, 211, 52, -70, 7, 19);
  frond(p, 765, 292, 77, 30, 7, 22);
}

/** 单枝花梗，从根点连到末梢 */
function twig(p: Pen, id: number) {
  const [x, y, ex, ey] = shape(id);
  cubic(
    p,
    x,
    y,
    x + (ex - x) * 0.24 + 5,
    y + (ey - y) * 0.32,
    ex - 3,
    y + (ey - y) * 0.76,
    ex,
    ey,
    '#4c4158',
    1.05
  );
}

function leafCanvas(w: number, h: number, r: number) {
  const el = document.createElement('canvas');
  el.width = Math.ceil(w * r);
  el.height = Math.ceil(h * r);
  const c = el.getContext('2d')!;
  c.scale(r, r);
  return { el, c };
}

// 把相邻的几朵花缓存进一张小图（不落盘）：组内保持绘制顺序，
// 每组各自持有位移/弹簧状态，删除文件时只作废一小块。
function cacheGroup(items: Floret[], r: number) {
  const x = Math.floor(Math.min(...items.map(b => b.x - b.width)));
  const y = Math.floor(Math.min(...items.map(b => b.y - b.height)));
  const w = Math.ceil(Math.max(...items.map(b => b.x + b.width)) - x);
  const h = Math.ceil(Math.max(...items.map(b => b.y + b.height)) - y);
  const { el, c } = leafCanvas(w, h, r);
  c.translate(-x, -y);
  const rebuild = () => {
    c.clearRect(x, y, w, h);
    for (const b of items) petal(c, b);
  };
  rebuild();
  return {
    el,
    x,
    y,
    w,
    h,
    cx: x + w / 2,
    cy: y + h / 2,
    t: items.reduce((a, b) => a + b.t, 0) / items.length,
    items,
    rebuild,
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0
  };
}

function cluster(id: number, r: number, birth: number) {
  const petals = flowers(id);
  const groups: ReturnType<typeof cacheGroup>[] = [];
  for (let j = 0; j < petals.length; j += 9) groups.push(cacheGroup(petals.slice(j, j + 9), r));
  return { id, groups, birth, remove: 0, next: 0 };
}

interface Pollen {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  a: number;
  spin: number;
  k: number;
  mode: number;
  phase: number;
}

/**
 * 花序层：Canvas 逐帧绘制花枝、花簇与飘落/爆开的花粉。
 *
 * - 底图（主枝 + 叶）只画一次；每 9 朵花一张离屏小图，指针靠近时按组做弹簧位移；
 * - 文件变化时新花枝从根点长出，被删除的花枝逐朵散成花瓣飘走；
 * - 长按起风会同时降低时间流速（hold → 0.35×）并加大摆动幅度。
 */
export default function Flowers(props: FlowersProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef(props);
  state.current = props;

  useLayoutEffect(() => {
    const el = ref.current!;
    const stage = el.parentElement!;
    const host = stage.parentElement!;
    const r = Math.min(window.devicePixelRatio || 1, 2);
    const ctx = el.getContext('2d')!;

    // 画布只覆盖花丛区域，其余留白交给舞台渐变
    const X = 245;
    const Y = 84;
    const W = 646;
    const H = 572;
    el.width = Math.ceil(W * r);
    el.height = Math.ceil(H * r);
    ctx.setTransform(r, 0, 0, r, -X * r, -Y * r);

    if (props.staticMode) {
      if (state.current.ids.length) branches(ctx);
      for (const id of state.current.ids) {
        twig(ctx, id);
        for (const b of flowers(id)) petal(ctx, b);
      }
      return;
    }

    // 花粉画在独立画布上：每帧只清这一层，花丛底图不重绘
    const fx = document.createElement('canvas');
    fx.setAttribute('aria-hidden', 'true');
    fx.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:9;pointer-events:none';
    host.append(fx);
    const ink = fx.getContext('2d')!;
    const back = leafCanvas(W, H, r);
    back.c.translate(-X, -Y);
    branches(back.c);

    let scale = 1;
    let left = 0;
    let top = 0;
    let fw = 1;
    let fh = 1;
    const measure = () => {
      const a = stage.getBoundingClientRect();
      const b = host.getBoundingClientRect();
      scale = a.width / 1000 || 1;
      left = a.left - b.left;
      top = a.top - b.top;
      fw = b.width;
      fh = b.height;
      fx.width = Math.ceil(fw * r);
      fx.height = Math.ceil(fh * r);
      ink.setTransform(r, 0, 0, r, 0, 0);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(host);

    const getBounds = () => stage.getBoundingClientRect();
    let mx = Infinity;
    let my = Infinity;
    const move = (event: PointerEvent) => {
      const box = getBounds();
      mx = (event.clientX - box.left) / scale;
      my = (event.clientY - box.top) / scale;
    };
    const leave = () => {
      mx = my = Infinity;
    };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);

    const cache = new Map<number, ReturnType<typeof cluster>>();
    const particles: Pollen[] = [];
    let prevIds = state.current.ids;
    let prevBurst = state.current.burst;
    let restore = -Infinity;
    let last = performance.now();
    let frame = 0;
    let nextFall = last + 500;
    let nextSpin = 0;
    let windMix = 0;
    let hadFx = false;
    let sim = 1;
    let vt = 0;

    for (const id of prevIds.slice(0, 64)) cache.set(id, cluster(id, r, -Infinity));

    const rand = random(8930);
    // 8 张花瓣精灵图循环使用，避免每颗花粉都重画渐变
    const sprites = Array.from({ length: 8 }, (_, i) => {
      const s = leafCanvas(24, 26, r);
      petal(s.c, { x: 12, y: 13, width: 19, height: 20, light: -5 - i * 3, t: 0, angle: 0.1, side: 0 });
      return s.el;
    });

    /** mode 0 = 自然飘落；1 = 顺风环绕；2 = 长按释放的爆开；3 = 新文件抽枝时的迸发 */
    function emit(x: number, y: number, mode: number) {
      if (particles.length >= 430) particles.shift();
      const a = rand() * Math.PI * 2;
      const v = mode === 2 ? (3 + rand() * 14) * BURST_SPEED : mode === 3 ? 2 + rand() * 3 : 1;
      const max = mode === 2 ? 1000 + rand() * 1000 : mode === 1 ? 2100 : 2400 + rand() * 1500;
      particles.push({
        x: left + x * scale,
        y: top + y * scale,
        vx: Math.cos(a) * v * (mode === 2 ? 1 : scale),
        vy:
          (mode === 2 || mode === 3 ? Math.sin(a) * v - 3 : 0.4 + rand() * 0.7) *
          (mode === 2 ? 1 : scale),
        mode,
        life: max,
        max,
        size: (mode === 2 ? 6 + rand() * 11 : 4 + rand() * 6) * scale,
        a,
        spin: (rand() - 0.5) * 0.14,
        k: Math.floor(rand() * 8),
        phase: rand() * 9
      });
    }

    function run(now: number) {
      const dt = Math.max(0.01, Math.min(2, (now - last) / 16.667));
      last = now;
      const s = state.current;

      // 时间流速平滑逼近目标值，松手后不会瞬间跳帧
      const goal = s.hold ? HOLD_SCALE : 1;
      sim += (goal - sim) * (1 - Math.exp((-dt * 16.667) / (goal < sim ? EASE_DOWN_MS : EASE_UP_MS)));
      if (Math.abs(goal - sim) < 0.0005) sim = goal;
      const sdt = dt * sim;
      vt += sdt * 16.667;

      windMix += (Number(s.wind) - windMix) * (1 - Math.exp(-0.09 * dt));

      if (s.ids !== prevIds) {
        const visible = s.ids.slice(0, 64);
        for (const id of visible) {
          if (cache.has(id)) continue;
          cache.set(id, cluster(id, r, vt));
          const [x, y] = shape(id);
          for (let j = 0; j < 16; j++) emit(x, y, 3);
        }
        for (const c of cache.values()) {
          if (visible.includes(c.id) || c.remove) continue;
          c.remove = vt;
          c.next = vt;
        }
        for (const [id, c] of cache) {
          if (cache.size <= 64) break;
          if (c.remove) cache.delete(id);
        }
        prevIds = s.ids;
      }

      if (prevBurst !== s.burst) {
        prevBurst = s.burst;
        restore = vt + 1500;
        for (let j = 0; j < 238; j++) {
          const a = rand() * Math.PI * 2;
          const rr = rand() * 170;
          emit(507 + Math.cos(a) * rr, 397 + Math.sin(a) * rr * 0.7, 2);
        }
      }

      const alive = vt >= restore;
      if (s.wind && now >= nextSpin) {
        nextSpin = now + 32;
        for (let j = 0; j < 2; j++) emit(352 + rand() * 425, 153 + rand() * 282, 1);
      }

      if (now >= nextFall && alive && cache.size) {
        nextFall = now + 300 + rand() * 300;
        const c = [...cache.values()][Math.floor(rand() * cache.size)];
        const g = c.groups[Math.floor(rand() * c.groups.length)];
        if (g) emit(g.cx, g.cy, 0);
      }

      ctx.clearRect(X, Y, W, H);
      if (cache.size) ctx.drawImage(back.el, X, Y, W, H);
      const opening = Math.max(0, Math.min(1, (vt - restore) / 300));

      for (const [id, c] of cache) {
        const [x, y] = shape(id);

        // 删除中的花枝：每 65ms 掉一朵花，落完才从缓存里移除
        if (c.remove && vt >= c.next) {
          c.next = vt + 65;
          const g = c.groups[0];
          if (g) {
            const b = g.items.shift();
            if (b) emit(b.x + g.dx, b.y + g.dy, 0);
            if (!g.items.length) c.groups.shift();
            else g.rebuild();
          }
          if (!c.groups.length) {
            cache.delete(id);
            continue;
          }
        }

        if (!alive) continue;
        const grow = Math.min(1, (vt - c.birth) / 260, opening);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(grow, grow);
        ctx.translate(-x, -y);
        ctx.globalAlpha = grow;
        twig(ctx, id);

        // 越靠上的花摆幅越大（t²），起风时整体摆幅放大到 27 倍左右
        const wave = Math.sin((vt * 2 * Math.PI) / (6020 + ((id * 349) % 1970)) + id * 1.37) * (1.75 + windMix * 26);

        for (const g of c.groups) {
          const dx = g.cx - mx;
          const dy = g.cy - my;
          const len = Math.hypot(dx, dy);
          const power = (30 / scale) * Math.max(0, 1 - (len * scale) / 110);
          const px = power ? (dx / (len || 1)) * power : 0;
          const py = power ? (dy / (len || 1)) * power : 0;

          g.vx = (g.vx + (px - g.dx) * 0.102 * sdt) * Math.exp(-0.258 * sdt);
          g.vy = (g.vy + (py - g.dy) * 0.102 * sdt) * Math.exp(-0.258 * sdt);
          g.dx += g.vx * sdt;
          g.dy += g.vy * sdt;
          ctx.drawImage(g.el, g.x + g.dx + wave * g.t * g.t, g.y + g.dy, g.w, g.h);
        }

        ctx.restore();
      }

      if (hadFx || particles.length) ink.clearRect(0, 0, fw, fh);
      hadFx = particles.length > 0;

      for (let j = particles.length - 1; j >= 0; j--) {
        const b = particles[j];
        b.life -= sdt * 16.667;
        if (b.life <= 0) {
          particles.splice(j, 1);
          continue;
        }

        const age = 1 - b.life / b.max;
        if (b.mode === 1 && s.wind) {
          // 顺风的花粉沿固定椭圆轨道盘旋，不参与重力
          const ang = b.phase + age * 10;
          const rad = (1 - age) * (180 + 54 * Math.sin(b.phase)) * scale;
          b.x = left + 507 * scale + Math.cos(ang) * rad;
          b.y = top + 397 * scale + Math.sin(ang) * rad * 0.79;
        } else {
          const resistance = b.mode === 2 ? BURST_DRAG : 0.987;
          b.vx *= resistance ** sdt;
          b.vy = b.vy * resistance ** sdt + (b.mode === 2 ? BURST_GRAVITY : 0.018) * sdt;
          b.x += (b.vx + Math.sin(age * 10 + b.phase) * (b.mode === 2 ? BURST_SWIRL : 0.64)) * sdt;
          b.y += b.vy * sdt;
        }

        b.a += b.spin * sdt;
        // 伪 3D：横向缩放模拟花瓣翻面
        const flip = 0.37 + 0.63 * Math.abs(Math.cos(b.phase + age * 6));
        ink.save();
        ink.translate(b.x, b.y);
        ink.rotate(b.a);
        ink.globalAlpha = Math.min(1, b.life / 550) * (b.mode === 0 ? 0.78 : 1);
        ink.drawImage(sprites[b.k], -b.size * 0.5, -b.size * 0.5, b.size * flip, b.size);
        ink.restore();
      }

      frame = requestAnimationFrame(run);
    }

    run(last);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      fx.remove();
    };
    // 只在静态模式或文件集合变化时重建；其余参数走 state.current
  }, [props.staticMode, props.staticMode ? props.ids : null]);

  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      style={{
        position: 'absolute',
        filter: 'drop-shadow(0 0 6px rgba(187,153,240,.22))',
        zIndex: 2,
        left: '24.5%',
        top: `${(84 / 760) * 100}%`,
        width: '64.6%',
        height: `${(572 / 760) * 100}%`,
        pointerEvents: 'none'
      }}
    />
  );
}
