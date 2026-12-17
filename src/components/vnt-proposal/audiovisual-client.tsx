"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import type { Locale } from "@/i18n/config";

export function AudiovisualIntro({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const hero = mobile ? "porsche-caliper-mobile" : "audi-loop-original-1080";
  const began = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const p = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = window.matchMedia("(max-width: 800px) and (orientation: portrait)");
    const updateFormat = () => setMobile(portrait.matches);
    updateFormat();
    portrait.addEventListener("change", updateFormat);
    const update = () => {
      setReduceMotion(p.matches);
      if (p.matches) {
        video.current?.pause();
        setReady(true);
      }
    };
    update();
    p.addEventListener("change", update);
    const fallback = setTimeout(() => setReady(true), 1800);
    return () => {
      clearTimeout(fallback);
      if (timer.current) clearTimeout(timer.current);
      p.removeEventListener("change", update);
      portrait.removeEventListener("change", updateFormat);
    };
  }, []);
  return (
    <section className="av-intro" data-av-ready={ready}>
      <div className="av-film" aria-hidden="true">
        <video
          ref={video}
          muted
          loop
          playsInline
          autoPlay={!reduceMotion}
          disablePictureInPicture
          preload="auto"
          poster={mobile === null ? undefined : `/audiovisual-media/${hero}.jpg`}
          onPlaying={() => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
              video.current?.pause();
              return;
            }
            if (!began.current) {
              began.current = true;
              timer.current = setTimeout(() => setReady(true), 960);
            }
          }}
          src={
            mobile === null || reduceMotion ? undefined : `/audiovisual-media/${hero}.mp4`
          }
        />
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

export function CategoryVideo({
  category,
  title,
}: {
  category: "automotriz" | "producto";
  title: string;
}) {
  return <RotatingVideos key={category} files={approvedClips[category]} title={title} />;
}

function RotatingVideos({ files, title }: { files: string[]; title: string }) {
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const current = useRef(0);
  const reduced = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reduced.current = media.matches;
      if (reduced.current)
        videos.current.forEach((video) => {
          video?.pause();
        });
      else void videos.current[current.current]?.play().catch(() => {});
    };
    media.addEventListener("change", update);
    update();
    return () => {
      mounted.current = false;
      media.removeEventListener("change", update);
    };
  }, []);
  const advance = async (index: number) => {
    if (reduced.current || current.current !== index) return;
    const target = (index + 1) % files.length;
    const next = videos.current[target];
    if (!next) return;
    next.currentTime = 0;
    try {
      await next.play();
      if (!mounted.current || reduced.current) {
        next.pause();
        return;
      }
      current.current = target;
      setActive(target);
    } catch {
      if (reduced.current || !mounted.current) return;
      const fallback = videos.current[index];
      if (fallback) {
        fallback.currentTime = 0;
        void fallback.play().catch(() => {});
      }
    }
  };
  return (
    <div className="av-category-video" role="img" aria-label={title} data-active={active}>
      {files.map((file, index) => (
        <video
          key={file}
          aria-hidden="true"
          tabIndex={-1}
          ref={(node) => {
            videos.current[index] = node;
            if (node) {
              const rate = file === "audi-tt-01" ? 0.78 : 1;
              if (node.defaultPlaybackRate !== rate) node.defaultPlaybackRate = rate;
              if (node.playbackRate !== rate) node.playbackRate = rate;
            }
          }}
          className="av-original-clip"
          data-visible={index === active}
          src={`/audiovisual-media/${file}.mp4`}
          poster={`/audiovisual-media/${file}.jpg`}
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload={
            index === active || index === (active + 1) % files.length ? "auto" : "none"
          }
          onEnded={() => void advance(index)}
        />
      ))}
    </div>
  );
}
