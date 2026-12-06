import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { SOCIAL_ACTIONS } from './socialIcons';
import './RadialButton.css';

export interface RadialAction {
  label: string;
  icon?: ReactNode;
  /** 传了 href 就渲染成链接（新标签页打开） */
  href?: string;
  onClick?: () => void;
  /** 悬停时的品牌色，默认取调色板里的紫色 */
  color?: string;
}

export interface RadialButtonProps {
  /** 花瓣入口，最多 4 个（按左上 / 右上 / 左下 / 右下排布） */
  actions?: RadialAction[];
  /** 花瓣离中心的偏移距离（px） */
  offset?: number;
  defaultOpen?: boolean;
  className?: string;
  style?: CSSProperties;
}

const PULL_RADIUS = 140;
const PULL_MAX = 4;
const PUSH = 3;
const TILT_MAX = 3;
const CORE_RADIUS = 200;
const CORE_PULL = 3;
const EASE = 0.1;
/** 绽放动画时长（与 CSS 的 0.55s + 延迟对齐），这段时间内不施加磁吸 */
const SETTLE_TIME = 760;
/** 未指定品牌色时的环带配色 */
const RING_FALLBACK = ['#cc39a4', '#03a9f4', '#111111', '#8c9eff'];

type Magnet = { mx: number; my: number; rx: number; ry: number };

/**
 * 径向按钮：中心圆钮展开四片花瓣入口。
 *
 * 磁吸用 rAF + 直接写 CSS 变量实现（不 setState），花瓣会朝指针方向轻微偏移并绕两轴倾斜，
 * 悬停某片时其余花瓣被推开；指针离开后回弹归零。展开/收起与键盘焦点都在组件内部处理。
 */
