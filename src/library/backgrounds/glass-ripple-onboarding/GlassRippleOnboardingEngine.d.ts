import type { MotionOptions, MotionController } from "./motion-runtime";
export type GlassRippleOnboardingOptions = MotionOptions & { open?: boolean; goal?: "spending" | "emergency" | "milestone"; paused?: boolean; onOpenChange?: (open: boolean) => void; onGoalChange?: (goal: "spending" | "emergency" | "milestone") => void; onContinue?: (goal: "spending" | "emergency" | "milestone") => void };
export function mountGlassRippleOnboarding(target: HTMLElement, options?: GlassRippleOnboardingOptions): Omit<MotionController, "update"> & { update(options: GlassRippleOnboardingOptions): void };
