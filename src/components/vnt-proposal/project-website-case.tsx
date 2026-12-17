"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getProjectViewport, type ProjectPreview } from "@/lib/project-previews";
import { ProjectCaptureViewer } from "./project-capture-viewer";
import type { CaseText } from "./project-case-copy";
import type { DemoScreen } from "./project-case-demos";
import { usePreviewGutter } from "./use-preview-gutter";

const liveOrigin = "https://vntagencia.com";
// The loopback fixture runs the real Argen Pel app with a read-only contact form.
const argenLocalFrame = "http://127.0.0.1:4267";
const argenLocalHost = "http://127.0.0.1:4259";
const mobileQuery = "(max-width: 650px)";
function subscribe() {
  return () => {};
}
function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const copy = {
  es: {
    heading: "Sitio web",
    product: "La herramienta",
    landing: "Landing",
    menu: "Menú digital",
    desktop: "Escritorio",
    mobile: "Celular",
    live: "Sitio en vivo",
    private: "Uso interno · Datos de ejemplo",
    open: "Abrir sitio real",
    enlarge: "Ampliar captura",
    brief: "El pedido",
    solution: "Cómo lo resolvimos",
    tools: "Herramientas y tecnologías",
  },
  en: {
    heading: "Website",
    product: "The tool",
    landing: "Landing page",
    menu: "Digital menu",
    desktop: "Desktop",
    mobile: "Mobile",
    live: "Live site",
    private: "Internal tool · Sample data",
    open: "Open live site",
    enlarge: "Enlarge screenshot",
    brief: "The brief",
    solution: "How we solved it",
    tools: "Tools and technologies",
  },
} as const;

function getFallbackScreen(slug: string, selected: 0 | 1, compact: boolean) {
  if (slug === "aleatur") {
    const page = selected === 0 ? "home" : "catalog";
    const device = compact ? "mobile" : "desktop";
    return {
      src: `/vista-vnt/casos/aleatur-${page}-${device}.webp`,
      ...getProjectViewport(slug, compact),
    };
  }
  if (slug === "el-faraon-catering" && selected === 0) {
    return { src: "/vista-vnt/casos/faraon-tour-inicio.webp", width: 1920, height: 1080 };
  }
  return {
    src: `/vista-vnt/casos/${slug}-${selected ? "mobile" : "desktop"}.webp`,
    width: selected ? 780 : 1600,
    height: selected ? 1520 : 1000,
  };
}