export default function RadialButton({
  actions = SOCIAL_ACTIONS,
  offset = 52,
  defaultOpen = false,
  className = '',
  style
}: RadialButtonProps) {
  const fanId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLButtonElement>(null);
  const petalsRef = useRef<HTMLDivElement>(null);
  const petalEls = useRef<(HTMLElement | null)[]>([]);
  const surfaces = useRef<(HTMLSpanElement | null)[]>([]);
  /** 由引擎 effect 暴露的复位函数，供 open 变化时清理磁吸状态 */
  const engine = useRef<{ reset: () => void } | null>(null);

  const [open, setOpen] = useState(defaultOpen);
  const openRef = useRef(open);
  openRef.current = open;
  const magneticReady = useRef(false);
  const hovered = useRef(-1);
  const settleTimer = useRef(0);

  const items = actions.slice(0, 4);
  const count = items.length;
  const ringColor = (index: number) => items[index]?.color ?? RING_FALLBACK[index];

  useEffect(() => {
    const root = rootRef.current;
    const core = coreRef.current;
    if (!root || !core) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets: Magnet[] = Array.from({ length: count }, () => ({ mx: 0, my: 0, rx: 0, ry: 0 }));
    const current: Magnet[] = Array.from({ length: count }, () => ({ mx: 0, my: 0, rx: 0, ry: 0 }));
    const coreTarget = { x: 0, y: 0 };
    const coreCurrent = { x: 0, y: 0 };
    const pointer = { active: false, x: 0, y: 0 };
    let rafId = 0;
    let running = false;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const near = (a: number, b: number) => Math.abs(a - b) < 0.02;

    const apply = () => {
      current.forEach((value, index) => {
        const surface = surfaces.current[index];
        if (!surface) return;
        surface.style.setProperty('--rbtn-mx', `${value.mx.toFixed(2)}px`);
        surface.style.setProperty('--rbtn-my', `${value.my.toFixed(2)}px`);
        surface.style.setProperty('--rbtn-rx', `${value.rx.toFixed(2)}deg`);
        surface.style.setProperty('--rbtn-ry', `${value.ry.toFixed(2)}deg`);
      });
      core.style.setProperty('--rbtn-cmx', `${coreCurrent.x.toFixed(2)}px`);
      core.style.setProperty('--rbtn-cmy', `${coreCurrent.y.toFixed(2)}px`);
    };

    const clearMagnetic = () => {
      targets.forEach(target => {
        target.mx = 0;
        target.my = 0;
        target.rx = 0;
        target.ry = 0;
      });
      current.forEach(value => {
        value.mx = 0;
        value.my = 0;
        value.rx = 0;
        value.ry = 0;
      });
      coreTarget.x = 0;
      coreTarget.y = 0;
      coreCurrent.x = 0;
      coreCurrent.y = 0;
      apply();
    };

    const tick = () => {
      let moving = false;

      for (let index = 0; index < current.length; index += 1) {
        const value = current[index];
        const target = targets[index];
        value.mx = lerp(value.mx, target.mx, EASE);
        value.my = lerp(value.my, target.my, EASE);
        value.rx = lerp(value.rx, target.rx, EASE);
        value.ry = lerp(value.ry, target.ry, EASE);
        if (
          !near(value.mx, target.mx) ||
          !near(value.my, target.my) ||
          !near(value.rx, target.rx) ||
          !near(value.ry, target.ry)
        ) {
          moving = true;
        }
      }

      coreCurrent.x = lerp(coreCurrent.x, coreTarget.x, 0.12);
      coreCurrent.y = lerp(coreCurrent.y, coreTarget.y, 0.12);
      if (!near(coreCurrent.x, coreTarget.x) || !near(coreCurrent.y, coreTarget.y)) {
        moving = true;
      }

      apply();

      // 指针在容器内时保持循环，否则收敛到静止后自动停帧
      if (moving || pointer.active) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (reduce.matches || running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reduce.matches) return;

      pointer.active = true;
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      // 绽放动画结束前不施加磁吸，避免展开与倾斜叠加产生晃动
      if (openRef.current && !magneticReady.current) return;

      const rect = root.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const coreDx = pointer.x - centerX;
      const coreDy = pointer.y - centerY;
      const coreDist = Math.hypot(coreDx, coreDy);
      const coreFalloff = coreDist > 0.01 ? clamp(1 - coreDist / CORE_RADIUS, 0, 1) : 0;
      coreTarget.x = (coreDx / (coreDist || 1)) * coreFalloff * CORE_PULL;
      coreTarget.y = (coreDy / (coreDist || 1)) * coreFalloff * CORE_PULL;

      if (!openRef.current) {
        startLoop();
        return;
      }

      const centers = [
        [centerX - offset, centerY - offset],
        [centerX + offset, centerY - offset],
        [centerX - offset, centerY + offset],
        [centerX + offset, centerY + offset]
      ];

      centers.forEach(([x, y], index) => {
        if (index >= targets.length) return;

        const dx = pointer.x - x;
        const dy = pointer.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        const falloff = clamp(1 - dist / PULL_RADIUS, 0, 1);

        let mx = (dx / dist) * falloff * PULL_MAX;
        let my = (dy / dist) * falloff * PULL_MAX;

        // 悬停某片时，其余花瓣沿远离它的方向推开
        if (hovered.current !== -1 && hovered.current !== index) {
          const [hoverX, hoverY] = centers[hovered.current];
          const awayX = x - hoverX;
          const awayY = y - hoverY;
          const awayDist = Math.hypot(awayX, awayY) || 1;
          mx += (awayX / awayDist) * PUSH;
          my += (awayY / awayDist) * PUSH;
        }

        const target = targets[index];
        target.mx = mx;
        target.my = my;
        target.rx = clamp((-(dy / PULL_RADIUS)) * 18, -TILT_MAX, TILT_MAX);
        target.ry = clamp((dx / PULL_RADIUS) * 18, -TILT_MAX, TILT_MAX);
      });

      startLoop();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      targets.forEach(target => {
        target.mx = 0;
        target.my = 0;
        target.rx = 0;
        target.ry = 0;
      });
      coreTarget.x = 0;
      coreTarget.y = 0;
      startLoop();
    };

    const onMotionChange = () => {
      if (!reduce.matches) return;
      pointer.active = false;
      cancelAnimationFrame(rafId);
      running = false;
      clearMagnetic();
    };

    const petalNodes = petalEls.current.slice(0, count);
    petalNodes.forEach((node, index) => {
      node?.addEventListener('pointerenter', () => {
        hovered.current = index;
      });
      node?.addEventListener('pointerleave', () => {
        if (hovered.current === index) hovered.current = -1;
      });
    });

    root.addEventListener('pointermove', handlePointerMove, { passive: true });
    root.addEventListener('pointerleave', handlePointerLeave);
    root.addEventListener('pointercancel', handlePointerLeave);
    reduce.addEventListener('change', onMotionChange);
    engine.current = { reset: clearMagnetic };

    return () => {
      cancelAnimationFrame(rafId);
      root.removeEventListener('pointermove', handlePointerMove);
      root.removeEventListener('pointerleave', handlePointerLeave);
      root.removeEventListener('pointercancel', handlePointerLeave);
      reduce.removeEventListener('change', onMotionChange);
      engine.current = null;
    };
  }, [count, offset]);

  // 展开 / 收起：复位磁吸，展开后等花瓣落位再开启磁吸；收起时把焦点还给中心钮
  useEffect(() => {
    engine.current?.reset();
    magneticReady.current = false;
    hovered.current = -1;
    window.clearTimeout(settleTimer.current);

    if (open) {
      settleTimer.current = window.setTimeout(() => {
        magneticReady.current = true;
      }, SETTLE_TIME);
      return undefined;
    }

    if (petalsRef.current?.contains(document.activeElement)) coreRef.current?.focus();
    return () => window.clearTimeout(settleTimer.current);
  }, [open]);

  // 点击面板外部或按 Esc 收起
  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      coreRef.current?.focus();
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`rbtn${className ? ` ${className}` : ''}`}
      data-open={open}
      style={
        {
          '--rbtn-offset': `${offset}px`,
          '--rbtn-c1': ringColor(0),
          '--rbtn-c2': ringColor(1),
          '--rbtn-c3': ringColor(2),
          '--rbtn-c4': ringColor(3),
          ...style
        } as CSSProperties
      }
    >
      <div className="rbtn__petals" id={fanId} ref={petalsRef} inert={!open} aria-hidden={!open}>
        {items.map((action, index) => {
          const surface = (
            <span
              className="rbtn__surface"
              ref={element => {
                surfaces.current[index] = element;
              }}
            >
              {action.icon}
            </span>
          );
          const petalStyle = { '--rbtn-brand': action.color } as CSSProperties;

          return action.href ? (
            <a
              key={`${action.label}-${index}`}
              className="rbtn__petal"
              data-index={index + 1}
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={action.label}
              style={petalStyle}
              ref={element => {
                petalEls.current[index] = element;
              }}
            >
              {surface}
            </a>
          ) : (
            <button
              key={`${action.label}-${index}`}
              className="rbtn__petal"
              data-index={index + 1}
              type="button"
              aria-label={action.label}
              style={petalStyle}
              onClick={action.onClick}
              ref={element => {
                petalEls.current[index] = element;
              }}
            >
              {surface}
            </button>
          );
        })}
      </div>

      <button
        className="rbtn__core"
        ref={coreRef}
        type="button"
        aria-expanded={open}
        aria-controls={fanId}
        aria-label={open ? '收起快捷入口' : '展开快捷入口'}
        onClick={() => setOpen(value => !value)}
      >
        <span className="rbtn__halo" aria-hidden="true" />
        <span className="rbtn__ring" aria-hidden="true" />
        <span className="rbtn__mark" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
    </div>
  );
}
