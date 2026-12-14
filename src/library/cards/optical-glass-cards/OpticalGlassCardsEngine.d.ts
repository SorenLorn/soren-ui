import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type OpticalGlassCardsOptions = MotionOptions & { open?: ("ai" | "optical")[]; paused?: boolean; time?: number; onOpenChange?: (open: ("ai" | "optical")[]) => void };
export function mountOpticalGlassCards(target: HTMLElement, options?: OpticalGlassCardsOptions): Omit<MotionController, "update"> & { update(options: OpticalGlassCardsOptions): void };
