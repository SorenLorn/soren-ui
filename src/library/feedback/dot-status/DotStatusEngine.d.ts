import type { MotionOptions, MotionController } from '../../_shared/motion-runtime';
export type DotStatusPhase = 'thinking' | 'globe' | 'rocket' | 'moon' | 'moon-face' | 'saturn' | 'ufo' | 'alien' | 'wave';
export type DotStatusOptions = MotionOptions & {
  paused?: boolean;
  loop?: boolean;
  speed?: number;
  time?: number;
  onStateChange?: (phase: DotStatusPhase) => void;
  onPausedChange?: (paused: boolean) => void;
};
export type DotStatusController = Omit<MotionController, 'update'> & {
  update(options: DotStatusOptions): void;
  getState(): { time: number; phase: DotStatusPhase; paused: boolean };
};
export function mountDotStatus(target: HTMLElement, options?: DotStatusOptions): DotStatusController;
