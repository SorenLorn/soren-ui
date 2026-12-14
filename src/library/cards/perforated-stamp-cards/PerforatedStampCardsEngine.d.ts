import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type PerforatedStampCardsOptions = MotionOptions & { cards?: { headline?: string; body?: string; imageSrc?: string; imageAlt?: string }[]; paused?: boolean };
export function mountPerforatedStampCards(target: HTMLElement, options?: PerforatedStampCardsOptions): Omit<MotionController, "update"> & { update(options: PerforatedStampCardsOptions): void };
