"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  type ReactNode,
  startTransition,
  useEffect,
  useOptimistic,
  useRef,
  useState,
} from "react";
import type { Locale } from "@/i18n/config";
import { CategoryVideo } from "./audiovisual-client";
import { type Category, categories } from "./audiovisual-transition";
import { startAutoHide } from "./audiovisual-visibility";
import { ProposalScreenLink } from "./screen-transition";

const entranceTime = 630 + 135; // Last vp-page-piece-in, including its delay.
const phoneQuery =
  "(pointer: coarse) and (orientation: portrait) and (max-width: 600px), " +
  "(pointer: coarse) and (orientation: landscape) and (max-height: 500px) and (max-width: 960px)";

export function AudiovisualStage({
  copy,
  clips,
  header,
  locale,
  children,
}: {
  copy: Record<Category, readonly [string, string, string]>;
  clips: Record<string, string>;
  header: ReactNode;
  locale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const { categoria: route } = useParams<{ categoria: Category }>();
  const [category, select] = useOptimistic(route);
  // Keep copy and media together, even if the requested category is still loading.
  const [displayed, setDisplayed] = useState(category);
  const [title, description, end] = copy[displayed];
  const es = locale === "es";
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const entered = useRef(0);
  const [playing, setPlaying] = useState<Category | null>(null);
  const [phone, setPhone] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hidden, setHidden] = useState(false);
  const automatic = phone && playing === category && displayed === category && !pinned;

  useEffect(() => {
    const media = window.matchMedia(phoneQuery);
    const update = () => setPhone(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (displayed === category) {
      entered.current = performance.now() + entranceTime;
    }
  }, [category, displayed]);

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
      <div className="av-stage-ui" ref={panel} data-hidden={automatic && hidden}>
        {header}
        <main id="contenido" tabIndex={-1} className="av-category-grid vp-bound">
          <div className="av-category-copy">
            <div className="vp-case-top av-back">
              <ProposalScreenLink
                className="vp-case-back"
                href={`/${locale}/audiovisual`}
              >
                <span aria-hidden="true">←</span> {es ? "Volver" : "Back"}
              </ProposalScreenLink>
            </div>
            <h1 key={`title-${displayed}`} data-vp-page-piece="arrived">
              {title}
            </h1>
            <nav
              className="av-tabs"
              data-category={category}
              aria-label={es ? "Categorías de video" : "Video categories"}
            >
              {categories.map((key) => (
                <Link
                  key={key}
                  href={`/${locale}/audiovisual/${key}`}
                  onNavigate={(event) => {
                    event.preventDefault();
                    if (key === category) return;
                    // Start with the prepared frame even if the route prefetch is late.
                    startTransition(() => {
                      select(key);
                      router.push(`/${locale}/audiovisual/${key}`, { scroll: false });
                    });
                  }}
                  className="vp-compact av-button"
                  aria-current={key === category ? "page" : undefined}
                  onClick={(event) => {
                    if (event.detail && !event.currentTarget.matches(":focus-visible")) {
                      event.currentTarget.blur();
                    }
                  }}
                >
                  {copy[key][0]}
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </nav>
            <p key={`copy-${displayed}`} data-vp-page-piece="arrived">
              <span>{description}</span> <span>{end}</span>
            </p>
          </div>
          <div className="av-category-player" data-vp-page-piece="arrived">
            <CategoryVideo
              category={category}
              clips={clips}
              title={title}
              base={displayed}
              onCommit={setDisplayed}
              onPlaybackChange={setPlaying}
            />
          </div>
        </main>
        {children}
      </div>
    </div>
  );
}
