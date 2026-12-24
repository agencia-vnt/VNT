"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { getCoverDesign } from "./project-covers";

export type Card = {
  slug: string;
  name: string;
  cover: ReturnType<typeof getCoverDesign>;
  href: string;
};
export function ProposalRail({ cards, label }: { cards: Card[]; label: string }) {
  const router = useRouter();
  const rail = useRef<HTMLUListElement>(null);
  const move = useRef<(delta: number, immediate?: boolean) => void>(() => {});
  const drag = useRef<{
    id: number;
    start: number;
    last: number;
    moved: boolean;
  } | null>(null);
  const cancelClick = useRef(false);
  const pointer = useRef("");
  const [revealed, setRevealed] = useState<string | null>(null);
  const [touchedHref, setTouchedHref] = useState<string | null>(null);
  const opening = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (opening.current !== null) window.clearTimeout(opening.current);
    };
  }, []);
  const looping = cards.length > 1;

  useLayoutEffect(() => {
    const el = rail.current;
    const screen = el?.closest(".vnt-proposal");
    const first = el?.querySelector<HTMLElement>('[data-vp-entry="first"]');
    if (!el || !screen || !first) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = 0;
    let cycle = 0;
    let initialized = false;
    let touchPoint: Touch | undefined;
    let candidateHref: string | null = null;
    let colorTimer = 0;
    let releaseTimer = 0;

    const updateTouchedLink = (firstContact = false) => {
      if (!touchPoint) return;
      const hit = document.elementFromPoint(touchPoint.clientX, touchPoint.clientY);
      // Entre portadas se conserva la anterior hasta llegar a la siguiente.
      if (hit === el) return;
      const link = hit?.closest("a");
      const href = link && el.contains(link) ? link.getAttribute("href") : null;
      if (href === candidateHref && !firstContact) return;
      candidateHref = href;
      window.clearTimeout(colorTimer);
      // Al deslizar, el dedo y el scroll pueden cruzar el borde en fotogramas distintos.
      if (firstContact || !href) {
        setTouchedHref(href);
      } else {
        colorTimer = window.setTimeout(() => setTouchedHref(href), 65);
      }
    };
    const clearTouch = () => {
      window.clearTimeout(colorTimer);
      window.clearTimeout(releaseTimer);
      releaseTimer = 0;
      touchPoint = undefined;
      candidateHref = null;
      setTouchedHref(null);
    };
    const trackTouch = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        clearTouch();
        return;
      }
      window.clearTimeout(releaseTimer);
      releaseTimer = 0;
      touchPoint = event.touches[0];
      updateTouchedLink(event.type === "touchstart");
    };
    // La inercia sigue pasando tarjetas bajo el último punto de contacto.
    const releaseTouch = () => {
      if (!touchPoint) return;
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(clearTouch, 120);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    // The three strips look identical. Rebase within their overlap so the
    // viewport never reaches the real ends while rotating through the cards.
    const normalize = (position: number) => {
      if (!cycle) return Math.max(0, Math.min(el.scrollWidth - el.clientWidth, position));
      const low = cycle * 0.5;
      return low + ((((position - low) % cycle) + cycle) % cycle);
    };
    const place = (left: number) => {
      const next = normalize(left);
      el.scrollLeft = next;
      return next - left;
    };
    const measure = () => {
      stop();
      const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
      const period = (first.getBoundingClientRect().width + gap) * cards.length;
      const nextCycle = looping && period > el.clientWidth + gap ? period : 0;
      const phase = cycle ? (((el.scrollLeft % cycle) + cycle) % cycle) / cycle : 0;
      if (initialized && nextCycle === cycle) return;
      cycle = nextCycle;
      el.dataset.loop = cycle ? "on" : "off";
      el.scrollLeft = cycle ? (1 + phase) * cycle : 0;
      initialized = true;
    };
    const animate = () => {
      const left = el.scrollLeft;
      const remaining = target - left;
      if (Math.abs(remaining) <= 1.5) {
        place(target);
        frame = 0;
        return;
      }
      const step =
        Math.sign(remaining) * Math.max(1, Math.round(Math.abs(remaining) * 0.32));
      target += place(left + step);
      frame = requestAnimationFrame(animate);
    };
    move.current = (delta, immediate = false) => {
      if (!delta) return;
      if (immediate || reduced.matches) {
        stop();
        place(el.scrollLeft + delta);
        return;
      }
      target = (frame ? target : el.scrollLeft) + delta;
      // A large wheel burst should not queue several laps.
      if (cycle)
        target = Math.max(el.scrollLeft - cycle, Math.min(el.scrollLeft + cycle, target));
      else target = normalize(target);
      if (!frame) frame = requestAnimationFrame(animate);
    };

    const onScroll = () => {
      if (!frame && cycle && !el.querySelector(":focus-visible")) {
        const left = el.scrollLeft;
        const next = normalize(left);
        // Ignore tiny flex/subpixel differences.
        if (Math.abs(next - left) > 1) el.scrollLeft = next;
      }
      if (touchPoint) {
        updateTouchedLink();
        if (releaseTimer) releaseTouch();
      }
    };
    const wheel = (event: Event) => {
      if (!(event instanceof WheelEvent) || event.ctrlKey || event.metaKey) return;
      const horizontal = Math.abs(event.deltaX) >= Math.abs(event.deltaY);
      if (horizontal && event.target instanceof Node && el.contains(event.target)) {
        stop();
        return; // Native trackpad and touch scrolling rebase via onScroll.
      }
      const delta = horizontal ? event.deltaX : event.deltaY;
      if (!delta || el.scrollWidth <= el.clientWidth) return;
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1;
      if (event.cancelable) event.preventDefault();
      move.current(delta * unit);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(first);
    screen.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", stop);
    el.addEventListener("focusin", stop);
    el.addEventListener("touchstart", trackTouch, { passive: true });
    el.addEventListener("touchmove", trackTouch, { passive: true });
    el.addEventListener("touchend", releaseTouch);
    el.addEventListener("touchcancel", clearTouch);
    return () => {
      stop();
      clearTouch();
      observer.disconnect();
      screen.removeEventListener("wheel", wheel);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("focusin", stop);
      el.removeEventListener("touchstart", trackTouch);
      el.removeEventListener("touchmove", trackTouch);
      el.removeEventListener("touchend", releaseTouch);
      el.removeEventListener("touchcancel", clearTouch);
      move.current = () => {};
    };
  }, [cards.length, looping]);

  function onDown(e: PointerEvent<HTMLUListElement>) {
    pointer.current = e.pointerType;
    cancelClick.current = false;
    if (opening.current !== null) {
      window.clearTimeout(opening.current);
      opening.current = null;
      setRevealed(null);
    }
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { id: e.pointerId, start: e.clientX, last: e.clientX, moved: false };
  }
  function onMove(e: PointerEvent<HTMLUListElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // Antes de capturar el puntero se puede soltar el botón fuera de la galería.
    if (!(e.buttons & 1)) return onEnd(e);
    if (Math.abs(e.clientX - d.start) < 6 && !d.moved) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "true";
    }
    move.current(d.last - e.clientX, true);
    d.last = e.clientX;
  }
  function onEnd(e: PointerEvent<HTMLUListElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    cancelClick.current = d.moved;
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
  }
  function onKey(e: KeyboardEvent<HTMLUListElement>) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const el = e.currentTarget;
    const current = e.target;
    if (!(current instanceof HTMLAnchorElement)) return;
    // Las copias permiten el bucle visual, pero el foco recorre sólo los originales.
    const links = Array.from(
      el.querySelectorAll<HTMLAnchorElement>("li:not([data-vp-copy]) > a"),
    );
    const index = links.findIndex((link) => link.href === current.href);
    if (index === -1) return;
    e.preventDefault();
    const step = e.key === "ArrowLeft" ? -1 : 1;
    const next = links[(index + step + links.length) % links.length];
    const railLeft = el.getBoundingClientRect().left;
    const offset = Math.max(0, current.getBoundingClientRect().left - railLeft);
    const bounds = next.getBoundingClientRect();
    next.focus({ preventScroll: true });
    el.scrollLeft +=
      bounds.left - railLeft - Math.min(offset, el.clientWidth - bounds.width);
  }
  function revealOnTap(event: MouseEvent<HTMLAnchorElement>, card: Card) {
    if (
      event.defaultPrevented ||
      event.detail === 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    if (
      pointer.current !== "touch" &&
      (!matchMedia("(hover: none)").matches || pointer.current === "mouse")
    )
      return;
    event.preventDefault();
    if (opening.current !== null) window.clearTimeout(opening.current);
    setRevealed(card.slug);
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 150 : 540;
    opening.current = window.setTimeout(() => {
      opening.current = null;
      router.push(card.href);
    }, delay);
  }
  const strips = looping ? [-1, 0, 1] : [0];
  return (
    <div className="vp-gallery">
      <ul
        ref={rail}
        id="vp-project-rail"
        className="vp-rail"
        tabIndex={-1}
        aria-label={label}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onKeyDown={onKey}
        onClickCapture={(e) => {
          if (cancelClick.current && e.detail > 0) {
            e.preventDefault();
            cancelClick.current = false;
          }
        }}
      >
        {strips.flatMap((copy) =>
          cards.map((card, i) => (
            <li
              key={`${copy}:${card.slug}`}
              aria-hidden={copy !== 0 || undefined}
              data-vp-copy={copy !== 0 ? copy : undefined}
              data-vp-entry={copy === 0 && i === 0 ? "first" : undefined}
              style={{ "--vp-card-index": i } as CSSProperties}
            >
              <Link
                href={card.href}
                draggable={false}
                tabIndex={copy !== 0 ? -1 : undefined}
                data-vp-touch-color={
                  touchedHref === card.href || revealed === card.slug || undefined
                }
                onClick={(event) => revealOnTap(event, card)}
              >
                <div
                  className="vp-project-cover"
                  style={
                    {
                      "--vp-cover-surface": card.cover.surface,
                      "--vp-cover-position": card.cover.position,
                    } as CSSProperties
                  }
                >
                  <div className="vp-project-cover-art">
                    <Image
                      src={card.cover.src}
                      width={card.cover.width}
                      height={card.cover.height}
                      unoptimized
                      alt=""
                      draggable={false}
                      priority={copy === 0 && i < 2}
                    />
                  </div>
                  <span
                    className="vp-project-cover-title"
                    data-long={card.name.length >= 24 || undefined}
                  >
                    {card.name}
                  </span>
                </div>
              </Link>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
