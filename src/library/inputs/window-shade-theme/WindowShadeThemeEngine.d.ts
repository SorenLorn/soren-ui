import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type WindowShadeThemeOptions = MotionOptions & { theme?: "light" | "dark"; progress?: number; paused?: boolean; onThemeChange?: (theme: "light" | "dark") => void };
export function mountWindowShadeTheme(target: HTMLElement, options?: WindowShadeThemeOptions): MotionController;
