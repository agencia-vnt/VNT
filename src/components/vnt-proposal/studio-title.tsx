"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

export function StudioScreen({
  lines,
  next,
  label,
  picture,
  banner,
  children,
}: {
  lines: string[];
  next: string[];
  label: string;
  picture: ReactNode;
  banner: ReactNode;
  children: ReactNode;
}) {
  const [changed, setChanged] = useState(false);
  const outer = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const visible = changed ? next : lines;

  useEffect(() => {
    const body = outer.current;
    const pane = panel.current;
    if (!body || !pane) return;
    const mobile = window.matchMedia("(max-width: 800px)");
    const method = pane.querySelector<HTMLElement>(".vp-method");
    const remaining = () => pane.scrollHeight - pane.clientHeight - pane.scrollTop;
    const sync = () => {
      if (method) {
        const visibleBottom = Math.min(
          body.getBoundingClientRect().bottom,
          mobile.matches ? window.innerHeight : pane.getBoundingClientRect().bottom,
        );
        const space = visibleBottom - method.getBoundingClientRect().top;
        // Wait for the start of the section to enter the reading area.
        setChanged((previous) => space >= (previous ? 13 : 26));
      }
      if (mobile.matches) {
        delete body.dataset.end;
        delete body.dataset.moving;
        return;
      }
      body.dataset.end = String(remaining() <= 1 || body.scrollTop > 0);
      body.dataset.moving = String(body.scrollTop > 0);
    };

    function wheel(event: WheelEvent) {
      if (
        !body ||
        !pane ||
        mobile.matches ||
        !event.cancelable ||
        event.ctrlKey ||
        event.metaKey ||
        !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      )
        return;
      event.preventDefault();
      const distance =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pane.clientHeight : 1);
      if (distance > 0) {
        const inner = body.scrollTop > 0 ? 0 : Math.max(0, remaining());
        if (inner > 1)
          pane.scrollBy({ top: Math.min(distance, inner), behavior: "instant" });
        if (distance > inner || inner <= 1) {
          body.dataset.end = "true";
          body.scrollBy({ top: Math.max(0, distance - inner), behavior: "instant" });
        }
      } else {
        const outerDistance = Math.min(body.scrollTop, -distance);
        if (outerDistance) body.scrollBy({ top: -outerDistance, behavior: "instant" });
        if (-distance > outerDistance)
          pane.scrollBy({ top: distance + outerDistance, behavior: "instant" });
      }
      sync();
    }

    const resize = new ResizeObserver(sync);
    resize.observe(pane);
    if (method) resize.observe(method);
    pane.addEventListener("scroll", sync, { passive: true });
    body.addEventListener("scroll", sync, { passive: true });
    body.addEventListener("wheel", wheel, { passive: false });
    mobile.addEventListener("change", sync);
    sync();
    return () => {
      resize.disconnect();
      pane.removeEventListener("scroll", sync);
      body.removeEventListener("scroll", sync);
      body.removeEventListener("wheel", wheel);
      mobile.removeEventListener("change", sync);
    };
  }, []);

  return (
    <main id="contenido" tabIndex={-1} className="vp-studio-document" ref={outer}>
      <article className="vp-bound vp-studio">
        <div className="vp-studio-hold" data-changed={changed}>
          <h1 className="vp-display" aria-label={visible.join(" ")}>
            <span className="vp-studio-phrase" key={visible[0]}>
              {visible.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </span>
          </h1>
        </div>
        <div className="vp-studio-grid">
          <div className="vp-studio-picture">{picture}</div>
          <div className="vp-scroll-frame">
            <section
              aria-label={label}
              className="vp-studio-aside vp-scroll-pane"
              ref={panel}
              data-vp-scroll
              // biome-ignore lint/a11y/noNoninteractiveTabindex: the overflow region must be keyboard-scrollable.
              tabIndex={0}
              onKeyDown={(event) => {
                const body = outer.current;
                if (body?.dataset.end !== "true" || event.target !== event.currentTarget)
                  return;
                const down =
                  event.key === "PageDown" ||
                  event.key === "ArrowDown" ||
                  (event.key === " " && !event.shiftKey);
                const up =
                  event.key === "PageUp" ||
                  event.key === "ArrowUp" ||
                  (event.key === " " && event.shiftKey);
                if (!down && !(up && body.scrollTop > 0)) return;
                event.preventDefault();
                const step = event.key.startsWith("Arrow") ? 48 : body.clientHeight * 0.8;
                body.scrollBy({ top: down ? step : -step });
              }}
            >
              {children}
            </section>
          </div>
        </div>
      </article>
      <section
        className="vp-studio-banner"
        id="trabajemos"
        aria-labelledby="vp-banner-title"
      >
        {banner}
      </section>
    </main>
  );
}
