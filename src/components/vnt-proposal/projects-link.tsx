"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { flyHomeMark } from "./brand-flight";

type ProjectsLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
};

function untilGalleryAppears() {
  return new Promise<void>((resolve) => {
    const inspect = () => {
      const gallery = document.querySelector<HTMLElement>(".vnt-proposal .vp-projects");
      if (!gallery) return;
      observer.disconnect();
      window.clearTimeout(deadline);
      const covers = Array.from(gallery.querySelectorAll<HTMLImageElement>("img")).slice(
        0,
        2,
      );
      void Promise.race([
        Promise.allSettled(covers.map((cover) => cover.decode())),
        new Promise((done) => window.setTimeout(done, 110)),
      ]).then(() => resolve());
    };
    const observer = new MutationObserver(inspect);
    const deadline = window.setTimeout(() => {
      observer.disconnect();
      resolve();
    }, 720);
    observer.observe(document.body, { childList: true, subtree: true });
    inspect();
  });
}

export function ProposalProjectsLink(props: ProjectsLinkProps) {
  return <ProposalNavigationLink {...props} gallery />;
}

export function ProposalHomeLink(props: ProjectsLinkProps) {
  return (
    <ProposalNavigationLink
      {...props}
      gallery={props.href.endsWith("/proyectos")}
      brand
    />
  );
}

function ProposalNavigationLink({
  href,
  gallery,
  brand = false,
  ...props
}: ProjectsLinkProps & { gallery: boolean; brand?: boolean }) {
  const router = useRouter();
  const path = usePathname();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (
          path === href ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          return;
        }
        const root = document.documentElement;
        if (root.dataset.vpLogoFlight || root.dataset.vpNavigation === "projects") {
          event.preventDefault();
          return;
        }
        if (brand) {
          const mark = document.querySelector<HTMLImageElement>(".vp-home-mark img");
          if (mark?.getBoundingClientRect().width && typeof mark.animate === "function") {
            event.preventDefault();
            void flyHomeMark(mark, () => router.push(href), gallery);
            return;
          }
        }
        if (!gallery) return;
        event.preventDefault();
        root.dataset.vpNavigation = "projects";
        window.setTimeout(() => {
          const arrived = untilGalleryAppears();
          router.push(href);
          void arrived.finally(() => {
            delete root.dataset.vpNavigation;
          });
        }, 185);
      }}
    />
  );
}
