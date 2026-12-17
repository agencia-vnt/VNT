"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { DemoScreen } from "./project-case-demos";

const copy = {
  es: {
    title: "Visor de capturas",
    switch: "Cambiar captura",
    zoom: "Ampliar",
    fit: "Ver completa",
    close: "Cerrar",
  },
  en: {
    title: "Screenshot viewer",
    switch: "Switch screenshot",
    zoom: "Zoom in",
    fit: "Fit to view",
    close: "Close",
  },
};

export function ProjectCaptureViewer({
  screens,
  initialIndex,
  locale,
  onClose,
}: {
  screens: DemoScreen[];
  initialIndex: number;
  locale: Locale;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const labels = copy[locale];
  const screen = screens[index];
  const zoomAction = zoomed ? labels.fit : labels.zoom;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function select(next: number) {
    if (next === index) return;
    setIndex(next);
    setZoomed(false);
    viewport.current?.scrollTo(0, 0);
  }

  return (
    <dialog
      ref={dialog}
      className="vp-capture-viewer"
      aria-label={labels.title}
      onClose={onClose}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" ? -1 : 1;
        select((index + step + screens.length) % screens.length);
      }}
    >
      <div className="vp-capture-viewer-body">
        <div className="vp-capture-toolbar">
          <fieldset className="vp-project-website-tabs">
            <legend className="sr-only">{labels.switch}</legend>
            {screens.map((item, i) => (
              <button
                type="button"
                key={item.src}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                {item.label}
              </button>
            ))}
          </fieldset>
          <div className="vp-capture-actions">
            <button type="button" onClick={() => setZoomed(!zoomed)}>
              {zoomAction}
            </button>
            <button type="button" onClick={() => dialog.current?.close()}>
              {labels.close} <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
        <div className="vp-capture-viewport" ref={viewport}>
          <button
            type="button"
            className="vp-capture-image"
            data-zoomed={zoomed}
            style={{ maxWidth: zoomed ? screen.width : undefined }}
            aria-label={`${zoomAction} · ${screen.label}`}
            onClick={() => setZoomed(!zoomed)}
          >
            <Image
              src={screen.src}
              alt={screen.alt}
              width={screen.width}
              height={screen.height}
              unoptimized
            />
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {screen.label}
        </span>
      </div>
    </dialog>
  );
}
