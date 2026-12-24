"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useEmbeddedView } from "./use-embedded-view";

export function ContactScreen({
  es,
  email,
  children,
}: {
  es: boolean;
  email: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const embedded = useEmbeddedView();
  const focusPending = useRef(false);
  const gesture = useRef({ delta: 0, time: 0 });
  const touch = useRef<{ x: number; y: number; canReturn: boolean } | null>(null);
  const start = useRef<HTMLButtonElement>(null);
  const pane = useRef<HTMLElement>(null);

  function changeStage(next: boolean) {
    focusPending.current = true;
    gesture.current.delta = 0;
    setOpen(next);
  }

  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    if (open) {
      if (pane.current) pane.current.scrollTop = 0;
      pane.current?.focus({ preventScroll: true });
    } else start.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const el = pane.current;
    if (!open || !el) return;
    const preserveReturnGesture = (event: TouchEvent) => {
      const origin = touch.current;
      const point = event.touches[0];
      if (!origin?.canReturn || !point || event.touches.length !== 1) return;
      const travel = point.clientY - origin.y;
      if (travel > 6 && travel > Math.abs(point.clientX - origin.x) && event.cancelable) {
        event.preventDefault();
      }
    };
    el.addEventListener("touchmove", preserveReturnGesture, { passive: false });
    return () => el.removeEventListener("touchmove", preserveReturnGesture);
  }, [open]);

  return (
    <main
      id="contenido"
      tabIndex={-1}
      aria-label={es ? "Contacto" : "Contact"}
      className="vp-bound vp-contact"
      data-open={open}
      onWheel={(event) => {
        const travel = open ? -event.deltaY : event.deltaY;
        if (
          event.ctrlKey ||
          travel <= 0 ||
          Math.abs(event.deltaX) > travel ||
          (open && (pane.current?.scrollTop ?? 0) > 2)
        ) {
          gesture.current.delta = 0;
          return;
        }
        const now = performance.now();
        if (now - gesture.current.time > 240) gesture.current.delta = 0;
        gesture.current.time = now;
        gesture.current.delta +=
          travel * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 160 : 1);
        if (gesture.current.delta >= (open ? 125 : 160)) changeStage(!open);
      }}
      onKeyDown={(event) => {
        if (!open) return;
        if (
          event.key === "Escape" ||
          (event.key === "PageUp" &&
            event.target === pane.current &&
            (pane.current?.scrollTop ?? 0) <= 2)
        ) {
          event.preventDefault();
          changeStage(false);
        }
      }}
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current =
          event.touches.length === 1
            ? {
                x: point.clientX,
                y: point.clientY,
                canReturn: open && (pane.current?.scrollTop ?? 0) <= 2,
              }
            : null;
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      onTouchEnd={(event) => {
        const origin = touch.current;
        touch.current = null;
        const point = event.changedTouches[0];
        if (!origin || !point || (open && !origin.canReturn)) return;
        const travel = open ? point.clientY - origin.y : origin.y - point.clientY;
        if (travel >= 75 && travel > Math.abs(origin.x - point.clientX))
          changeStage(!open);
      }}
    >
      <section className="vp-contact-intro" aria-hidden={open} inert={open}>
        <h1 className="vp-display">
          {es ? "Hablemos de" : "Let’s talk about"}
          <br />
          {es ? "tu proyecto." : "your project."}
        </h1>
        <div className="vp-contact-kicker">
          <p>
            {embedded
              ? es
                ? "Vista previa del formulario de contacto."
                : "Contact form preview."
              : es
                ? "Contanos qué necesitás y te escribimos."
                : "Tell us what you need and we’ll get in touch."}
          </p>
          <button
            ref={start}
            className="vp-compact vp-contact-interactive"
            type="button"
            aria-controls="formulario"
            onClick={() => changeStage(true)}
          >
            {embedded ? (es ? "Ver formulario" : "View form") : es ? "Empezar" : "Start"}{" "}
            <span aria-hidden="true">↓</span>
          </button>
          <noscript>
            <div className="vp-contact-fallback">
              <a
                className="vp-compact"
                href={`/${es ? "es" : "en"}/contacto/formulario`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {es ? "Empezar" : "Start"} <span aria-hidden="true">↗</span>
              </a>
              <p className="vp-alternative">
                {es ? "También podés escribirnos a" : "You can also write to"}{" "}
                <a href={`mailto:${email}`} data-contact-source="contact-page">
                  {email}
                </a>
              </p>
            </div>
          </noscript>
        </div>
      </section>
      <div
        className="vp-scroll-frame vp-contact-form-frame"
        aria-hidden={!open}
        inert={!open}
      >
        <section
          id="formulario"
          className="vp-scroll-pane"
          ref={pane}
          data-vp-scroll
          aria-label={es ? "Formulario de contacto" : "Contact form"}
          tabIndex={-1}
        >
          {children}
        </section>
      </div>
    </main>
  );
}
