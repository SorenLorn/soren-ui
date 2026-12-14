import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type StatusPickerOptions = MotionOptions & { status?: "online" | "focus" | "dnd"; open?: boolean; onStatusChange?: (status: "online" | "focus" | "dnd") => void };
export function mountStatusPicker(target: HTMLElement, options?: StatusPickerOptions): Omit<MotionController, "update"> & { update(options: StatusPickerOptions): void };
