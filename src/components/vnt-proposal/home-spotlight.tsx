"use client";

import { useEffect, useRef } from "react";

function CursorGlow({
  className,
  followsTouch = false,
}: {
  className: string;
  followsTouch?: boolean;
}) {
  const spotlight = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = spotlight.current;
    const surface = layer?.closest<HTMLElement>(".vnt-proposal");
    if (!layer || !surface) return;

    const enabled = window.matchMedia(
      "(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const touchEnabled = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const home = followsTouch ? layer.closest<HTMLElement>(".vp-home") : null;
    let frame = 0;
    let timer = 0;
    let x = 0;
    let y = 0;
    let mode: "mouse" | "touch" = "mouse";
    let finger: number | null = null;

    function paint() {
      frame = 0;
      if (!layer || !(mode === "touch" ? touchEnabled.matches : enabled.matches)) return;
      const bounds = layer.getBoundingClientRect();
      layer.style.setProperty("--vp-spot-x", `${x - bounds.left}px`);
      layer.style.setProperty("--vp-spot-y", `${y - bounds.top}px`);
      layer.dataset.pointer = mode;
      layer.dataset.lit = "true";
    }

    function position(event: PointerEvent, pointer: typeof mode) {
      mode = pointer;
      x = event.clientX;
      y = event.clientY;
      window.clearTimeout(timer);
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch") {
        if (finger === event.pointerId) position(event, "touch");
      } else if (event.pointerType === "mouse" && enabled.matches && finger === null) {
        position(event, "mouse");
      }
    }

    function hide() {
      if (layer) layer.dataset.lit = "false";
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      frame = 0;
      finger = null;
    }

    function leave(event: PointerEvent) {
      if (event.pointerType === "mouse") hide();
    }

    function press(event: PointerEvent) {
      if (event.pointerType !== "touch" || !event.isPrimary || !touchEnabled.matches)
        return;
      if (event.target instanceof Element && event.target.closest("a, button, input"))
        return;
      finger = event.pointerId;
      position(event, "touch");
    }

    function release(event: PointerEvent) {
      if (event.pointerId !== finger) return;
      finger = null;
      if (event.type === "pointercancel") hide();
      else timer = window.setTimeout(hide, 320);
    }

    surface.addEventListener("pointermove", move, { passive: true });
    surface.addEventListener("pointerleave", leave);
    home?.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", release, { passive: true });
    window.addEventListener("pointercancel", release, { passive: true });
    window.addEventListener("blur", hide);
    enabled.addEventListener("change", hide);
    touchEnabled.addEventListener("change", hide);
    return () => {
      hide();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      home?.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", hide);
      enabled.removeEventListener("change", hide);
      touchEnabled.removeEventListener("change", hide);
    };
  }, [followsTouch]);

  return <div ref={spotlight} className={className} aria-hidden="true" />;
}

export function HomeSpotlight() {
  return <CursorGlow className="vp-home-spotlight" followsTouch />;
}

export function ProposalAmbientGlow() {
  return <CursorGlow className="vp-ambient-glow" />;
}
