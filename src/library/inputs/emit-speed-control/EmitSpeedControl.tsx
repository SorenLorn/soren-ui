import { useEffect, useRef, useState } from 'react';

import { EmitTicker } from './emit-ticker';
import './emit-speed-control.css';

/**
 * 默认每秒送烟量，与 SmokeField 内部一致（28 个喷口 × 0.122/秒 ≈ 3.42）。
 * 组件不再直接 import SmokeField，避免表单分类反向依赖背景分类。
 */
const DEFAULT_OUTPUT_PER_SECOND = 28 * 0.122;

export const EMIT_SPEED_MIN = 0.3;
export const EMIT_SPEED_MAX = 2.5;
export const EMIT_SPEED_STEP = 0.05;
export const EMIT_SPEED_DEFAULT = 1;

/** 四个档位，覆盖由"薄雾缓出"到"极浓雾墙"的完整区间 */
export const EMIT_SPEED_PRESETS = [
  { value: 0.5, label: '缓', hint: '薄雾缓出' },
  { value: 1, label: '常', hint: '常态出雾' },
  { value: 1.8, label: '急', hint: '浓雾快出' },
  { value: 2.5, label: '极', hint: '极浓雾墙' }
] as const;

/** 档位对应的具体视觉表现 */
export const describeEmitSpeed = (value: number) => {
  if (value < 0.7) return '厚度偏薄，烟层稀疏，画面通透、层次最清晰';
  if (value < 1.35) return '层次与浓度均衡，推进节奏平稳';
  if (value < 2.05) return '核心更厚，边缘仍柔和，推进明显加快';
  return '高密度出雾，接近雾墙，遮蔽感强';
};

/** 每秒打点数 / 视觉脉冲频率：速度越快越密 */
const beatsPerSecond = (value: number) => 0.45 + 0.55 * value;

export interface EmitSpeedControlProps {
  value: number;
  onChange: (value: number) => void;
  /** 每秒送烟量基准，用于把倍率换算成「出雾量 / 秒」，默认与 SmokeField 对齐 */
  outputPerSecond?: number;
}

export default function EmitSpeedControl({ value, onChange, outputPerSecond = DEFAULT_OUTPUT_PER_SECOND }: EmitSpeedControlProps) {
  const [sound, setSound] = useState(true);
  const tickerRef = useRef<EmitTicker | null>(null);

  const getTicker = () => {
    if (!tickerRef.current) tickerRef.current = new EmitTicker();
    return tickerRef.current;
  };

  useEffect(() => () => tickerRef.current?.dispose(), []);

  const clampValue = (next: number) =>
    Math.min(EMIT_SPEED_MAX, Math.max(EMIT_SPEED_MIN, Math.round(next / EMIT_SPEED_STEP) * EMIT_SPEED_STEP));

  // 每次调节都同步给出「读数 + 节奏 + 声音」三重反馈
  const commit = (next: number, holdMs = 1200) => {
    const ticker = getTicker();
    ticker.setEnabled(sound);
    ticker.strobe(next, holdMs);
    onChange(next);
  };

  const toggleSound = () => {
    const ticker = getTicker();
    if (sound) {
      ticker.setEnabled(false);
      setSound(false);
      return;
    }
    ticker.setEnabled(true);
    ticker.setSpeed(value);
    ticker.tick();
    setSound(true);
  };

  const output = outputPerSecond * value;
  const rate = beatsPerSecond(value);
  const pulseDuration = Math.max(0.5, Math.min(2.4, 1 / rate));
  const flowDuration = Math.max(0.3, Math.min(3.0, 1.55 / value));

  return (
    <section
      data-smoke-ui
      aria-label="出雾速度"
      className="pointer-events-auto w-full max-w-[300px] rounded-2xl border border-white/10 bg-black/40 p-4 backdrop-blur-xl"
    >
      <div className="flex items-baseline justify-between">
        <h2 className="text-[11px] uppercase tracking-[0.24em] text-white/50">出雾速度</h2>
        <span className="text-xs tabular-nums text-white/85" data-emit-value>
          {value.toFixed(2)}×
        </span>
      </div>

      <div className="mt-2.5 flex gap-1.5">
        {EMIT_SPEED_PRESETS.map(preset => {
          const active = Math.abs(value - preset.value) < 0.03;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => commit(preset.value, 1400)}
              title={preset.hint}
              aria-pressed={active}
              data-emit-preset={preset.value}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                active ? 'bg-white text-black' : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <input
        type="range"
        min={EMIT_SPEED_MIN}
        max={EMIT_SPEED_MAX}
        step={EMIT_SPEED_STEP}
        value={value}
        onChange={event => commit(clampValue(Number(event.target.value)))}
        onPointerDown={() => {
          const ticker = getTicker();
          ticker.setEnabled(sound);
          ticker.unlock();
        }}
        aria-label="出雾速度滑杆"
        aria-valuetext={`${value.toFixed(2)} 倍，每秒 ${output.toFixed(2)} 单位`}
        data-emit-slider
        className="mt-3.5 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
      />

      <div className="mt-1 flex justify-between text-[10px] tabular-nums text-white/30">
        <span>{EMIT_SPEED_MIN.toFixed(1)}×</span>
        <span>{EMIT_SPEED_MAX.toFixed(1)}×</span>
      </div>

      {/* 可感知反馈：量化读数 + 节奏脉冲 + 流速条 + 打点音效 */}
      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
        <span className="text-[11px] tabular-nums text-white/55" aria-live="polite" data-emit-output>
          出雾量 {output.toFixed(2)} / 秒
        </span>
        <span
          data-emit-pulse
          aria-hidden="true"
          className="emit-pulse h-2 w-2 rounded-full bg-violet-300"
          style={{ animationDuration: `${pulseDuration.toFixed(2)}s` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="relative h-3 w-[74px] overflow-hidden" data-emit-flow aria-hidden="true">
          {[0, 1, 2, 3].map(index => (
            <span
              key={index}
              className="emit-flow absolute top-0 text-[11px] leading-3 text-violet-200/70"
              style={{
                left: `${index * 9}px`,
                animationDuration: `${flowDuration.toFixed(2)}s`,
                animationDelay: `${(index * flowDuration) / 4}s`
              }}
            >
              ›
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          data-sound-toggle={sound ? 'on' : 'off'}
          className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
            sound
              ? 'border-white/25 bg-white/15 text-white'
              : 'border-white/10 text-white/40 hover:text-white/70'
          }`}
        >
          音效 {sound ? '开' : '关'}
        </button>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-white/40" data-emit-hint>
        {describeEmitSpeed(value)}
        <span className="text-white/25"> · 节奏 {rate.toFixed(2)} 次/秒</span>
      </p>
    </section>
  );
}
