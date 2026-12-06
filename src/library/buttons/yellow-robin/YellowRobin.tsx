import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';

import './YellowRobin.css';

export type YellowRobinSize = 'sm' | 'md' | 'lg';
export type YellowRobinVariant = 'solid' | 'invert' | 'outline';

export interface YellowRobinProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 按钮文案，默认 All products */
  children?: ReactNode;
  /** 视觉变体：黑底黄描边 / 黄底黑字 / 透明描边 */
  variant?: YellowRobinVariant;
  /** 尺寸，高度与库内按钮规格一致（30 / 36 / 44px） */
  size?: YellowRobinSize;
  /** 加载态：隐藏文案并显示 spinner，期间不触发点击 */
  loading?: boolean;
  /** 成功态：反色成黄底黑字并绘制对勾，期间不触发点击 */
  success?: boolean;
  /** 加载态的无障碍播报文案 */
  loadingLabel?: string;
  /** 成功态的无障碍播报文案 */
  successLabel?: string;
  /** 强调色，同时用于描边、偏移阴影与成功态底色 */
  accent?: string;
}

type Ripple = { id: number; left: number; top: number; size: number };

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;

/**
 * Yellow Robin：黑底黄描边的立体按钮。
 *
 * 悬停时向右上抬起、偏移阴影加深；按下时压回阴影位置。
 * 指针在按钮上移动会产生跟随高光，点击从落点扩散水波纹；
 * loading / success 为受控状态，加载中与成功期间忽略重复激活。
 */
export default function YellowRobin({
  children = 'All products',
  variant = 'solid',
  size = 'md',
  loading = false,
  success = false,
  loadingLabel = 'Loading',
  successLabel = 'Done',
  accent,
  className = '',
  style,
  disabled = false,
  type = 'button',
  onClick,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: YellowRobinProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const serial = useRef(0);
  const frame = useRef(0);

  useEffect(() => {
    return () => cancelAnimationFrame(frame.current);
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(event);
    if (event.pointerType !== 'mouse' || prefersReducedMotion() || frame.current) return;

    const button = event.currentTarget;
    const { clientX, clientY } = event;

    // 按帧合并写入，避免高频 pointermove 触发多次样式计算
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const rect = button.getBoundingClientRect();
      button.style.setProperty('--yr-x', `${((clientX - rect.left) / rect.width) * 100}%`);
      button.style.setProperty('--yr-y', `${((clientY - rect.top) / rect.height) * 100}%`);
    });
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    onPointerEnter?.(event);
    if (event.pointerType === 'mouse' && !prefersReducedMotion()) {
      event.currentTarget.style.setProperty('--yr-spot', '1');
    }
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(event);
    event.currentTarget.style.setProperty('--yr-spot', '0');
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  };

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!prefersReducedMotion()) {
      const rect = event.currentTarget.getBoundingClientRect();
      const byKeyboard = event.detail === 0;
      const size = Math.max(rect.width, rect.height) * 2;
      const x = byKeyboard ? rect.width / 2 : event.clientX - rect.left;
      const y = byKeyboard ? rect.height / 2 : event.clientY - rect.top;

      setRipples(list => [...list, { id: serial.current++, left: x - size / 2, top: y - size / 2, size }]);
    }

    // 加载中 / 成功态下忽略重复激活，保持与原始按钮一致
    if (loading || success) return;
    onClick?.(event);
  };

  const mergedStyle = accent ? ({ '--yr-accent': accent, ...style } as CSSProperties) : style;
  const classes = [
    'yr-btn',
    `yr-btn--${variant}`,
    `yr-btn--${size}`,
    loading ? 'is-loading' : '',
    success ? 'is-success' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      className={classes}
      style={mergedStyle}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <span className="yr-btn__label">{children}</span>
      <span className="yr-btn__spinner" aria-hidden="true" />
      <svg className="yr-btn__check" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>

      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="yr-btn__ripple"
          aria-hidden="true"
          style={{ left: ripple.left, top: ripple.top, width: ripple.size, height: ripple.size }}
          onAnimationEnd={() => setRipples(list => list.filter(item => item.id !== ripple.id))}
        />
      ))}

      <span className="yr-btn__status" role="status" aria-live="polite">
        {loading ? loadingLabel : success ? successLabel : ''}
      </span>
    </button>
  );
}
