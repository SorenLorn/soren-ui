import type { MotionOptions, MotionController } from '../../_shared/motion-runtime';
export type BeliefCardDeckOptions = MotionOptions & {
  index?: number; active?: number | null; locale?: 'en' | 'zh'; questions?: string[];
  paused?: boolean; time?: number;
  onActiveChange?: (index: number | null) => void; onIndexChange?: (index: number) => void;
};
export function mountBeliefCardDeck(target: HTMLElement, options?: BeliefCardDeckOptions): Omit<MotionController, 'update'> & { update(options: BeliefCardDeckOptions): void };
