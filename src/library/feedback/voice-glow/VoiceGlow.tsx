"use client";
import { useEffect, useRef } from "react";
import { mountVoiceGlow, type VoiceGlowOptions } from "./VoiceGlowEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";

export function VoiceGlow({ options, className }: { options?: VoiceGlowOptions; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<MotionController | null>(null);
  useEffect(() => {
    const instance = mountVoiceGlow(host.current!, options);
    controller.current = instance;
    return () => { instance.destroy(); controller.current = null; };
    // Options are updated below without remounting the state machine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { controller.current?.update(options ?? {}); }, [options]);
  return <div ref={host} className={className} data-motion-component="voice-glow" />;
}
