import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent
} from 'react';
import './DriftWall.css';
import { DEFAULT_TEXTURE, getTexturePreset } from '../../_shared/texture';
import type { TextureId } from '../../_shared/texture';

export interface DriftWallItem {
  image: string;
  title?: string;
  href?: string;
}

export interface DriftWallProps {
  items?: DriftWallItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  radius?: number;
  tilt?: number;
  turn?: number;
  roll?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: 'up' | 'down';
  variance?: number;
  parallax?: number;
  pauseOnHover?: boolean;
  /** 是否支持纵向拖拽（鼠标 / 触摸均可） */
  drag?: boolean;
  /** 拖拽灵敏度：1 = 与指针 1:1 跟手 */
  dragSensitivity?: number;
  /** 松手后的惯性强度（0 = 立刻停住，1 = 长惯性） */
  dragInertia?: number;
  /** 惯性速度上限（像素/秒），避免猛甩产生瞬移 */
  dragMaxVelocity?: number;
  lift?: number;
  fade?: number;
  dim?: number;
  grayscale?: boolean;
  overlayColor?: string;
  /** 图片质感预设 */
  texture?: TextureId;
  className?: string;
  style?: CSSProperties;
}

interface ColumnMeta {
  copyHeight: number;
  copies: number;
}

const DEFAULT_ITEMS: DriftWallItem[] = Array.from({ length: 15 }, (_, i) => {
  const ids = [1015, 1025, 1039, 1043, 1044, 1050, 1062, 1069, 1074, 1080, 1084, 106, 110, 133, 164];
  return {
    image: `https://picsum.photos/id/${ids[i % ids.length]}/600/400`,
    title: `Tile ${i + 1}`,
    href: undefined
  };
});

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const columnFactor = (index: number, variance: number): number => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

/**
 * DriftWall —— 无限透视图片墙
 *
 * 性能要点（相对官方原版）：
 * 1. 命中检测改用 event.target.closest()，去掉每帧调用的 document.elementFromPoint（强制布局的大头）；
 * 2. 悬停高亮直接切 DOM class，不再 setState，避免每次移动都重渲染整面墙；
 * 3. 容器尺寸用缓存 + ResizeObserver，pointermove 里不做布局读取；
 * 4. 轨道位移写入前做字符串比较，静止时零 DOM 写入。
 */
