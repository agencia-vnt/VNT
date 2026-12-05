"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { ProposalAmbientGlow } from "./home-spotlight";

const regions = [
  ".vp-home-mark",
  ".vp-home-foot",
  ".vp-services li",
  ".vp-method > h2",
  ".vp-method li",
  ".vp-case-hero h1",
  ".vp-case-summary",
  ".vp-contact h1",
  ".vp-contact-kicker",
].join(", ");
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => 1 - (1 - clamp(n)) ** 1.9;
const scrollEase = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const introDuration = 790;
const maxDelay = 200;

export function ProposalMotion({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <MotionPage key={path} ambient={!/^\/(es|en)\/?$/.test(path)}>
      {children}
    </MotionPage>
  );
}

function MotionPage({ children, ambient }: { children: ReactNode; ambient: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const blocks = Array.from(
      page.querySelectorAll<HTMLElement>(regions),
      (node, index) => ({
        node,
        delay: Math.min(index * 52, maxDelay),
        lift: 0,
      }),
    );
    const panes = Array.from(page.querySelectorAll<HTMLElement>("[data-vp-scroll]"));
    let frame = 0;
    const opened = performance.now();

    function reset() {
      if (!page) return;
      delete page.dataset.vpMotion;
      for (const pane of panes) {
        pane.parentElement?.style.removeProperty("--vp-edge-top-strength");
        pane.parentElement?.style.removeProperty("--vp-edge-bottom-strength");
      }
      for (const block of blocks) {
        block.lift = 0;
        delete block.node.dataset.vpReveal;
        block.node.style.removeProperty("--vp-lift");
        block.node.style.removeProperty("--vp-opacity");
        block.node.style.removeProperty("--vp-focus");
      }
    }

    function render(now: number) {
      frame = 0;
      if (!page || preference.matches) return;
      const height = window.visualViewport?.height ?? window.innerHeight;
      const edge = Math.min(72, height * 0.11);
      const clips = new Map(
        panes.map((pane) => {
          const bounds = pane.getBoundingClientRect();
          const remaining = pane.scrollHeight - pane.clientHeight - pane.scrollTop;
          return [
            pane,
            {
              bottom: bounds.bottom,
              topFade: clamp(pane.scrollTop / 40),
              bottomFade: clamp(remaining / 40),
            },
          ] as const;
        }),
      );
      const elapsed = now - opened;
      const layouts = blocks.map(({ node, lift, delay }) => {
        const intro = ease((elapsed - delay) / introDuration);
        const rect = node.getBoundingClientRect();
        const top = rect.top - lift;
        const clip = clips.get(
          node.closest<HTMLElement>("[data-vp-scroll]") as HTMLElement,
        );
        const focused = node.contains(document.activeElement);
        const entry = clip ? scrollEase((clip.bottom - top) / (edge * 2.35)) : 1;
        const liftIn = focused
          ? 0
          : Math.max(
              (1 - entry) * (height < 740 ? 51 : 69),
              (1 - intro) * (height < 740 ? 43 : 65),
            );
        const opacity = focused ? 1 : (0.26 + entry * 0.74) * (0.22 + intro * 0.78);
        const fog = focused ? 0 : Math.max((1 - entry) * 2.6, (1 - intro) * 5);
        return { liftIn, opacity, fog };
      });

      page.dataset.vpMotion = "on";
      for (const [pane, clip] of clips) {
        pane.parentElement?.style.setProperty(
          "--vp-edge-top-strength",
          String(clip.topFade),
        );
        pane.parentElement?.style.setProperty(
          "--vp-edge-bottom-strength",
          String(clip.bottomFade),
        );
      }
      blocks.forEach((block, index) => {
        const { liftIn, opacity, fog } = layouts[index];
        block.lift = liftIn;
        block.node.dataset.vpReveal = "";
        block.node.style.setProperty("--vp-lift", `${liftIn.toFixed(2)}px`);
        block.node.style.setProperty("--vp-opacity", opacity.toFixed(3));
        block.node.style.setProperty(
          "--vp-focus",
          fog > 0.1 ? `blur(${fog.toFixed(2)}px)` : "none",
        );
      });
      if (elapsed < introDuration + maxDelay) schedule();
    }

    function schedule() {
      if (!frame && !preference.matches) frame = requestAnimationFrame(render);
    }

    function syncPreference() {
      if (preference.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        reset();
      } else {
        schedule();
      }
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(page);
    for (const pane of panes) {
      resize.observe(pane);
      pane.addEventListener("scroll", schedule, { passive: true });
    }
    window.visualViewport?.addEventListener("resize", schedule);
    window.addEventListener("resize", schedule);
    page.addEventListener("focusin", schedule);
    page.addEventListener("focusout", schedule);
    preference.addEventListener("change", syncPreference);
    syncPreference();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      for (const pane of panes) pane.removeEventListener("scroll", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.removeEventListener("resize", schedule);
      page.removeEventListener("focusin", schedule);
      page.removeEventListener("focusout", schedule);
      preference.removeEventListener("change", syncPreference);
      reset();
    };
  }, []);

  useEffect(() => {
    const page = root.current;
    if (!page || !("IntersectionObserver" in window)) return;
    const banners = page.querySelectorAll<HTMLElement>(".vp-studio-banner");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
            const banner = entry.target.closest<HTMLElement>(".vp-studio-banner");
            if (banner) banner.dataset.vpCta = "arrived";
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 },
    );
    for (const banner of banners) {
      const copy = banner.querySelector(".vp-banner-copy");
      if (!copy) continue;
      banner.dataset.vpCta = "waiting";
      observer.observe(copy);
    }
    return () => {
      observer.disconnect();
      for (const banner of banners) delete banner.dataset.vpCta;
    };
  }, []);

  return (
    <div className="vnt-proposal" ref={root}>
      {ambient ? <ProposalAmbientGlow /> : null}
      {children}
    </div>
  );
}
