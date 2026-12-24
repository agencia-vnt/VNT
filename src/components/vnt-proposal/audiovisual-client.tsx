"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { shuffleClips, startClipSequence } from "./audiovisual-playback";
import {
  afterLayerPaint,
  type Category,
  type CategoryPlayback,
  categories,
  categoryVisual,
  mediaPreferences,
  startCategoryTimeout,
} from "./audiovisual-transition";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState<boolean | null>(null);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

// Keep MP4 sources out of the initial HTML until both preferences are known.
function useVideoPreferences() {
  const [preferences, setPreferences] = useState<ReturnType<
    typeof mediaPreferences
  > | null>(null);
  useEffect(() => {
    const motion = window.matchMedia(reducedMotionQuery);
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const update = () => setPreferences(mediaPreferences(motion.matches, connection));
    update();
    motion.addEventListener("change", update);
    connection?.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
    };
  }, []);
  return preferences;
}

function CoverVideo({ file, onPlaying }: { file: string; onPlaying: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!video.current) return;
    return startClipSequence([video.current], (index) => {
      if (index === null) setFailed(true);
    });
  }, []);

  if (failed) return null;
  return (
    <video
      ref={video}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      poster={`/audiovisual-media/${file}.jpg`}
      onPlaying={onPlaying}
      src={`/audiovisual-media/${file}.mp4`}
    />
  );
}

