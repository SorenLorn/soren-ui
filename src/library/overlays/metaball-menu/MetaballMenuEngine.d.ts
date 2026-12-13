import type { MotionOptions, MotionController } from "./motion-runtime";
export type MetaballMenuOptions = MotionOptions & { autoplay?: boolean; defaultOpen?: boolean; onAction?: (action: "message" | "bookmark" | "share") => void; locale?: "en" | "zh" };
export function mountMetaballMenu(target: HTMLElement, options?: MetaballMenuOptions): Omit<MotionController, "update"> & { update(options: MetaballMenuOptions): void };
