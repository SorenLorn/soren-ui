import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type GenieMenuOptions = MotionOptions & { open?: boolean; speed?: 1 | 0.3; onAction?: (action: string) => void };
export function mountGenieMenu(target: HTMLElement, options?: GenieMenuOptions): Omit<MotionController, "update"> & { update(options: GenieMenuOptions): void };