const DriftWall = ({
  items = DEFAULT_ITEMS,
  columns = 5,
  tileWidth = 200,
  tileHeight = 132,
  gap = 18,
  radius = 14,
  tilt = 16,
  turn = -14,
  roll = 0,
  perspective = 1200,
  depth = 120,
  speed = 42,
  direction = 'up',
  variance = 0.45,
  parallax = 0.6,
  pauseOnHover = false,
  drag = true,
  dragSensitivity = 1,
  dragInertia = 0.65,
  dragMaxVelocity = 3200,
  lift = 64,
  fade = 0.6,
  dim = 0.55,
  grayscale = false,
  overlayColor = '#060010',
  texture = DEFAULT_TEXTURE,
  className = '',
  style
}: DriftWallProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  const offsetsRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const hoveredColRef = useRef<number>(-1);
  const wallHoveredRef = useRef<boolean>(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const lastTsRef = useRef<number | null>(null);

  /** 容器尺寸缓存，避免 pointermove 读布局 */
  const rectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  /** 轨道位移写入缓存 */
  const trackStyleRef = useRef<string[]>([]);
  const planeStyleRef = useRef<string>('');

  /** —— 拖拽状态（全部走 ref，拖动过程中不触发 React 渲染） —— */
  const draggingRef = useRef(false);
  /** 上一次指针位置与时间，用于算位移与速度 */
  const dragLastRef = useRef({ y: 0, time: 0 });
  /** 拖拽瞬时速度（像素/秒，已换算到偏移量方向） */
  const dragVelocityRef = useRef(0);
  /** 累计位移，用于区分“点击”与“拖拽” */
  const dragMovedRef = useRef(0);
  /** 松手后所有列共享的惯性速度（像素/秒） */
  const inertiaRef = useRef(0);

  const [containerHeight, setContainerHeight] = useState(600);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const columnItems = useMemo<DriftWallItem[][]>(() => {
    const cols: DriftWallItem[][] = Array.from({ length: columns }, () => []);
    items.forEach((item, i) => cols[i % columns].push(item));
    return cols.map(col => (col.length ? col : items.slice(0, 1)));
  }, [items, columns]);

  const columnMeta = useMemo<ColumnMeta[]>(() => {
    const unit = tileHeight + gap;
    return columnItems.map(col => {
      const copyHeight = Math.max(unit, col.length * unit);
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1);
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, gap, containerHeight]);

  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const measure = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      rectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
    };
    measure();
    const ro = new ResizeObserver(([entry]) => {
      measure();
      setContainerHeight(entry.contentRect.height || 600);
    });
    ro.observe(containerRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const baseVelocities = useMemo<number[]>(() => {
    const dirSign = direction === 'up' ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  useEffect(() => {
    offsetsRef.current = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
    velocitiesRef.current = columnItems.map(() => 0);
    trackStyleRef.current = [];
  }, [columnMeta, columnItems]);

  const applyPlaneTransform = useCallback(
    (px: number, py: number) => {
      const plane = planeRef.current;
      if (!plane) return;
      const value =
        `translate(-50%, -50%) scale(1.18) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
      if (planeStyleRef.current === value) return;
      planeStyleRef.current = value;
      plane.style.transform = value;
    },
    [tilt, turn, roll, depth]
  );

  useEffect(() => {
    const animate = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 8;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      // 拖拽松手后的惯性：所有列共享同一段位移，指数衰减到 0 后停止
      let dragDelta = 0;
      if (!draggingRef.current && inertiaRef.current !== 0) {
        dragDelta = inertiaRef.current * dt;
        const tau = 0.24 + dragInertia * 0.85;
        inertiaRef.current *= Math.exp(-dt / tau);
        if (Math.abs(inertiaRef.current) < 4) inertiaRef.current = 0;
      }

      for (let c = 0; c < trackRefs.current.length; c++) {
        const meta = columnMeta[c];
        if (!meta) continue;

        let next = offsetsRef.current[c] ?? 0;

        if (!reduced) {
          // 拖拽期间自动漂移平滑归零，保证“抓着走”的跟手感
          const paused = draggingRef.current || (wallHoveredRef.current && pauseOnHover);
          const factor = paused || hoveredColRef.current === c ? 0 : 1;
          const target = baseVelocities[c] * factor;

          const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
          velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease;
          next += velocitiesRef.current[c] * dt;
        }

        // 拖拽位移与惯性始终生效（用户主动操作，不因 reduced 而禁用）
        next += dragDelta;
        next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
        offsetsRef.current[c] = next;

        const el = trackRefs.current[c];
        if (!el) continue;
        const value = `translate3d(0, ${-next}px, 0)`;
        if (trackStyleRef.current[c] !== value) {
          trackStyleRef.current[c] = value;
          el.style.transform = value;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [
    baseVelocities,
    columnMeta,
    pauseOnHover,
    parallax,
    reduced,
    dragInertia,
    applyPlaneTransform
  ]);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      draggingRef.current = true;
      inertiaRef.current = 0;
      dragVelocityRef.current = 0;
      dragMovedRef.current = 0;
      dragLastRef.current = { y: event.clientY, time: performance.now() };

      const container = containerRef.current;
      if (container) {
        container.classList.add('is-dragging');
        try {
          container.setPointerCapture(event.pointerId);
        } catch {
          /* 部分环境不支持指针捕获，忽略 */
        }
      }
    },
    [drag, containerRef]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const rect = rectRef.current;
      if (rect && !reduced && parallax > 0) {
        pointerRef.current = {
          x: (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5,
          y: (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5
        };
      }

      // —— 拖拽中：只累加位移，不写 DOM、不读布局、不 setState ——
      if (draggingRef.current) {
        const now = performance.now();
        const dy = event.clientY - dragLastRef.current.y;
        const dt = Math.max(0.008, (now - dragLastRef.current.time) / 1000);
        dragLastRef.current = { y: event.clientY, time: now };
        dragMovedRef.current += Math.abs(dy);

        // 指针向下 → 内容向下：偏移量取反。位移先落到每列偏移，下一帧统一取模 + 写入。
        const step = -dy * dragSensitivity;
        if (step !== 0) {
          const offsets = offsetsRef.current;
          for (let c = 0; c < offsets.length; c++) offsets[c] += step;
        }

        // 平滑估计速度，避免单帧抖动导致松手“弹射”
        const instant = step / dt;
        dragVelocityRef.current = dragVelocityRef.current * 0.7 + instant * 0.3;

        const container = containerRef.current;
        if (container && dragMovedRef.current > 4) container.dataset.dragging = '1';
        return;
      }

      // 直接命中 event.target，省掉 elementFromPoint 的布局开销。
      // 悬停视觉完全交给 CSS :hover，这里只记录所在列用于“该列暂停”。
      const target = event.target as HTMLElement | null;
      const tile = target?.closest?.('[data-tile-id]') as HTMLElement | null;
      hoveredColRef.current = tile ? Number(tile.dataset.col ?? -1) : -1;
    },
    [parallax, reduced, dragSensitivity, containerRef]
  );

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;

      // 惯性初速度 = 实时速度 × 强度系数，并做上下限保护
      const launch = dragVelocityRef.current * (0.25 + dragInertia * 0.85);
      inertiaRef.current = Math.max(-dragMaxVelocity, Math.min(dragMaxVelocity, launch));
      dragVelocityRef.current = 0;

      const container = containerRef.current;
      if (container) {
        container.classList.remove('is-dragging');
        if (container.hasPointerCapture?.(event.pointerId)) {
          container.releasePointerCapture(event.pointerId);
        }
        if (dragMovedRef.current > 4) {
          container.dataset.dragging = '1';
          window.setTimeout(() => {
            if (container) delete container.dataset.dragging;
          }, 80);
        }
      }
    },
    [dragInertia, dragMaxVelocity, containerRef]
  );

  const handlePointerLeaveWall = useCallback((): void => {
    // 拖拽中指针移出由 pointer capture 继续接管，不打断手势
    if (draggingRef.current) return;
    wallHoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
    hoveredColRef.current = -1;
  }, []);

  // 拖拽结束后的 click 需要吞掉，避免误触图块上的链接
  const handleClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (containerRef.current?.dataset.dragging === '1') {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    [containerRef]
  );

  const maskStyle =
    'radial-gradient(ellipse 78% 82% at 50% 46%, #000 var(--dw-edge), transparent 100%), ' +
    'linear-gradient(to top, #000 var(--dw-edge), transparent 100%)';

  const preset = getTexturePreset(texture);

  const cssVars = useMemo<CSSProperties>(
    () =>
      ({
        '--dw-tile-w': `${tileWidth}px`,
        '--dw-tile-h': `${tileHeight}px`,
        '--dw-gap': `${gap}px`,
        '--dw-radius': `${radius}px`,
        '--dw-lift': `${lift}px`,
        '--dw-dim': dim,
        '--dw-gray': grayscale ? 1 : 0,
        '--dw-overlay': overlayColor,
        '--dw-edge': `${Math.max(0, (1 - fade) * 100)}%`,
        '--dw-grade-filter': preset.filter === 'none' ? 'saturate(1)' : preset.filter,
        '--dw-grade-tint': preset.tint,
        '--dw-grade-blend': preset.blend,
        '--dw-grade-opacity': String(preset.opacity),
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        WebkitMaskImage: maskStyle,
        maskImage: maskStyle,
        WebkitMaskComposite: 'source-in',
        maskComposite: 'intersect',
        ...style
      }) as CSSProperties,
    [
      tileWidth,
      tileHeight,
      gap,
      radius,
      lift,
      dim,
      grayscale,
      overlayColor,
      fade,
      perspective,
      maskStyle,
      preset,
      style
    ]
  );

  const renderTile = (item: DriftWallItem, id: string, colIndex: number) => {
    const inner = (
      <span className="drift-wall__inner">
        <img src={item.image} alt={item.title ?? ''} loading="lazy" decoding="async" draggable={false} />
        <span className="drift-wall__overlay" aria-hidden="true" />
      </span>
    );
    const commonProps = {
      className: 'drift-wall__tile',
      'data-tile-id': id,
      'data-col': colIndex
    };
    if (item.href) {
      return (
        <a key={id} href={item.href} target="_blank" rel="noreferrer noopener" {...commonProps}>
          {inner}
        </a>
      );
    }
    return (
      <div key={id} tabIndex={0} role="button" aria-label={item.title ?? 'tile'} {...commonProps}>
        {inner}
      </div>
    );
  };

  const rootClass = ['drift-wall', reduced ? 'drift-wall--reduced' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={containerRef}
      className={rootClass}
      style={cssVars}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        wallHoveredRef.current = true;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={handlePointerLeaveWall}
      onClickCapture={handleClickCapture}
      role="group"
      aria-label="Drifting wall of tiles"
    >
      <div ref={planeRef} className="drift-wall__plane">
        {columnItems.map((col, c) => {
          const meta = columnMeta[c];
          const copies = Array.from({ length: meta.copies });
          return (
            <div className="drift-wall__col" key={`col-${c}`}>
              <div
                className="drift-wall__track"
                ref={el => {
                  trackRefs.current[c] = el;
                }}
              >
                {copies.map((_, copyIndex) =>
                  col.map((item, itemIndex) => renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DriftWall;
