import { locales } from "@/i18n/config";

const homePaths = ["/", ...locales.flatMap((locale) => [`/${locale}`, `/${locale}/`])];

// Se instala desde el HTML inicial para cubrir también los clics previos a
// la hidratación. Las únicas rutas interpoladas vienen de la lista de idiomas.
const embeddedNavigationScript = `(() => {
  if (window.self === window.top) return;
  const homePaths = ${JSON.stringify(homePaths)};

  document.addEventListener("click", (event) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;

    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download")) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || homePaths.includes(url.pathname)) return;

    link.target = "_blank";
    link.relList.add("noopener", "noreferrer");
  }, true);
})();`;

/** Abre los casos y el contacto fuera de la home incrustada en VALMA. */
export function EmbeddedNavigation() {
  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: script estático, sin datos del usuario, anterior a la hidratación
    <script dangerouslySetInnerHTML={{ __html: embeddedNavigationScript }} />
  );
}
