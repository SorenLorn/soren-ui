"use client";
import { useEffect, useRef } from "react";
import { mountModelRingLookbook, type ModelRingLookbookOptions } from "./ModelRingLookbookEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";

export function ModelRingLookbook({ options, className }: { options?: ModelRingLookbookOptions; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<MotionController | null>(null);
  useEffect(() => {
    const instance = mountModelRingLookbook(host.current!, options);
    controller.current = instance;
    return () => { instance.destroy(); controller.current = null; };
    // Options are updated below without remounting the state machine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { controller.current?.update(options ?? {}); }, [options]);
  return <div ref={host} className={className} data-motion-component="model-ring-lookbook" />;
}
