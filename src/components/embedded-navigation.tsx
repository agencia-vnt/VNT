import { valmaPathPattern } from "@/lib/portfolio-framing.mjs";

// Se instala desde el HTML inicial para cubrir también los clics previos a
// la hidratación. El patrón es fijo y coincide con las cabeceras de VNT.
const embeddedNavigationScript = `(() => {
  if (window.self === window.top) return;
  const supported = new RegExp(${JSON.stringify(valmaPathPattern)});

  document.addEventListener("click", (event) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;

    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download")) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || supported.test(url.pathname)) return;

    link.target = "_blank";
    link.relList.add("noopener", "noreferrer");
  }, true);
})();`;

/** Conserva la navegación editorial y abre el contacto en otra pestaña. */
export function EmbeddedNavigation() {
  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: script estático, sin datos del usuario, anterior a la hidratación
    <script dangerouslySetInnerHTML={{ __html: embeddedNavigationScript }} />
  );
}
