"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import type { Locale } from "@/i18n/config";
import { shuffleClips, startClipSequence } from "./audiovisual-playback";
import {
  afterLayerPaint,
  allowPosterPreview,
  type Category,
  categories,
} from "./audiovisual-transition";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

// Keep MP4 sources out of the initial HTML until the preference is known.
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
      preload="auto"
      poster={`/audiovisual-media/${file}.jpg`}
      onPlaying={onPlaying}
      src={`/audiovisual-media/${file}.mp4`}
    />
  );
}

export function AudiovisualIntro({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [ready, setReady] = useState(false);
  const reduceMotion = useMediaQuery(reducedMotionQuery);
  const mobile = useMediaQuery("(max-width: 800px) and (orientation: portrait)");
  const hero = mobile ? "porsche-caliper-mobile" : "audi-loop-original-1080";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (reduceMotion) setReady(true);
  }, [reduceMotion]);
  useEffect(() => {
    const fallback = setTimeout(() => setReady(true), 1800);
    return () => {
      clearTimeout(fallback);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  return (
    <section className="av-intro" data-av-ready={ready}>
      <div className="av-film" aria-hidden="true">
        {reduceMotion === false && mobile !== null && (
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
        <div className="av-intro-copy" inert={!ready}>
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
    </section>
  );
}

const approvedClips: Record<Category, string[]> = {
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
};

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
  title,
  base,
  onCommit,
  onPlaybackChange,
}: {
  category: Category;
  title: string;
  base: Category;
  onCommit: (category: Category) => void;
  onPlaybackChange: (playing: Category | null) => void;
}) {
  const reduced = useMediaQuery(reducedMotionQuery);
  const [preview, setPreview] = useState<Category | null>(null);

  useEffect(() => {
    if (category === preview) setPreview(null);
  }, [category, preview]);

  // Keep the base mounted and opaque until the destination covers it.
  return (
    <div
      className="av-category-video"
      role="img"
      aria-label={title}
      data-pending={reduced === null}
    >
      {categories.map((key) =>
        key === base || key === category || key === preview ? (
          <CategoryLayer
            key={key}
            category={key}
            base={key === base}
            selected={key === category}
            reduced={reduced}
            onPlaybackChange={onPlaybackChange}
            onPreview={setPreview}
            onCommit={onCommit}
          />
        ) : null,
      )}
    </div>
  );
}

function CategoryLayer({
  category,
  base,
  selected,
  reduced,
  onPlaybackChange,
  onPreview,
  onCommit,
}: {
  category: Category;
  base: boolean;
  selected: boolean;
  reduced: boolean | null;
  onPlaybackChange: (playing: Category | null) => void;
  onPreview: (category: Category | null) => void;
  onCommit: (category: Category) => void;
}) {
  const [order, setOrder] = useState<string[] | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [posterReady, setPosterReady] = useState<string | null>(null);
  const [posterFailed, setPosterFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const live = base || selected;
  const playlist = reduced === false ? order : null;
  const [first, second] = approvedClips[category];
  const opener = playlist?.[0] ?? first;
  const backup = opener === first ? second : first;
  const poster = posterFailed && live ? backup : opener;
  const ready = posterReady === poster || (!!playlist && playing);

  useEffect(() => {
    if (reduced === false && !order) setOrder(orderFor(category));
  }, [category, order, reduced]);

  useEffect(() => {
    if (selected) onPlaybackChange(playlist && playing ? category : null);
  }, [category, onPlaybackChange, selected, playlist, playing]);

  useEffect(() => {
    if (!base || !selected || !(reduced ? ready : playing)) return;
    const network = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (!allowPosterPreview(network)) return;
    // Only prepare a single low-priority still once the visible clip is running.
    const timer = setTimeout(() => {
      onPreview(category === "automotriz" ? "producto" : "automotriz");
    }, 400);
    return () => clearTimeout(timer);
  }, [base, category, onPreview, playing, ready, reduced, selected]);

  useEffect(() => {
    if (base || !selected || !ready || !layer.current) return;
    return afterLayerPaint(layer.current, () => onCommit(category));
  }, [base, category, onCommit, ready, selected]);

  return (
    <div
      className="av-layer"
      ref={layer}
      data-base={base}
      data-show={selected && ready}
      data-poster-ready={posterReady === poster}
    >
      {(reduced !== false || order) && (
        <Image
          key={poster}
          src={`/audiovisual-media/${poster}.jpg`}
          alt=""
          className="av-original-clip"
          style={framing(poster)}
          fill
          unoptimized
          decoding="sync"
          loading={reduced === null ? "lazy" : "eager"}
          fetchPriority={live ? "auto" : "low"}
          onLoad={() => setPosterReady(poster)}
          onError={() => setPosterFailed(true)}
        />
      )}
      {playlist && live && (
        <RotatingVideos category={category} files={playlist} onPlaying={setPlaying} />
      )}
    </div>
  );
}

function RotatingVideos({
  files,
  category,
  onPlaying,
}: {
  files: string[];
  category: Category;
  onPlaying: (playing: boolean) => void;
}) {
  const videos = useRef<HTMLVideoElement[]>([]);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    let first = true;
    const stop = startClipSequence(videos.current, (index) => {
      setActive(index);
      onPlaying(index !== null);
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
      onPlaying(false);
    };
  }, [files, category, onPlaying]);

  return (
    <>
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
            index === (active ?? 0) || index === ((active ?? 0) + 1) % files.length
              ? "auto"
              : "none"
          }
        />
      ))}
    </>
  );
}
