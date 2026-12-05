"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProjectPreview } from "@/lib/project-previews";
import { usePreviewGutter } from "./use-preview-gutter";

const dimensions = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 760 },
};
const discreetScrollbarOrigins = new Set([
  "https://akdemiaautoescuela.vercel.app",
  "https://elfaraoncatering.com.ar",
]);

function subscribe() {
  return () => {};
}
function onApprovedOrigin() {
  return (
    window.self === window.top && window.location.origin === "https://vntagencia.com"
  );
}
function serverOrigin() {
  return false;
}

export function CaseWebView({
  slug,
  client,
  preview,
  labels,
  description,
}: {
  slug: string;
  client: string;
  preview: ProjectPreview;
  labels: Dictionary["work"]["preview"];
  description: string;
}) {
  const live = useSyncExternalStore(subscribe, onApprovedOrigin, serverOrigin);
  return (
    <section className="vp-case-web vp-case-grid" aria-labelledby="vp-web-view-title">
      <div className="vp-case-web-copy">
        <h2 id="vp-web-view-title">{labels.title}</h2>
        <p>{description}</p>
      </div>
      <div className="vp-case-screen-deck">
        {(["desktop", "mobile"] as const).map((device) => {
          const url = preview[device].url;
          const title = `${client} · ${labels[device]}`;
          return (
            <figure className={`vp-case-screen vp-case-screen-${device}`} key={device}>
              <figcaption>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${labels.openSite} · ${title}`}
                >
                  {labels[device]} <span aria-hidden="true">↗</span>
                </a>
              </figcaption>
              {live ? (
                <LiveScreen url={url} title={title} device={device} />
              ) : (
                <a
                  className="vp-case-viewport"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${labels.openSite} · ${title}`}
                >
                  <Image
                    src={`/vista-vnt/casos/${slug}-${device}.webp`}
                    alt={title}
                    width={device === "desktop" ? 1600 : 780}
                    height={device === "desktop" ? 1000 : 1520}
                    unoptimized
                  />
                </a>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

function LiveScreen({
  url,
  title,
  device,
}: {
  url: string;
  title: string;
  device: keyof typeof dimensions;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const size = dimensions[device];
  const gutter = usePreviewGutter(url);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  return (
    <div className="vp-case-viewport" ref={viewport}>
      {width ? (
        <iframe
          src={url}
          title={title}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          style={{
            width: size.width + gutter,
            height: size.height,
            transform: `scale(${width / size.width})`,
          }}
          onLoad={(event) => {
            const origin = new URL(url).origin;
            if (discreetScrollbarOrigins.has(origin)) {
              event.currentTarget.contentWindow?.postMessage(
                "vnt:preview:discreet-scrollbar",
                origin,
              );
            }
          }}
        />
      ) : null}
    </div>
  );
}
