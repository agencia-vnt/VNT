const duration = 670;

function findNavMark() {
  return new Promise<HTMLImageElement | null>((resolve) => {
    function finish(mark: HTMLImageElement | null) {
      clearTimeout(timer);
      observer.disconnect();
      resolve(mark);
    }
    function locate() {
      const mark = document.querySelector<HTMLImageElement>(
        ".vnt-proposal .vp-nav-logo img",
      );
      if (mark?.getBoundingClientRect().width) finish(mark);
    }
    const observer = new MutationObserver(locate);
    const timer = window.setTimeout(() => finish(null), 900);
    observer.observe(document.body, { childList: true, subtree: true });
    locate();
  });
}

function pause(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function frame(rect: DOMRect) {
  return {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  };
}

export async function flyHomeMark(
  mark: HTMLImageElement,
  navigate: () => void,
  gallery: boolean,
) {
  const root = document.documentElement;
  const start = mark.getBoundingClientRect();
  const layer = document.createElement("div");
  const large = document.createElement("img");
  const compact = document.createElement("img");
  layer.className = "vp-brand-flight";
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, frame(start));
  large.src = mark.currentSrc || mark.src;
  compact.src = "/vista-vnt/vnt-logo.svg";
  compact.style.opacity = "0";
  layer.append(large, compact);
  document.body.append(layer);
  root.dataset.vpLogoFlight = "on";
  if (gallery) root.dataset.vpNavigation = "projects";

  try {
    const arriving = findNavMark();
    navigate();
    const navMark = await arriving;
    if (!navMark) return;
    const end = navMark.getBoundingClientRect();
    if (!end.width || !end.height) return;

    const options = { duration, fill: "forwards" } as const;
    const move = layer.animate([frame(start), frame(end)], {
      ...options,
      easing: "cubic-bezier(0.22, 0.68, 0.25, 1)",
    });
    const fadeLarge = large.animate(
      [
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: 0.3 },
        { opacity: 0, offset: 0.69 },
        { opacity: 0, offset: 1 },
      ],
      options,
    );
    const fadeCompact = compact.animate(
      [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: 0.34 },
        { opacity: 1, offset: 0.74 },
        { opacity: 1, offset: 1 },
      ],
      options,
    );
    await Promise.allSettled([move.finished, fadeLarge.finished, fadeCompact.finished]);
    if (gallery) {
      const page = navMark.closest<HTMLElement>(".vnt-proposal");
      if (page) page.dataset.vpBrandArrived = "true";
      delete root.dataset.vpNavigation;
      await pause(125);
    }
  } finally {
    delete root.dataset.vpLogoFlight;
    if (gallery) delete root.dataset.vpNavigation;
    layer.remove();
  }
}
