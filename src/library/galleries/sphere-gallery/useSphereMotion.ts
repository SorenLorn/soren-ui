import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import {
  buildSpherePoints,
  clamp,
  createProjectorTo,
  resolveDepthStyleTo
} from './sphereLayout';
import type { DepthVisual, ProjectionSink } from './sphereLayout';
import type { LoopRhythm, SphereGalleryRuntimeConfig } from './types';

const DEG = Math.PI / 180;
const DRAG_CLICK_THRESHOLD = 6;
/** 滚轮（鼠标）与双指捏合（ctrl+wheel）的归一化灵敏度基数 */
const WHEEL_SENSITIVITY = 0.0016;
const PINCH_SENSITIVITY = 0.012;

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * 循环节奏：把“当前循环相位”换算成速度倍率。
 * - steady  ：恒为 1，匀速
 * - breath  ：1 + depth * sin(2π·phase)，速度正弦起伏（呼吸感）
 * - pingpong：cos(2π·phase)，从正向平滑减到反向，再平滑回到正向（往返扫视，净位移为 0）
 */
export const resolveLoopFactor = (
  rhythm: LoopRhythm,
  phase: number,
  depth: number
): number => {
  switch (rhythm) {
    case 'breath':
      return 1 + depth * Math.sin(phase * Math.PI * 2);
    case 'pingpong':
      return Math.cos(phase * Math.PI * 2);
    default:
      return 1;
  }
};

export interface SphereMotionHandlers {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerEnter: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerLeave: (event: ReactPointerEvent<HTMLDivElement>) => void;
}

export interface SphereZoomApi {
  /** 平滑回到 1×，并让缩放位移归零 */
  resetZoom: () => void;
  /** 以当前缩放中心为基准乘以 factor */
  zoomBy: (factor: number) => void;
  /** 读取当前平滑缩放值 */
  getZoom: () => number;
}

interface StyleCache {
  transform: string;
  opacity: string;
  z: string;
  filter: string;
}

/**
 * 运动引擎：唯一的一个 requestAnimationFrame 循环。
 *
 * 性能约定：
 * - 每帧只做数学运算 + 直写 style，不触发 React 渲染；
 * - 指针事件里**不做任何布局读取**（getBoundingClientRect 只在 enter/resize/down 时测一次）；
 * - 投影与景深换算复用同一批输出对象，避免逐帧产生垃圾对象；
 * - 写入前与缓存比较，值没变就跳过；元素被替换时自动失效缓存（避免新节点不更新）；
 * - 缩放只做 transform，不重排、不抖动。
 */
