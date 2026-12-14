import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type ImageDustDisintegrationOptions = MotionOptions & { phase?: "loading" | "ready" | "gone"; liked?: boolean; paused?: boolean; onPhaseChange?: (phase: "loading" | "revealing" | "ready" | "dusting" | "gone") => void; onLikeChange?: (liked: boolean) => void; onDownload?: (src: string) => void };
export function mountImageDustDisintegration(target: HTMLElement, options?: ImageDustDisintegrationOptions): Omit<MotionController, "update"> & { update(options: ImageDustDisintegrationOptions): void };
