"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { buttonStyles } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProjectPreview } from "@/lib/project-previews";
import { cn } from "@/lib/utils";

type Device = "desktop" | "mobile";

const mobileQuery = "(max-width: 767px)";
const styledScrollbarOrigins = new Set([
  "https://akdemiaautoescuela.vercel.app",
  "https://elfaraoncatering.com.ar",
]);

function subscribeToViewport(onChange: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getMobileViewport() {
  return window.matchMedia(mobileQuery).matches;
}

function subscribeToWindowSize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function getWindowHeight() {
  return window.innerHeight;
}

function defaultWindowHeight() {
  return 844;
}

function subscribeToOrigin() {
  return () => {};
}

function getAuthorizedOrigin() {
  return window.location.origin === "https://vntagencia.com";
}

function serverSnapshot() {
  return false;
}

export function ProjectWebPreview({
  preview,
  client,
  labels,
}: {
  preview: ProjectPreview;
  client: string;
  labels: Dictionary["work"]["preview"];
}) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const screenId = useId();
  const isMobile = useSyncExternalStore(
    subscribeToViewport,
    getMobileViewport,
    serverSnapshot,
  );
  const authorized = useSyncExternalStore(
    subscribeToOrigin,
    getAuthorizedOrigin,
    serverSnapshot,
  );
  const windowHeight = useSyncExternalStore(
    subscribeToWindowSize,
    getWindowHeight,
    defaultWindowHeight,
  );
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(0);
  const device = selectedDevice ?? (isMobile ? "mobile" : "desktop");
  const current = preview[device];
  // Give the embedded page a native viewport whenever there is room.
  // Scale only when explicitly viewing desktop on a narrow screen.
  const width =
    device === "desktop"
      ? Math.max(availableWidth, isMobile ? 1100 : 1)
      : Math.min(availableWidth || 430, 430);
  const height =
    device === "desktop"
      ? Math.max(540, Math.round(width * 0.625))
      : isMobile
        ? Math.min(844, Math.max(600, windowHeight - 125))
        : 844;
  const scale = Math.min(availableWidth / width, 1);
  const live = authorized && nearViewport && availableWidth > 0;
  const deviceLabel = device === "desktop" ? labels.desktop : labels.mobile;
  const frameTitle = `${client} / ${deviceLabel}`;

  useEffect(() => {
    const element = section.current;
    if (!authorized || !element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [authorized]);

  useEffect(() => {
    const element = viewport.current;
    if (!authorized || !element) return;

    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [authorized]);

  return (
    <section
      ref={section}
      aria-labelledby={titleId}
      className="scroll-mt-24"
      data-project-preview
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 id={titleId} className="text-h3">
          {labels.title}
        </h2>
        {authorized ? (
          <fieldset aria-label={labels.device} className="flex gap-2">
            {(["desktop", "mobile"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={device === item}
                aria-controls={screenId}
                onClick={() => setSelectedDevice(item)}
                className={cn(
                  "min-h-12 rounded-full border px-4 text-label transition-colors",
                  device === item
                    ? "border-lima bg-lima text-ink"
                    : "border-line text-muted hover:border-lima hover:text-blanco",
                )}
              >
                {labels[item]}
              </button>
            ))}
          </fieldset>
        ) : null}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <a
          href={current.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles("ghost")}
        >
          {labels.openSite} <span aria-hidden="true">↗</span>
        </a>
      </div>

      {authorized ? (
        <div className="max-md:-mx-4 rounded-2xl border border-line bg-ink-elev p-1 md:p-4">
          <div
            ref={viewport}
            id={screenId}
            className={cn(
              "relative mx-auto w-full overflow-hidden rounded-lg bg-ink",
              device === "mobile" && "max-w-[430px]",
            )}
            style={{ aspectRatio: `${width} / ${height}` }}
          >
            {live ? (
              <iframe
                key={`${device}-${current.url}`}
                title={frameTitle}
                src={current.url}
                onLoad={(event) => {
                  const origin = new URL(current.url).origin;
                  if (styledScrollbarOrigins.has(origin)) {
                    event.currentTarget.contentWindow?.postMessage(
                      "vnt:preview:discreet-scrollbar",
                      origin,
                    );
                  }
                }}
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                referrerPolicy="no-referrer"
                className="absolute left-0 top-0 origin-top-left border-0"
                style={{
                  width,
                  height,
                  transform: scale < 1 ? `scale(${scale})` : undefined,
                }}
              />
            ) : null}
          </div>
        </div>
      ) : (
        <p className="text-body-s text-muted">{labels.externalOnly}</p>
      )}
    </section>
  );
}
