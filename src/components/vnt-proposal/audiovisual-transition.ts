export const categories = ["automotriz", "producto"] as const;
export type Category = (typeof categories)[number];

type ConnectionPreferences = {
  saveData?: boolean;
  effectiveType?: string;
};

export function allowPosterPreview(connection?: ConnectionPreferences) {
  return !connection?.saveData && !connection?.effectiveType?.includes("2g");
}

export function mediaPreferences(
  reducedMotion: boolean,
  connection?: ConnectionPreferences,
) {
  return {
    autoplay: !reducedMotion && !connection?.saveData,
    preview: allowPosterPreview(connection),
  };
}

export type CategoryPlayback = "pending" | "playing" | "unavailable";

export function categoryVisual({
  posterReady,
  postersFailed,
  playback,
  timedOut,
}: {
  posterReady: boolean;
  postersFailed: boolean;
  playback: CategoryPlayback;
  timedOut: boolean;
}) {
  if (posterReady || playback === "playing") return "media";
  if (timedOut || (postersFailed && playback === "unavailable")) return "fallback";
  return "pending";
}

export function startCategoryTimeout(onTimeout: () => void) {
  const timer = setTimeout(onTimeout, 6000);
  return () => clearTimeout(timer);
}

/** Retain the outgoing image until the new layer has actually been painted. */
export function afterLayerPaint(layer: HTMLElement, release: () => void) {
  let cancelled = false;
  let frame = requestAnimationFrame(() => {
    const transitions = layer.getAnimations().map((animation) => animation.finished);
    // With reduced motion there is no transition, but the image still needs a paint.
    Promise.allSettled(transitions).then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(release);
    });
  });

  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
  };
}
