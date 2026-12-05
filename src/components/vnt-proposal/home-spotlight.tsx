"use client";

import { useEffect, useRef } from "react";

function CursorGlow({ className }: { className: string }) {
  const spotlight = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = spotlight.current;
    const surface = layer?.closest<HTMLElement>(".vnt-proposal");
    if (!layer || !surface) return;

    const enabled = window.matchMedia(
      "(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    let x = 0;
    let y = 0;

    function paint() {
      frame = 0;
      if (!layer || !enabled.matches) return;
      const bounds = layer.getBoundingClientRect();
      layer.style.setProperty("--vp-spot-x", `${x - bounds.left}px`);
      layer.style.setProperty("--vp-spot-y", `${y - bounds.top}px`);
      layer.dataset.lit = "true";
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !enabled.matches) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    function hide() {
      if (layer) layer.dataset.lit = "false";
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    surface.addEventListener("pointermove", move, { passive: true });
    surface.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    enabled.addEventListener("change", hide);
    return () => {
      hide();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      enabled.removeEventListener("change", hide);
    };
  }, []);

  return <div ref={spotlight} className={className} aria-hidden="true" />;
}

export function HomeSpotlight() {
  return <CursorGlow className="vp-home-spotlight" />;
}

export function ProposalAmbientGlow() {
  return <CursorGlow className="vp-ambient-glow" />;
}
