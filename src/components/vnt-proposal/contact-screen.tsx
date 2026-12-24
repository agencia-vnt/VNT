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
  const touch = useRef<{ x: number; y: number } | null>(null);
  const screen = useRef<HTMLElement>(null);
  const intro = useRef<HTMLElement>(null);
  const start = useRef<HTMLAnchorElement>(null);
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
    const el = open ? pane.current : screen.current;
    if (!el) return;
    const preserveStageGesture = (event: TouchEvent) => {
      const origin = touch.current;
      const point = event.touches[0];
      if (!origin || !point || event.touches.length !== 1) return;
      const travel = open ? point.clientY - origin.y : origin.y - point.clientY;
      // La inercia del desplazamiento nativo puede consumir el primer toque
      // después de cambiar de etapa. Sólo interceptar el gesto que usamos.
      if (travel > 6 && travel > Math.abs(point.clientX - origin.x) && event.cancelable) {
        event.preventDefault();
      }
    };
    el.addEventListener("touchmove", preserveStageGesture, { passive: false });
    return () => el.removeEventListener("touchmove", preserveStageGesture);
  }, [open]);

  return (
    <main
      ref={screen}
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
        const canChange = open
          ? (pane.current?.scrollTop ?? 0) <= 2
          : start.current &&
            intro.current &&
            start.current.getBoundingClientRect().bottom <=
              intro.current.getBoundingClientRect().bottom;
        touch.current =
          event.touches.length === 1 && canChange
            ? { x: point.clientX, y: point.clientY }
            : null;
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      onTouchEnd={(event) => {
        const origin = touch.current;
        touch.current = null;
        const point = event.changedTouches[0];
        if (!origin || !point) return;
        const travel = open ? point.clientY - origin.y : origin.y - point.clientY;
        if (travel >= 75 && travel > Math.abs(origin.x - point.clientX))
          changeStage(!open);
      }}
    >
      <section ref={intro} className="vp-contact-intro" aria-hidden={open} inert={open}>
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
          <div>
            <a
              ref={start}
              className="vp-compact vp-contact-start"
              href={`/${es ? "es" : "en"}/contacto/formulario`}
              target="_blank"
              rel="noopener noreferrer"
              aria-controls="formulario"
              onClick={(event) => {
                if (
                  event.defaultPrevented ||
                  event.button !== 0 ||
                  event.altKey ||
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey
                )
                  return;

                event.preventDefault();
                changeStage(true);
              }}
            >
              {embedded
                ? es
                  ? "Ver formulario"
                  : "View form"
                : es
                  ? "Empezar"
                  : "Start"}{" "}
              <span className="vp-contact-stage-arrow" aria-hidden="true">
                ↓
              </span>
              <noscript>
                <span aria-hidden="true">↗</span>
              </noscript>
            </a>
            <noscript>
              <p className="vp-alternative vp-contact-fallback">
                {es ? "También podés escribirnos a" : "You can also write to"}{" "}
                <a href={`mailto:${email}`} data-contact-source="contact-page">
                  {email}
                </a>
              </p>
            </noscript>
          </div>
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
