import type { MotionOptions, MotionController } from "../../_shared/motion-runtime";
export type VoiceGlowOptions = MotionOptions & { locale?: "en" | "zh"; showControls?: boolean; type?: "default" | "pill" | "mobile"; colorVariant?: "colorful" | "mono" | "ocean" | "sunset" | "forest" | "candy" | "ice" | "gold"; state?: "idle" | "listening" | "processing"; level?: number | (() => number); stream?: MediaStream | null };
export function mountVoiceGlow(target: HTMLElement, options?: VoiceGlowOptions): Omit<MotionController, "update"> & { update(options: VoiceGlowOptions): void };