export function AudiovisualIntro({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [ready, setReady] = useState(false);
  const autoplay = useVideoPreferences()?.autoplay ?? null;
  const mobile = useMediaQuery("(max-width: 800px) and (orientation: portrait)");
  const hero = mobile ? "porsche-caliper-mobile" : "audi-loop-original-1080";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (autoplay === false) setReady(true);
  }, [autoplay]);
  useEffect(() => {
    const fallback = setTimeout(() => setReady(true), 1800);
    return () => {
      clearTimeout(fallback);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  return (
    <main
      id="contenido"
      tabIndex={-1}
      className="av-intro"
      data-av-ready={ready}
      onFocus={() => setReady(true)}
    >
      <div className="av-film" aria-hidden="true">
        {autoplay === true && mobile !== null && (
          <CoverVideo
            key={hero}
            file={hero}
            onPlaying={() => {
              if (!ready && !timer.current) {
                timer.current = setTimeout(() => setReady(true), 960);
              }
            }}
          />
        )}
      </div>
      <div className="av-scrim" aria-hidden="true" />
      <div className="av-intro-grid vp-bound">
        <div className="av-intro-copy" inert={autoplay === true && !ready}>
          <h1 data-vp-page-piece={ready ? "arrived" : "waiting"}>
            {es ? (
              <>
                <span>Producciones</span> <span>audiovisuales</span>
              </>
            ) : (
              <>
                <span>Audiovisual</span> <span>productions</span>
              </>
            )}
          </h1>
          <p
            data-vp-page-piece={ready ? "arrived" : "waiting"}
            style={{ "--vp-piece-delay": "48ms" } as CSSProperties}
          >
            {es ? (
              <>
                <span>Producimos contenido audiovisual para marcas.</span>{" "}
                <span>Desde tomas sueltas hasta piezas listas para redes.</span>
              </>
            ) : (
              <>
                <span>We produce audiovisual content for brands.</span>{" "}
                <span>From individual shots to social-ready videos.</span>
              </>
            )}
          </p>
          <ProposalScreenLink
            data-vp-page-piece={ready ? "arrived" : "waiting"}
            style={{ "--vp-piece-delay": "96ms" } as CSSProperties}
            className="vp-compact av-button"
            href={`/${locale}/audiovisual/automotriz`}
          >
            {es ? "Ver piezas" : "View work"}
            <span aria-hidden="true">↗</span>
          </ProposalScreenLink>
        </div>
      </div>
    </main>
  );
}

const approvedClips = {
  automotriz: [
    "mustang-01",
    "mustang-02",
    "abarth-01",
    "abarth-02",
    "abarth-03",
    "bmw-03",
    "audi-tt-01",
    "viking-02",
    "mustang-05",
    "jeep-04",
    "jreel-optica",
    "porsche-wheel",
    "porsche-escudo",
    "jeep-parrilla",
  ],
  producto: [
    "khamrah-01",
    "cristal-01",
    "midnight-01",
    "midnight-02",
    "studio-01",
    "studio-02",
  ],
} satisfies Record<Category, (keyof Dictionary["audiovisual"]["clips"])[]>;

// Horizontal framing within the small amount cropped from a 9:16 source.
const focalPoints: Record<string, string> = {
  "mustang-02": "20%",
  "audi-tt-01": "40%",
  "viking-02": "65%",
  "porsche-wheel": "70%",
  "jeep-parrilla": "30%",
  "midnight-01": "75%",
  "midnight-02": "100%",
};

function framing(file: string) {
  return { "--av-focus": focalPoints[file] } as CSSProperties;
}

function orderFor(category: Category) {
  let previousFirst = null;
  try {
    previousFirst = sessionStorage.getItem(`vnt:audiovisual:${category}:first`);
  } catch {
    // Playback still works when the browser blocks storage.
  }
  return shuffleClips(approvedClips[category], previousFirst);
}

export function CategoryVideo({
  category,
  clips,
  title,
  base,
  onCommit,
  onPlaybackChange,
}: {
  category: Category;
  title: string;
  clips: Record<string, string>;
  base: Category;
  onCommit: (category: Category) => void;
  onPlaybackChange: (playing: Category | null) => void;
}) {
  const preferences = useVideoPreferences();
  const [preview, setPreview] = useState<Category | null>(null);

  useEffect(() => {
    if (category === preview || preferences?.preview === false) setPreview(null);
  }, [category, preferences?.preview, preview]);

  // Keep the base mounted and opaque until the destination covers it.
  return (
    <figure
      className="av-category-video"
      aria-label={title}
      data-pending={preferences === null}
    >
      {categories.map((key) =>
        key === base || key === category || (preferences?.preview && key === preview) ? (
          <CategoryLayer
            key={key}
            category={key}
            clips={clips}
            base={key === base}
            selected={key === category}
            autoplay={preferences?.autoplay ?? null}
            previewAllowed={preferences?.preview ?? false}
            onPlaybackChange={onPlaybackChange}
            onPreview={setPreview}
            onCommit={onCommit}
          />
        ) : null,
      )}
    </figure>
  );
}

function CategoryLayer({
  category,
  clips,
  base,
  selected,
  autoplay,
  previewAllowed,
  onPlaybackChange,
  onPreview,
  onCommit,
}: {
  category: Category;
  clips: Record<string, string>;
  base: boolean;
  selected: boolean;
  autoplay: boolean | null;
  previewAllowed: boolean;
  onPlaybackChange: (playing: Category | null) => void;
  onPreview: (category: Category | null) => void;
  onCommit: (category: Category) => void;
}) {
  const [order, setOrder] = useState<string[] | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [posters, setPosters] = useState<Record<string, "ready" | "failed">>({});
  const [playback, setPlayback] = useState<CategoryPlayback>("pending");
  const [timedOut, setTimedOut] = useState(false);
  const live = base || selected;
  const playlist = autoplay ? order : null;
  const [first, second] = approvedClips[category];
  const opener = playlist?.[0] ?? first;
  const backup = opener === first ? second : first;
  const poster = posters[opener] === "failed" && live ? backup : opener;
  const posterReady = posters[poster] === "ready";
  const playing = !!playlist && playback === "playing";
  const visual = categoryVisual({
    posterReady,
    postersFailed: posters[opener] === "failed" && posters[backup] === "failed",
    playback: autoplay === false ? "unavailable" : playlist ? playback : "pending",
    timedOut,
  });
  const show = selected && visual !== "pending";
  const shouldPreview =
    base && selected && previewAllowed && (autoplay ? playing : posterReady);

  useEffect(() => {
    if (autoplay && !order) setOrder(orderFor(category));
  }, [autoplay, category, order]);

  useEffect(() => {
    if (selected) onPlaybackChange(playing ? category : null);
  }, [category, onPlaybackChange, playing, selected]);

  useEffect(() => {
    if (!shouldPreview) return;
    // Only prepare a single low-priority still once the visible clip is running.
    const timer = setTimeout(() => {
      onPreview(category === "automotriz" ? "producto" : "automotriz");
    }, 400);
    return () => clearTimeout(timer);
  }, [category, onPreview, shouldPreview]);

  useEffect(() => {
    if (!selected) {
      setTimedOut(false);
      return;
    }
    if (!base) return startCategoryTimeout(() => setTimedOut(true));
  }, [base, selected]);

  useEffect(() => {
    if (base || !show || !layer.current) return;
    return afterLayerPaint(layer.current, () => onCommit(category));
  }, [base, category, onCommit, show]);

  return (
    <div
      className="av-layer"
      ref={layer}
      aria-hidden={!base}
      data-base={base}
      data-show={show}
      data-empty={visual === "fallback"}
      data-poster-ready={posterReady}
    >
      {(autoplay !== true || order) && posters[poster] !== "failed" && (
        <Image
          key={poster}
          src={`/audiovisual-media/${poster}.jpg`}
          alt={playing || visual === "fallback" ? "" : clips[poster]}
          className="av-original-clip"
          style={framing(poster)}
          fill
          unoptimized
          decoding="sync"
          loading={autoplay === null ? "lazy" : "eager"}
          fetchPriority={live ? "auto" : "low"}
          onLoad={() => setPosters((current) => ({ ...current, [poster]: "ready" }))}
          onError={() => setPosters((current) => ({ ...current, [poster]: "failed" }))}
        />
      )}
      {playlist && live && (
        <RotatingVideos
          category={category}
          files={playlist}
          clips={clips}
          onPlayback={setPlayback}
        />
      )}
    </div>
  );
}

function RotatingVideos({
  files,
  clips,
  category,
  onPlayback,
}: {
  files: string[];
  clips: Record<string, string>;
  category: Category;
  onPlayback: (playback: CategoryPlayback) => void;
}) {
  const videos = useRef<HTMLVideoElement[]>([]);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    let first = true;
    const stop = startClipSequence(videos.current, (index) => {
      setActive(index);
      onPlayback(index === null ? "unavailable" : "playing");
      if (index === null || !first) return;
      first = false;
      try {
        sessionStorage.setItem(`vnt:audiovisual:${category}:first`, files[index]);
      } catch {
        // Playback does not depend on tab storage.
      }
    });
    return () => {
      stop();
      onPlayback("pending");
    };
  }, [files, category, onPlayback]);

  return (
    <>
      {active !== null && <span className="sr-only">{clips[files[active]]}</span>}
      {files.map((file, index) => (
        <video
          key={file}
          aria-hidden="true"
          tabIndex={-1}
          ref={(node) => {
            if (node) {
              videos.current[index] = node;
              const rate = file === "audi-tt-01" ? 0.78 : 1;
              if (node.defaultPlaybackRate !== rate) node.defaultPlaybackRate = rate;
              if (node.playbackRate !== rate) node.playbackRate = rate;
            }
          }}
          className="av-original-clip"
          style={framing(file)}
          data-visible={index === active}
          src={`/audiovisual-media/${file}.mp4`}
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload={
            active !== null && (index === active || index === (active + 1) % files.length)
              ? "auto"
              : "none"
          }
        />
      ))}
    </>
  );
}
