import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type ElementalCardCarouselOptions = MotionOptions & { active?: number; paused?: boolean; theme?: "dark" | "light"; onActiveChange?: (index: number) => void };
export function mountElementalCardCarousel(target: HTMLElement, options?: ElementalCardCarouselOptions): Omit<MotionController, "update"> & { update(options: ElementalCardCarouselOptions): void };