export const useSphereMotion = (
  containerRef: RefObject<HTMLDivElement | null>,
  itemRefs: RefObject<(HTMLDivElement | null)[]>,
  config: SphereGalleryRuntimeConfig,
  count: number
) => {
  const points = useMemo(
    () => buildSpherePoints(count, config.distribution),
    [count, config.distribution]
  );

  const configRef = useRef(config);
  useLayoutEffect(() => {
    configRef.current = config;
  }, [config]);

  /** 自转角（度）与俯仰角（度）：都可无限累加，拖拽 360° 无死角 */
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  /** 松手后的惯性角速度（度/秒） */
  const spinRef = useRef(0);
  const pitchSpinRef = useRef(0);

  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const dragLastRef = useRef({ x: 0, y: 0, time: 0 });
  const dragMovedRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const reducedRef = useRef(false);
  const styleCacheRef = useRef<StyleCache[]>([]);
  const cachedElsRef = useRef<(HTMLDivElement | null)[]>([]);
  /** 当前光栅倍率：放大时提高卡片真实像素密度 */
  const rasterRef = useRef(1);

  /** 容器尺寸缓存：指针事件与滚轮事件都不再读布局 */
  const rectRef = useRef<Rect | null>(null);

  /** 当前平滑缩放值 */
  const zoomRef = useRef(clamp(config.zoom, config.minZoom, config.maxZoom));
  const zoomTargetRef = useRef(zoomRef.current);
  const zoomAnchorRef = useRef({ x: 0, y: 0 });
  const panRef = useRef({ x: 0, y: 0 });
  const zoomPropRef = useRef(config.zoom);

  const measure = useCallback(() => {
    const element = containerRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    rectRef.current = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height
    };
  }, [containerRef]);

  useLayoutEffect(() => {
    if (config.zoom !== zoomPropRef.current) {
      zoomPropRef.current = config.zoom;
      zoomTargetRef.current = clamp(config.zoom, config.minZoom, config.maxZoom);
    }
  }, [config.zoom, config.minZoom, config.maxZoom]);

  // 容器尺寸 / 位置变化时刷新缓存，pointermove 中即可零布局读取
  useEffect(() => {
    measure();
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef, measure]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = query.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // —— 滚轮 / 触控板双指缩放 ——
  // 原生非被动监听器，才能可靠 preventDefault（阻止页面滚动与浏览器整页缩放）
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const handleWheel = (event: WheelEvent) => {
      const cfg = configRef.current;
      if (!cfg.wheelZoom) return;

      const raw = event.deltaY;
      if (!raw) return;

      if (!rectRef.current) measure();
      const rect = rectRef.current;
      if (!rect) return;

      let delta = raw;
      if (event.deltaMode === 1) delta *= 16; // 行
      else if (event.deltaMode === 2) delta *= rect.height; // 页

      event.preventDefault();

      zoomAnchorRef.current = cfg.zoomToCursor
        ? {
            x: event.clientX - (rect.left + rect.width / 2),
            y: event.clientY - (rect.top + rect.height / 2)
          }
        : { x: 0, y: 0 };

      const sensitivity = event.ctrlKey ? PINCH_SENSITIVITY : WHEEL_SENSITIVITY;
      const factor = Math.exp(-delta * sensitivity * cfg.zoomSpeed);
      zoomTargetRef.current = clamp(
        zoomTargetRef.current * factor,
        cfg.minZoom,
        cfg.maxZoom
      );
    };

    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, [containerRef, measure]);

  useEffect(() => {
    let rafId = 0;
    let fpsFrames = 0;
    let fpsTime = performance.now();
    let zoomReportTime = 0;
    let reportedZoom = zoomRef.current;
    const startedAt = performance.now();
    let lastTime = startedAt;

    // 图片数量或分布变化时点位会重建，缓存的样式字符串必须失效
    styleCacheRef.current = [];
    cachedElsRef.current = [];

    // 复用对象，避免逐帧分配
    const projected: ProjectionSink = { x: 0, y: 0, scale: 1, depth: 0 };
    const depthVisual: DepthVisual = { focus: 0, opacity: 1 };

    const applyFrame = (now: number) => {
      const cfg = configRef.current;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const still = cfg.respectReducedMotion && reducedRef.current;

      // —— 1. 循环节奏 → 速度倍率 ——
      const period = Math.max(0.5, cfg.loopPeriod);
      const phase = (((now - startedAt) / 1000) % period) / period;
      let factor = still ? 0 : resolveLoopFactor(cfg.loopRhythm, phase, cfg.loopDepth);
      if (cfg.pauseOnHover && hoveredRef.current) factor = 0;
      if (!cfg.autoRotate) factor = 0;

      const direction = cfg.rotationDirection === 'ccw' ? -1 : 1;
      yawRef.current += cfg.rotationSpeed * factor * direction * dt;

      // —— 2. 双轴拖拽惯性衰减（松手继续滑，方向不限） ——
      if (!draggingRef.current) {
        const tau = 0.28 + cfg.inertia * 0.9;
        const decay = Math.exp(-dt / tau);
        if (spinRef.current !== 0) {
          yawRef.current += spinRef.current * dt;
          spinRef.current *= decay;
          if (Math.abs(spinRef.current) < 0.5) spinRef.current = 0;
        }
        if (pitchSpinRef.current !== 0) {
          pitchRef.current += pitchSpinRef.current * dt;
          pitchSpinRef.current *= decay;
          if (Math.abs(pitchSpinRef.current) < 0.5) pitchSpinRef.current = 0;
        }
      }

      // —— 3. 鼠标视差（阻尼跟随，仅影响观感，不影响用户旋转量） ——
      const parallax = still ? 0 : cfg.parallax;
      const damp = 1 - Math.exp(-dt / 0.14);
      pointerDampedRef.current.x += (pointerRef.current.x - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (pointerRef.current.y - pointerDampedRef.current.y) * damp;

      const yaw = (yawRef.current + pointerDampedRef.current.x * parallax * 14) * DEG;
      const pitch = (pitchRef.current + cfg.axisTilt + pointerDampedRef.current.y * parallax * 10) * DEG;

      // —— 4. 视图缩放：范围限幅 + 阻尼平滑 + 锚点位移补偿 ——
      const targetZoom = clamp(zoomTargetRef.current, cfg.minZoom, cfg.maxZoom);
      zoomTargetRef.current = targetZoom;

      const previousZoom = zoomRef.current;
      if (Math.abs(targetZoom - previousZoom) < 0.0004) {
        zoomRef.current = targetZoom;
      } else {
        const zoomDamp = 1 - Math.exp(-dt / Math.max(0.02, cfg.zoomSmooth));
        zoomRef.current += (targetZoom - zoomRef.current) * zoomDamp;
      }

      const zoom = zoomRef.current;
      if (zoom !== previousZoom && previousZoom > 0) {
        const anchor = zoomAnchorRef.current;
        const ratio = zoom / previousZoom;
        panRef.current = {
          x: anchor.x - (anchor.x - panRef.current.x) * ratio,
          y: anchor.y - (anchor.y - panRef.current.y) * ratio
        };
      }

      const pan = panRef.current;

      // —— 4.5 光栅倍率：方块被放大时同步提高真实渲染分辨率 ——
      // 前排卡片本身还会被透视放大 frontScale 倍，所以倍率以 zoom × frontScale 计算。
      // 改变倍率时元素真实宽高变大、transform 反向缩小，显示尺寸完全不变，但采样像素增多。
      const frontScale = Math.max(1, cfg.perspective / Math.max(1, cfg.perspective - cfg.radius));
      // 上限同时受像素预算约束：单卡真实宽度不超过 640px，避免极端倍率下显存暴涨
      const maxRaster = Math.min(3, Math.max(1, Math.floor(640 / Math.max(1, cfg.imageWidth))));
      const wanted = Math.min(maxRaster, Math.max(1, Math.ceil(zoom * frontScale)));
      const root = containerRef.current;
      // 只在缩放停下来后调整光栅倍率：切换倍率会触发整墙重排 + 重采样，
      // 放在运动过程中会造成掉帧，放到静止帧则完全看不出来。
      const zoomSettled = Math.abs(targetZoom - zoom) < 0.002;
      if (root && zoomSettled && wanted !== rasterRef.current) {
        rasterRef.current = wanted;
        root.style.setProperty('--sg-raster', String(wanted));
      }
      const raster = rasterRef.current;

      // —— 5. 逐张投影并写入样式 ——
      const project = createProjectorTo(yaw, pitch, cfg.radius, cfg.perspective);
      const cache = styleCacheRef.current;
      const cachedEls = cachedElsRef.current;
      const elements = itemRefs.current ?? [];
      const blur = cfg.depthBlur;

      for (let i = 0; i < points.length; i++) {
        const el = elements[i];
        if (!el) continue;

        project(points[i], projected);
        resolveDepthStyleTo(projected.depth, cfg.depthRange, cfg.depthFade, depthVisual);

        const x = projected.x * zoom + pan.x;
        const y = projected.y * zoom + pan.y;
        // 元素真实尺寸已乘 raster，这里要除掉，保证显示尺寸与之前完全一致
        const scale = (projected.scale * zoom) / raster;

        const transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        const opacity = depthVisual.opacity.toFixed(3);
        const z = String(200 + Math.round((projected.depth + 1) * 400));
        const filter = blur > 0 ? `blur(${(blur * (1 - depthVisual.focus)).toFixed(2)}px)` : '';

        let entry = cache[i];
        // 元素被替换（换图、列表变化）时缓存必须失效，否则新节点会一直用旧值
        if (!entry || cachedEls[i] !== el) {
          entry = cache[i] = { transform: '', opacity: '', z: '', filter: '' };
          cachedEls[i] = el;
        }

        if (entry.transform !== transform) {
          el.style.transform = transform;
          entry.transform = transform;
        }
        if (entry.opacity !== opacity) {
          el.style.opacity = opacity;
          entry.opacity = opacity;
        }
        if (entry.z !== z) {
          el.style.zIndex = z;
          entry.z = z;
        }
        if (entry.filter !== filter) {
          el.style.filter = filter;
          entry.filter = filter;
        }
      }

      // —— 6. 帧率 / 缩放值回报（节流，避免高频 setState） ——
      fpsFrames += 1;
      if (now - fpsTime >= 500) {
        cfg.onFps?.(Math.round((fpsFrames * 1000) / (now - fpsTime)));
        fpsFrames = 0;
        fpsTime = now;
      }

      if (now - zoomReportTime >= 120 && Math.abs(zoom - reportedZoom) > 0.002) {
        zoomReportTime = now;
        reportedZoom = zoom;
        cfg.onZoomChange?.(Number(zoom.toFixed(2)));
      }

      rafId = requestAnimationFrame(applyFrame);
    };

    rafId = requestAnimationFrame(applyFrame);
    return () => cancelAnimationFrame(rafId);
  }, [points, containerRef, itemRefs]);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const cfg = configRef.current;
      measure();
      if (!cfg.drag) return;
      draggingRef.current = true;
      dragMovedRef.current = 0;
      spinRef.current = 0;
      pitchSpinRef.current = 0;
      dragLastRef.current = { x: event.clientX, y: event.clientY, time: performance.now() };
      const container = containerRef.current;
      if (container) {
        container.classList.add('is-dragging');
        try {
          container.setPointerCapture(event.pointerId);
        } catch {
          /* 部分环境不支持指针捕获，忽略即可 */
        }
      }
    },
    [containerRef, measure]
  );

  const onPointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      hoveredRef.current = true;
      // 只在进入时测一次布局，后续 move 用缓存
      if (!rectRef.current) measure();
      const rect = rectRef.current;
      if (rect) {
        pointerRef.current = {
          x: (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5,
          y: (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5
        };
      }
    },
    [measure]
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const cfg = configRef.current;
      const rect = rectRef.current;

      if (rect) {
        pointerRef.current = {
          x: (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5,
          y: (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5
        };
        hoveredRef.current = true;
      }

      if (!draggingRef.current) return;

      const now = performance.now();
      const dx = event.clientX - dragLastRef.current.x;
      const dy = event.clientY - dragLastRef.current.y;
      const dt = Math.max(0.008, (now - dragLastRef.current.time) / 1000);
      dragLastRef.current = { x: event.clientX, y: event.clientY, time: now };
      dragMovedRef.current += Math.abs(dx) + Math.abs(dy);

      // 水平 → 绕 Y 轴；垂直 → 绕 X 轴；都不做角度限位，可无限旋转
      yawRef.current += dx * cfg.dragSensitivity;
      pitchRef.current -= dy * cfg.dragSensitivity * 0.6;
      spinRef.current = clamp((dx * cfg.dragSensitivity) / dt, -900, 900);
      pitchSpinRef.current = clamp((-dy * cfg.dragSensitivity * 0.6) / dt, -720, 720);

      const container = containerRef.current;
      if (container && dragMovedRef.current > DRAG_CLICK_THRESHOLD) {
        container.dataset.dragging = '1';
      }
    },
    [containerRef]
  );

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;

      const cfg = configRef.current;
      const inertia = 0.2 + cfg.inertia * 0.8;
      spinRef.current *= inertia;
      pitchSpinRef.current *= inertia;

      const container = containerRef.current;
      if (container) {
        container.classList.remove('is-dragging');
        if (container.hasPointerCapture?.(event.pointerId)) {
          container.releasePointerCapture(event.pointerId);
        }
        if (dragMovedRef.current > DRAG_CLICK_THRESHOLD) {
          container.dataset.dragging = '1';
          window.setTimeout(() => {
            if (container) delete container.dataset.dragging;
          }, 90);
        }
      }
    },
    [containerRef]
  );

  const onPointerLeave = useCallback(() => {
    hoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
  }, []);

  const resetZoom = useCallback(() => {
    const cfg = configRef.current;
    const current = zoomRef.current;
    const target = clamp(1, cfg.minZoom, cfg.maxZoom);

    if (Math.abs(current - 1) > 1e-4) {
      const denominator = 1 - current;
      zoomAnchorRef.current = {
        x: panRef.current.x / denominator,
        y: panRef.current.y / denominator
      };
    } else {
      panRef.current = { x: 0, y: 0 };
      zoomAnchorRef.current = { x: 0, y: 0 };
    }

    zoomTargetRef.current = target;
  }, []);

  const zoomBy = useCallback((factor: number) => {
    const cfg = configRef.current;
    zoomTargetRef.current = clamp(
      zoomTargetRef.current * factor,
      cfg.minZoom,
      cfg.maxZoom
    );
  }, []);

  const getZoom = useCallback(() => zoomRef.current, []);

  /** 归位：把旋转、惯性、缩放一起复位（供二次开发调用） */
  const resetView = useCallback(() => {
    yawRef.current = 0;
    pitchRef.current = 0;
    spinRef.current = 0;
    pitchSpinRef.current = 0;
    panRef.current = { x: 0, y: 0 };
    zoomAnchorRef.current = { x: 0, y: 0 };
    zoomRef.current = 1;
    zoomTargetRef.current = clamp(1, configRef.current.minZoom, configRef.current.maxZoom);
  }, []);

  return {
    handlers: {
      onPointerDown,
      onPointerEnter,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onPointerLeave
    } satisfies SphereMotionHandlers,
    resetZoom,
    zoomBy,
    getZoom,
    resetView
  };
};
