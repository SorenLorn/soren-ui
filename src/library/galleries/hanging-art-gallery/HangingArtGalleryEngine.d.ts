import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type HangingArtGalleryOptions = MotionOptions & { active?: number; idleMotion?: boolean; onActiveChange?: (index: number) => void };
export function mountHangingArtGallery(target: HTMLElement, options?: HangingArtGalleryOptions): Omit<MotionController, "update"> & { update(options: HangingArtGalleryOptions): void };
