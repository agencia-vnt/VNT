"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { buttonStyles } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProjectPreview } from "@/lib/project-previews";
import { cn } from "@/lib/utils";

type Device = "desktop" | "mobile";
type Mode = "auto" | "live" | "capture";

const mobileQuery = "(max-width: 767px)";

function subscribeToViewport(onChange: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getMobileViewport() {
  return window.matchMedia(mobileQuery).matches;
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
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [mode, setMode] = useState<Mode>("auto");
  const [nearViewport, setNearViewport] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(0);
  const device = selectedDevice ?? (isMobile ? "mobile" : "desktop");
  const current = preview[device];
  const width = device === "desktop" ? 1440 : 390;
  const height = device === "desktop" ? 900 : 844;
  const scale = Math.min(availableWidth / width, 1);
  const live =
    authorized && (mode === "live" || (mode === "auto" && nearViewport && !isMobile));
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
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} aria-labelledby={titleId} data-project-preview>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 id={titleId} className="text-h3">
          {labels.title}
        </h2>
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
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        {authorized ? (
          <button
            type="button"
            aria-controls={screenId}
            onClick={() => setMode(live ? "capture" : "live")}
            className={buttonStyles("secondary")}
          >
            {live ? labels.showCapture : labels.explore}
          </button>
        ) : null}
        <a
          href={current.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles("ghost")}
        >
          {labels.openSite} <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="rounded-2xl border border-line bg-ink-elev p-3 md:p-5">
        <div
          ref={viewport}
          id={screenId}
          className={cn(
            "relative mx-auto w-full overflow-hidden rounded-lg bg-ink",
            device === "mobile" && "max-w-sm",
          )}
          style={{ aspectRatio: `${width} / ${height}` }}
        >
          {live ? (
            <iframe
              key={`${device}-${current.url}`}
              title={frameTitle}
              src={current.url}
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{
                width,
                height,
                transform: `scale(${scale})`,
                visibility: scale > 0 ? "visible" : "hidden",
              }}
            />
          ) : (
            <Image
              src={current.image}
              alt={frameTitle}
              fill
              sizes={device === "mobile" ? "384px" : "(min-width: 1440px) 1280px, 100vw"}
              className="object-cover object-top"
            />
          )}
        </div>
      </div>
    </section>
  );
}
