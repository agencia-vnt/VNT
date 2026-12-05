"use client";

import Image from "next/image";
import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Locale } from "@/i18n/config";
import type { ProjectPreview } from "@/lib/project-previews";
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

const argenStoryPhotos = [
  {
    src: "/projects/argenpel/planta.jpg",
    alt: { es: "Área de producción de Argen Pel", en: "Argen Pel’s production floor" },
  },
  {
    src: "/projects/argenpel/catalogo.jpg",
    alt: {
      es: "Rollos de papel y bobinas de distintas líneas de Argen Pel",
      en: "Paper rolls from different Argen Pel product lines",
    },
  },
] as const;

const copy = {
  es: {
    heading: "Sitio web",
    product: "La herramienta",
    landing: "Landing",
    menu: "Menú digital",
    desktop: "Escritorio",
    mobile: "Celular",
    editor: "Editor",
    output: "Propuesta",
    live: "Sitio en vivo",
    private: "Uso interno · Datos de ejemplo",
    open: "Abrir sitio real",
    contact: "Contacto",
    web: "Sitio",
    readOnly: "Vista de solo lectura. Para enviar una consulta, abrí el sitio real.",
    openContact: "Abrir contacto en el sitio real",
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
    editor: "Editor",
    output: "Quote",
    live: "Live site",
    private: "Internal tool · Sample data",
    open: "Open live site",
    contact: "Contact",
    web: "Website",
    readOnly: "Read-only preview. Open the live site to send an inquiry.",
    openContact: "Open contact on the live site",
    brief: "The brief",
    solution: "How we solved it",
    tools: "Tools and technologies",
  },
} as const;

export function ProjectWebsiteCase({
  slug,
  client,
  locale,
  preview,
  story,
  stack,
  tools,
}: {
  slug: string;
  client: string;
  locale: Locale;
  preview?: ProjectPreview;
  story: { brief: string; solution: string };
  stack: string[];
  tools: Array<{ name: string; description: string }>;
}) {
  const labels = copy[locale];
  const faraon = slug === "el-faraon-catering";
  const internal = !preview;
  const argen = slug === "argenpel";
  const [selection, setSelection] = useState<0 | 1 | null>(null);
  const [showContact, setShowContact] = useState(false);
  const contact = preview?.contact;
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
  const selected = selection ?? (mobile && !internal && !faraon ? 1 : 0);
  const screenLabels = internal
    ? [labels.editor, labels.output]
    : faraon
      ? [labels.landing, labels.menu]
      : [labels.desktop, labels.mobile];
  const external = selected === 0 ? preview?.desktop.url : preview?.mobile.url;
  const url = localArgen ? argenLocalFrame : live && !contact ? external : null;
  const gutter = usePreviewGutter(url);
  const contactScreen = showContact
    ? selected === 0
      ? contact?.desktop
      : contact?.mobile
    : undefined;
  const screen = internal
    ? selected === 0
      ? { src: "/projects/luquisound-cotizador/mobile.webp", width: 390, height: 844 }
      : { src: "/projects/luquisound-cotizador/output.webp", width: 1080, height: 1401 }
    : faraon && selected === 0
      ? { src: "/vista-vnt/casos/faraon-tour-inicio.webp", width: 1920, height: 1080 }
      : {
          src: `/vista-vnt/casos/${slug}-${selected ? "mobile" : "desktop"}.webp`,
          width: selected ? 780 : 1600,
          height: selected ? 1520 : 1000,
        };
  const compact = selected === 1 || (faraon && mobile);
  const size = compact
    ? { width: 390, height: faraon ? 720 : 760 }
    : { width: 1280, height: faraon || argen ? 720 : 800 };
  const aspect =
    url || contactScreen ? size.width / size.height : screen.width / screen.height;
  const viewLabel = screenLabels[selected];

  useEffect(() => {
    if (!frame.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setDisplayWidth(entry.contentRect.width),
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className="vp-project-website"
      data-fit-grid={argen ? "" : undefined}
      aria-labelledby="vp-project-website-title"
    >
      <div className="vp-case-grid vp-project-website-head">
        <h2 id="vp-project-website-title">
          {internal ? labels.product : labels.heading}
        </h2>
        <div className="vp-project-website-controls">
          {contact ? (
            <fieldset className="vp-project-website-tabs">
              <legend className="sr-only">
                {locale === "es" ? "Sección del sitio" : "Website section"}
              </legend>
              <button
                type="button"
                onClick={() => setShowContact(false)}
                aria-pressed={!showContact}
              >
                {labels.web}
              </button>
              <button
                type="button"
                onClick={() => setShowContact(true)}
                aria-pressed={showContact}
              >
                {labels.contact}
              </button>
            </fieldset>
          ) : null}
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
          ref={frame}
          style={{ "--vp-faraon-aspect": aspect } as CSSProperties}
        >
          {contactScreen ? (
            <section
              className="vp-project-contact-capture"
              key={contactScreen.src}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: the long screenshot scrolls with the keyboard.
              tabIndex={0}
              aria-label={labels.readOnly}
            >
              <Image
                src={contactScreen.src}
                width={contactScreen.width}
                height={contactScreen.height}
                alt={`${client} · ${labels.contact} · ${viewLabel}`}
                unoptimized
              />
            </section>
          ) : url && displayWidth ? (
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
          ) : (
            <a
              href={external ?? screen.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={external ? labels.open : viewLabel}
            >
              <Image
                src={screen.src}
                width={screen.width}
                height={screen.height}
                alt={`${client} · ${viewLabel}`}
                unoptimized
              />
            </a>
          )}
        </div>
      </div>
      <div className="vp-case-grid vp-project-website-links">
        {contactScreen ? (
          <p>{labels.readOnly}</p>
        ) : internal || url ? (
          <p>{internal ? labels.private : localArgen ? null : labels.live}</p>
        ) : null}
        {external ? (
          <a
            href={contactScreen && contact ? contact.url : external}
            target="_blank"
            rel="noopener noreferrer"
          >
            {contactScreen ? labels.openContact : labels.open}{" "}
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
      <div className="vp-project-website-story">
        {[
          [labels.brief, story.brief],
          [labels.solution, story.solution],
        ].map(([heading, text], index) => {
          const photo = argen ? argenStoryPhotos[index] : null;
          return photo ? (
            <div
              className="vp-case-grid vp-project-website-story-row vp-project-story-with-photo"
              key={heading}
            >
              <Image
                src={photo.src}
                width={1600}
                height={956}
                sizes="(max-width: 800px) 92vw, (max-width: 1500px) 37vw, 550px"
                alt={photo.alt[locale]}
              />
              <div>
                <h3>{heading}</h3>
                <p>{text}</p>
              </div>
            </div>
          ) : (
            <div className="vp-case-grid vp-project-website-story-row" key={heading}>
              <h3>{heading}</h3>
              <p>{text}</p>
            </div>
          );
        })}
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
