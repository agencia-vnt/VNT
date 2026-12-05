"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function CaseStickyStory({ children }: { children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = story.current;
    const viewport = root?.closest(".vp-case-document");
    if (!root || !viewport) return;
    const steps = Array.from(
      root.querySelectorAll<HTMLElement>(".vp-case-sticky-steps > section"),
    );
    const panels = Array.from(
      root.querySelectorAll<HTMLElement>(".vp-case-sticky-panel"),
    );
    if (!steps.length || steps.length !== panels.length) return;

    const desktop = window.matchMedia("(min-width: 801px)");
    let frame = 0;
    let active = -1;
    function sync() {
      frame = 0;
      if (!viewport || !desktop.matches) return;
      const line =
        viewport.getBoundingClientRect().top +
        Math.min(184, viewport.clientHeight * 0.24);
      let current = 0;
      for (let i = 1; i < steps.length; i++) {
        if (steps[i].getBoundingClientRect().top <= line) current = i;
      }
      if (current === active) return;
      active = current;
      for (const [i, panel] of panels.entries()) {
        const selected = i === current;
        panel.dataset.active = String(selected);
        panel.inert = !selected;
      }
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(sync);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(viewport);
    resize.observe(root);
    viewport.addEventListener("scroll", schedule, { passive: true });
    desktop.addEventListener("change", schedule);
    sync();
    return () => {
      window.cancelAnimationFrame(frame);
      viewport.removeEventListener("scroll", schedule);
      desktop.removeEventListener("change", schedule);
      resize.disconnect();
    };
  }, []);

  return (
    <div className="vp-case-sticky vp-case-grid" ref={story}>
      {children}
    </div>
  );
}
