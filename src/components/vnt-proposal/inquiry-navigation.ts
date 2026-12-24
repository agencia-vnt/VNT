type HistoryPosition = { navigation?: { currentEntry?: { index: number } } };

let pendingTraversal: ((event: PopStateEvent) => void) | undefined;

// Instalar antes que el router de Next. En Chromium, registrar la captura
// recién al editar el formulario permite que el router lo desmonte primero.
export function listenForHistory(page: Window) {
  const onPop = (event: PopStateEvent) => pendingTraversal?.(event);
  page.addEventListener("popstate", onPop, true);
  return () => page.removeEventListener("popstate", onPop, true);
}

function position(page: Window): number | undefined {
  const { navigation } = page as Window & HistoryPosition;
  return navigation?.currentEntry?.index ?? page.history.state?.vntPosition;
}

// Sin Navigation API, popstate no indica si se usó Atrás o Adelante.
// Numerar las rutas al abrirlas sin agregar entradas ni guardar el borrador.
export function markHistoryPosition(page: Window) {
  if (position(page) !== undefined) return;
  const { history } = page;
  history.replaceState({ ...history.state, vntPosition: history.length }, "");
}

/** Sólo se instala mientras hay una consulta sin enviar. No guarda datos del formulario. */
export function guardInquiry(page: Window, leave: string, changeLanguage: string) {
  const controller = new AbortController();
  const { signal } = controller;
  const currentPath = page.location.pathname;
  const index = position(page);

  function onClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
      "a[href]",
    );
    if (
      !link ||
      (link.target && link.target !== "_self") ||
      link.hasAttribute("download") ||
      link.origin !== page.location.origin ||
      link.pathname === currentPath
    )
      return;
    if (!page.confirm(link.hreflang ? changeLanguage : leave)) event.preventDefault();
  }

  function onPopState(event: PopStateEvent) {
    if (page.location.pathname === currentPath || page.confirm(leave)) return;
    event.stopImmediatePropagation();
    // popstate ya cambió la URL. Volver a la entrada anterior sin insertar
    // entradas ni copiar el contenido del formulario en el historial.
    const next = position(page);
    page.history.go(index !== undefined && next !== undefined ? index - next || 1 : 1);
  }

  function onUnload(event: BeforeUnloadEvent) {
    event.preventDefault();
    event.returnValue = true;
  }

  page.document.addEventListener("click", onClick, { capture: true, signal });
  pendingTraversal = onPopState;
  page.addEventListener("beforeunload", onUnload, { signal });
  return () => {
    if (pendingTraversal === onPopState) pendingTraversal = undefined;
    controller.abort();
  };
}
