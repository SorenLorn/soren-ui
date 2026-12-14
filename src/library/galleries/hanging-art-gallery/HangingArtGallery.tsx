"use client";
import { useEffect, useRef } from "react";
import { mountHangingArtGallery, type HangingArtGalleryOptions } from "./HangingArtGalleryEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";

export function HangingArtGallery({ options, className }: { options?: HangingArtGalleryOptions; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<MotionController | null>(null);
  useEffect(() => {
    const instance = mountHangingArtGallery(host.current!, options);
    controller.current = instance;
    return () => { instance.destroy(); controller.current = null; };
    // Options are updated below without remounting the state machine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { controller.current?.update(options ?? {}); }, [options]);
  return <div ref={host} className={className} data-motion-component="hanging-art-gallery" />;
}
