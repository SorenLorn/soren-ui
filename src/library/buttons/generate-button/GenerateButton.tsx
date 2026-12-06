import {
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';

import './GenerateButton.css';

/** 默认的星芒图标，与原始 demo 的路径一致 */
export const SparkleIcon = () => (
  <svg height="24" width="24" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M10,21.236,6.755,14.745.264,11.5,6.755,8.255,10,1.764l3.245,6.491L19.736,11.5l-6.491,3.245ZM18,21l1.5,3L21,21l3-1.5L21,18l-1.5-3L18,18l-3,1.5ZM19.333,4.667,20.5,7l1.167-2.333L24,3.5,21.667,2.333,20.5,0,19.333,2.333,17,3.5Z" />
  </svg>
);

export interface GenerateButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 按钮文案，默认 Generate */
  children?: ReactNode;
  /** 左侧图标，默认星芒 */
  icon?: ReactNode;
  /** 悬停 / 点击的音效（WebAudio 合成，默认关闭） */
  sound?: boolean;
  /** 点击波纹，默认开启 */
  ripple?: boolean;
}

type Ripple = { id: number; size: number; left: number; top: number };

/* ------------------------------------------------------------------
   音效：用振荡器合成两个短促的音，不引入音频文件。
   AudioContext 必须在用户手势后创建/恢复，所以放在事件处理里惰性初始化。
   ------------------------------------------------------------------ */
let audioContext: AudioContext | null = null;

const ensureAudio = () => {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  audioContext ??= new Ctor();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
};

const tone = (from: number, to: number, gainValue: number, duration: number) => {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + duration * 0.8);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
};

/**
 * 生成按钮：深色胶囊在悬停时转成紫色渐变并浮起，点击从落点扩散波纹。
 * 音效默认关闭，需要时通过 sound 打开（悬停 880→1200Hz，点击 600→150Hz）。
 */
export default function GenerateButton({
  children = 'Generate',
  icon,
  sound = false,
  ripple = true,
  className = '',
  disabled,
  type = 'button',
  onPointerEnter,
  onPointerDown,
  ...rest
}: GenerateButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const serial = useRef(0);

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    onPointerEnter?.(event);
    if (sound && !disabled) tone(880, 1200, 0.08, 0.06);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (disabled) return;
    if (sound) tone(600, 150, 0.25, 0.1);
    if (!ripple) return;

    // 波纹直径取长边两倍并居中到落点，保证任意尺寸都能铺满按钮
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    setRipples(list => [
      ...list,
      {
        id: serial.current++,
        size,
        left: event.clientX - rect.left - size / 2,
        top: event.clientY - rect.top - size / 2
      }
    ]);
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`gbtn${className ? ` ${className}` : ''}`}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      {...rest}
    >
      <span className="gbtn__icon" aria-hidden="true">
        {icon ?? <SparkleIcon />}
      </span>
      <span className="gbtn__label">{children}</span>

      {ripples.map(item => (
        <span
          key={item.id}
          className="gbtn__ripple"
          aria-hidden="true"
          style={{ width: item.size, height: item.size, left: item.left, top: item.top }}
          onAnimationEnd={() => setRipples(list => list.filter(rippleItem => rippleItem.id !== item.id))}
        />
      ))}
    </button>
  );
}
