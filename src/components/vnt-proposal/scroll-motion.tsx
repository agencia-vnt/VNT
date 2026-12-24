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
// Elements with their own motion (the cover rail, CTA, title and form stages)
// are deliberately kept out of this second reveal layer.
const pagePieces = [
  ".vp-studio-picture img",
  ".vp-case-top",
  ".vp-case-facts > div",
  ".vp-case-actions > a",
  ".vp-case-web-copy",
  ".vp-case-screen-deck > figure",
  ".vp-project-website-head > *",
  ".vp-project-website-stage",
  ".vp-project-website-links",
  ".vp-project-website-story-row",
  ".vp-case-body > *",
  ".vp-luqui-tools > li",
  ".vp-luqui-site",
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
  const pageKey = path.replace(
    /^(\/(?:es|en)\/audiovisual)\/(?:automotriz|producto)\/?$/,
    "$1/[categoria]",
  );
  return (
    <MotionPage key={pageKey} ambient={!/^\/(es|en)\/?$/.test(path)}>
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
    const closingSections = Array.from(
      page.querySelectorAll<HTMLElement>(".vp-studio-banner"),
    ).flatMap((banner) => {
      const context = banner.previousElementSibling;
      const scroller = banner.parentElement;
      return context instanceof HTMLElement &&
        scroller &&
        context.matches(".vp-studio, .vp-case")
        ? [{ banner, context, scroller }]
        : [];
    });

    let frame = 0;
    const opened = performance.now();

    function reset() {
      if (!page) return;
      delete page.dataset.vpMotion;
      for (const { context } of closingSections) {
        context.style.removeProperty("--vp-cta-context-opacity");
        delete context.dataset.vpCtaFaded;
      }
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
              bottom: Math.min(bounds.bottom, height),
              topFade: clamp(pane.scrollTop / 40),
              bottomFade: clamp(remaining / 40),
            },
          ] as const;
        }),
      );
      const elapsed = now - opened;
      const narrow = window.matchMedia("(max-width: 800px)").matches;
      const layouts = blocks.map(({ node, lift, delay }) => {
        const intro = ease((elapsed - delay) / introDuration);
        const rect = node.getBoundingClientRect();
        const top = rect.top - lift;
        const pane = node.closest<HTMLElement>("[data-vp-scroll]");
        const clip = pane ? clips.get(pane) : undefined;
        const mobileStudio = narrow && pane?.classList.contains("vp-studio-aside");
        const focused =
          node.contains(document.activeElement) &&
          document.activeElement?.matches(":focus-visible");
        const entry = clip
          ? scrollEase((clip.bottom - top) / (mobileStudio ? 55 : edge * 2.35))
          : 1;
        const liftIn = focused
          ? 0
          : Math.max(
              (1 - entry) * (mobileStudio ? 20 : height < 740 ? 51 : 69),
              (1 - intro) * (mobileStudio ? 20 : height < 740 ? 43 : 65),
            );
        const opacity = focused
          ? 1
          : mobileStudio
            ? (0.72 + entry * 0.28) * (0.72 + intro * 0.28)
            : (0.26 + entry * 0.74) * (0.22 + intro * 0.78);
        const fog =
          focused || mobileStudio ? 0 : Math.max((1 - entry) * 2.6, (1 - intro) * 5);
        return { liftIn, opacity, fog };
      });

      const closing = closingSections.map(({ banner, context, scroller }) => {
        const bannerBounds = banner.getBoundingClientRect();
        const viewport = scroller.getBoundingClientRect();
        const bottom = Math.min(height, viewport.bottom);
        const top = Math.max(0, viewport.top);
        const visible = Math.max(
          0,
          Math.min(bottom, bannerBounds.bottom) - Math.max(top, bannerBounds.top),
        );
        const fraction =
          visible / Math.max(1, Math.min(bannerBounds.height, bottom - top));
        // Fade while the previous section is still in the viewport. Tying it
        // to scroll progress also reverses the effect without another timer.
        return { context, opacity: 1 - scrollEase((fraction - 0.18) / 0.6) };
      });

      page.dataset.vpMotion = "on";
      for (const { context, opacity } of closing) {
        context.style.setProperty("--vp-cta-context-opacity", opacity.toFixed(3));
        context.dataset.vpCtaFaded = String(opacity < 0.01);
      }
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
    for (const { banner, scroller } of closingSections) {
      resize.observe(banner);
      resize.observe(scroller);
    }
    for (const pane of panes) {
      resize.observe(pane);
    }
    page.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.visualViewport?.addEventListener("resize", schedule);
    window.addEventListener("resize", schedule);
    page.addEventListener("focusin", schedule);
    page.addEventListener("focusout", schedule);
    preference.addEventListener("change", syncPreference);
    syncPreference();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      page.removeEventListener("scroll", schedule, true);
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
    const pieces = Array.from(page.querySelectorAll<HTMLElement>(pagePieces));
    const observer = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const piece = entry.target as HTMLElement;
          piece.style.setProperty("--vp-piece-delay", `${Math.min(200, index * 48)}ms`);
          piece.dataset.vpPagePiece = "arrived";
          observer.unobserve(piece);
          index += 1;
        }
      },
      { threshold: 0.04 },
    );
    for (const piece of pieces) {
      piece.dataset.vpPagePiece = "waiting";
      observer.observe(piece);
    }
    return () => {
      observer.disconnect();
      for (const piece of pieces) {
        delete piece.dataset.vpPagePiece;
        piece.style.removeProperty("--vp-piece-delay");
      }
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