export function ProjectWebsiteCase({
  slug,
  client,
  locale,
  preview,
  demo,
  storefront,
  story,
  stack,
  tools,
}: {
  slug: string;
  client: string;
  locale: Locale;
  preview?: ProjectPreview;
  demo?: DemoScreen[];
  storefront?: Dictionary["work"]["preview"]["storefront"];
  story: CaseText;
  stack: string[];
  tools: Array<{ name: string; description: string }>;
}) {
  const labels = copy[locale];
  const faraon = slug === "el-faraon-catering";
  const argen = slug === "argenpel";
  const [selection, setSelection] = useState<0 | 1 | null>(null);
  const [viewerStart, setViewerStart] = useState<0 | 1 | null>(null);
  const [displayWidth, setDisplayWidth] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const live = useSyncExternalStore(
    subscribe,
    () =>
      window.location.origin === liveOrigin &&
      (window.self === window.top || slug === "argenpel"),
    () => false,
  );
  const localArgen = useSyncExternalStore(
    subscribe,
    () =>
      process.env.NODE_ENV === "development" &&
      process.env.NEXT_PUBLIC_ARGEN_LOCAL_PREVIEW === "1" &&
      argen &&
      window.location.origin === argenLocalHost,
    () => false,
  );
  const mobile = useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(mobileQuery).matches,
    () => false,
  );
  const selected = selection ?? (mobile && !demo && !faraon && !storefront ? 1 : 0);
  const demoScreen = demo?.[selected];
  const screenLabels = storefront
    ? [storefront.home, storefront.catalog]
    : demo
      ? demo.map((screen) => screen.label)
      : faraon
        ? [labels.landing, labels.menu]
        : [labels.desktop, labels.mobile];
  const external = selected === 0 ? preview?.desktop.url : preview?.mobile.url;
  const url = localArgen ? argenLocalFrame : live ? external : null;
  const gutter = usePreviewGutter(localArgen ? null : url);
  const compact = storefront ? mobile : selected === 1 || (faraon && mobile);
  const screen = demoScreen ?? getFallbackScreen(slug, selected, compact);
  const size = getProjectViewport(slug, compact);
  const aspect = url ? size.width / size.height : screen.width / screen.height;
  const viewLabel = screenLabels[selected];
  const viewerScreens = demoScreen?.captureWidth ? demo : undefined;
  const screenshot = (
    <Image
      src={screen.src}
      width={screen.width}
      height={screen.height}
      alt={demoScreen?.alt ?? `${client} · ${viewLabel}`}
      unoptimized
    />
  );

  function openViewer(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true });
    setViewerStart(selected);
  }

  useEffect(() => {
    if (!frame.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setDisplayWidth(entry.contentRect.width),
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="vp-project-website" aria-labelledby="vp-project-website-title">
      <div className="vp-case-grid vp-project-website-head">
        <h2 id="vp-project-website-title">{demo ? labels.product : labels.heading}</h2>
        <div className="vp-project-website-controls">
          <fieldset className="vp-project-website-tabs">
            <legend className="sr-only">
              {locale === "es" ? "Cambiar vista" : "Change view"}
            </legend>
            {([0, 1] as const).map((index) => (
              <button
                type="button"
                key={index}
                aria-pressed={selected === index}
                onClick={() => setSelection(index)}
              >
                {screenLabels[index]}
              </button>
            ))}
          </fieldset>
        </div>
      </div>
      <div className="vp-project-website-stage">
        <div
          className="vp-project-website-screen"
          data-full-capture={demoScreen?.captureWidth ? true : undefined}
          ref={frame}
          style={
            {
              "--vp-faraon-aspect": aspect,
              maxWidth: demoScreen?.captureWidth,
            } as CSSProperties
          }
        >
          {url && displayWidth ? (
            <iframe
              src={url}
              title={`${client} · ${viewLabel}`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              onLoad={(event) => {
                if (live) {
                  event.currentTarget.contentWindow?.postMessage(
                    "vnt:preview:discreet-scrollbar",
                    new URL(url).origin,
                  );
                }
              }}
              style={{
                width: size.width + gutter,
                height: size.height,
                transform: `scale(${displayWidth / size.width})`,
              }}
            />
          ) : viewerScreens ? (
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${labels.enlarge} · ${viewLabel}`}
              onClick={openViewer}
            >
              {screenshot}
            </button>
          ) : (
            <a
              href={external ?? screen.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={external ? labels.open : undefined}
            >
              {screenshot}
            </a>
          )}
        </div>
      </div>
      <div className="vp-case-grid vp-project-website-links">
        {demo || url ? (
          <p>{demo ? labels.private : localArgen ? null : labels.live}</p>
        ) : null}
        {viewerScreens ? (
          <button type="button" aria-haspopup="dialog" onClick={openViewer}>
            {labels.enlarge}
          </button>
        ) : external ? (
          <a href={external} target="_blank" rel="noopener noreferrer">
            {labels.open} <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
      {viewerStart !== null && viewerScreens && (
        <ProjectCaptureViewer
          screens={viewerScreens}
          initialIndex={viewerStart}
          locale={locale}
          onClose={() => setViewerStart(null)}
        />
      )}
      <div className="vp-project-website-story">
        {[
          [labels.brief, story.brief],
          [labels.solution, story.solution, story.solutionDetail],
        ].map(([heading, text, detail]) => (
          <div className="vp-case-grid vp-project-website-story-row" key={heading}>
            <h3>{heading}</h3>
            <p>{text}</p>
            {detail && <p>{detail}</p>}
          </div>
        ))}
        {stack.length || tools.length ? (
          <div className="vp-case-grid vp-project-website-story-row vp-project-website-tools">
            <h3>{labels.tools}</h3>
            <div className="vp-project-website-tool-content">
              {stack.length ? (
                <ul
                  className="vp-project-website-stack"
                  aria-label={locale === "es" ? "Tecnologías" : "Technologies"}
                >
                  {stack.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              ) : null}
              {tools.length ? (
                <dl className="vp-project-website-tool-notes">
                  {tools.map(({ name, description }) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{description}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
