export const categories = ["automotriz", "producto"] as const;
export type Category = (typeof categories)[number];

export function allowPosterPreview(connection?: {
  saveData?: boolean;
  effectiveType?: string;
}) {
  return !connection?.saveData && !connection?.effectiveType?.includes("2g");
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
