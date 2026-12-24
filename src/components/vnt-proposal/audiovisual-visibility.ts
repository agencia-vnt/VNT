const readingTime = 10_000;

/** Start once playback is available, independently of subsequent clip changes. */
export function startAutoHide(
  stage: HTMLElement,
  panel: HTMLElement,
  entranceRemaining: number,
  setHidden: (hidden: boolean) => void,
) {
  const page = stage.ownerDocument;
  const controller = new AbortController();
  const { signal } = controller;
  let timer: ReturnType<typeof setTimeout>;
  const cancel = () => clearTimeout(timer);

  function schedule(delay: number) {
    cancel();
    if (page.hidden) return;
    timer = setTimeout(() => {
      if (!page.hidden && !panel.matches(":focus-within")) setHidden(true);
    }, delay);
  }

  const extend = () => schedule(readingTime * 2);
  const reveal = () => {
    setHidden(false);
    extend();
  };

  schedule(readingTime + Math.max(0, entranceRemaining));
  stage.addEventListener("pointerdown", cancel, { signal });
  stage.addEventListener("pointerup", extend, { signal });
  stage.addEventListener("pointercancel", extend, { signal });
  // Wait for the click so the same gesture cannot hit a newly revealed link.
  stage.addEventListener("click", reveal, { signal });
  panel.addEventListener("scroll", extend, { signal });
  panel.addEventListener(
    "focusin",
    () => {
      cancel();
      setHidden(false);
    },
    { signal },
  );
  panel.addEventListener("focusout", extend, { signal });
  page.addEventListener("visibilitychange", reveal, { signal });

  return () => {
    controller.abort();
    cancel();
  };
}
