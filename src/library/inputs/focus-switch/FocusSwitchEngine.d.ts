import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type FocusSwitchOptions = MotionOptions & { checked?: boolean; renderer?: "webgl2" | "canvas2d"; onCheckedChange?: (checked: boolean) => void };
export function mountFocusSwitch(target: HTMLElement, options?: FocusSwitchOptions): Omit<MotionController, "update"> & { update(options: FocusSwitchOptions): void };
