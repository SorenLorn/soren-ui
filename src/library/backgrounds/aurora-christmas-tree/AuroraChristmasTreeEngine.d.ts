import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type AuroraChristmasTreeOptions = MotionOptions & { paused?: boolean; quality?: "std" | "ultra"; code?: boolean; time?: number };
export function mountAuroraChristmasTree(target: HTMLElement, options?: AuroraChristmasTreeOptions): Omit<MotionController, "update"> & { update(options: AuroraChristmasTreeOptions): void };
