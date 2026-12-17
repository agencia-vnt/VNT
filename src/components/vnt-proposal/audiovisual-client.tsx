"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import type { Locale } from "@/i18n/config";
import { shuffleClips, startClipSequence } from "./audiovisual-playback";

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

export function CategoryVideo({
  category,
  title,
  onPlaybackChange,
}: {
  category: "automotriz" | "producto";
  title: string;
  onPlaybackChange: (playing: boolean) => void;
}) {
  const reduceMotion = useMediaQuery(reducedMotionQuery);
  const files = approvedClips[category];
  const storageKey = `vnt:audiovisual:${category}:first`;
  const [order, setOrder] = useState<string[] | null>(null);

  useEffect(() => {
    if (reduceMotion !== false || order) return;
    let previousFirst = null;
    try {
      previousFirst = sessionStorage.getItem(storageKey);
    } catch {
      // Shuffling still works when the browser blocks storage.
    }
    setOrder(shuffleClips(files, previousFirst));
  }, [files, order, reduceMotion, storageKey]);

  if (reduceMotion !== false || !order) {
    return <CategoryPoster file={files[0]} title={title} pending={!reduceMotion} />;
  }
  return (
    <RotatingVideos
      files={order}
      title={title}
      storageKey={storageKey}
      poster={files[0]}
      onPlaybackChange={onPlaybackChange}
    />
  );
}

function CategoryPoster({
  file,
  title,
  pending = false,
}: {
  file: string;
  title: string;
  pending?: boolean;
}) {
  return (
    <div className="av-category-video" data-pending={pending}>
      <Image
        src={`/audiovisual-media/${file}.jpg`}
        alt={title}
        className="av-original-clip"
        data-visible="true"
        style={framing(file)}
        fill
        unoptimized
        loading={pending ? "lazy" : "eager"}
      />
    </div>
  );
}

function RotatingVideos({
  files,
  title,
  storageKey,
  poster,
  onPlaybackChange,
}: {
  files: string[];
  title: string;
  storageKey: string;
  poster: string;
  onPlaybackChange: (playing: boolean) => void;
}) {
  const videos = useRef<HTMLVideoElement[]>([]);
  const [active, setActive] = useState<number | null>(0);
  useEffect(() => {
    let first = true;
    const stop = startClipSequence(videos.current, (index) => {
      setActive(index);
      onPlaybackChange(index !== null);
      if (index === null || !first) return;
      first = false;
      try {
        sessionStorage.setItem(storageKey, files[index]);
      } catch {
        // Playback does not depend on tab storage.
      }
    });
    return () => {
      stop();
      onPlaybackChange(false);
    };
  }, [files, storageKey, onPlaybackChange]);

  if (active === null) return <CategoryPoster file={poster} title={title} />;
  return (
    <div className="av-category-video" role="img" aria-label={title} data-active={active}>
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
          poster={index === 0 ? `/audiovisual-media/${file}.jpg` : undefined}
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload={
            index === active || index === (active + 1) % files.length ? "auto" : "none"
          }
        />
      ))}
    </div>
  );
}
