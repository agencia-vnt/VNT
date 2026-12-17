"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { CategoryVideo } from "./audiovisual-client";
import { startAutoHide } from "./audiovisual-visibility";

const entranceTime = 630 + 135; // Last vp-page-piece-in, including its delay.
const phoneQuery =
  "(pointer: coarse) and (orientation: portrait) and (max-width: 600px), " +
  "(pointer: coarse) and (orientation: landscape) and (max-height: 500px) and (max-width: 960px)";

export function AudiovisualStage({
  category,
  title,
  header,
  locale,
  children,
}: {
  category: "automotriz" | "producto";
  title: string;
  header: ReactNode;
  locale: Locale;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const entered = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [phone, setPhone] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hidden, setHidden] = useState(false);
  const automatic = phone && playing && !pinned;

  useEffect(() => {
    entered.current = performance.now() + entranceTime;
    const media = window.matchMedia(phoneQuery);
    const update = () => setPhone(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const root = stage.current;
    const content = panel.current;
    if (!root || !content) return;
    if (!automatic) {
      setHidden(false);
      if (pinned) content.querySelector("a")?.focus({ preventScroll: true });
      return;
    }

    return startAutoHide(root, content, entered.current - performance.now(), setHidden);
  }, [automatic, pinned]);

  return (
    <div className="vnt-proposal av-shell av-stage" ref={stage}>
      {automatic && (
        <button
          className="av-reveal"
          data-cover={hidden}
          type="button"
          onClick={(event) => {
            // Keyboard and assistive activation keep navigation available.
            if (event.detail === 0) setPinned(true);
          }}
        >
          {locale === "es"
            ? "Mostrar y mantener el contenido visible"
            : "Show and keep content visible"}
        </button>
      )}
      <div className="av-stage-ui" ref={panel} inert={automatic && hidden}>
        {header}
        <section className="av-category-grid vp-bound">
          <div className="av-category-copy">{children}</div>
          <div className="av-category-player" data-vp-page-piece="arrived">
            <CategoryVideo
              category={category}
              title={title}
              onPlaybackChange={setPlaying}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
