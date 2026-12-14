"use client";
import { useEffect, useRef } from "react";
import { mountGlassRippleOnboarding, type GlassRippleOnboardingOptions } from "./GlassRippleOnboardingEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";

export function GlassRippleOnboarding({ options, className }: { options?: GlassRippleOnboardingOptions; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<MotionController | null>(null);
  useEffect(() => {
    const instance = mountGlassRippleOnboarding(host.current!, options);
    controller.current = instance;
    return () => { instance.destroy(); controller.current = null; };
    // Options are updated below without remounting the state machine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { controller.current?.update(options ?? {}); }, [options]);
  return <div ref={host} className={className} data-motion-component="glass-ripple-onboarding" />;
}
