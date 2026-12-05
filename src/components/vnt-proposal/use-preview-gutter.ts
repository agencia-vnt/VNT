"use client";

import { useEffect, useState } from "react";

const sitesWithDiscreetScrollbar = new Set([
  "https://argen-pel.com.ar",
  "https://akdemiaautoescuela.vercel.app",
  "https://elfaraoncatering.com.ar",
]);

/** Clip an unmanaged classic scrollbar without shrinking the intended breakpoint. */
export function usePreviewGutter(url: string | null | undefined) {
  const [gutter, setGutter] = useState(0);
  useEffect(() => {
    if (!url || sitesWithDiscreetScrollbar.has(new URL(url).origin)) {
      setGutter(0);
      return;
    }
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:absolute;visibility:hidden;width:100px;height:100px;overflow:scroll;scrollbar-width:auto;";
    document.body.append(probe);
    setGutter(probe.offsetWidth - probe.clientWidth);
    probe.remove();
  }, [url]);
  return gutter;
}
