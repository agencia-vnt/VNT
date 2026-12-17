"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentProps, useLayoutEffect } from "react";

const isAudiovisual = (path: string) => /^\/(es|en)\/audiovisual(?:\/|$)/.test(path);
const phase = "data-vnt-screen-transition";
const durationOut = 190;
let outgoingPath: string | undefined;
let cleanup: ReturnType<typeof setTimeout> | undefined;

function reset(root: HTMLElement) {
  if (cleanup) clearTimeout(cleanup);
  cleanup = undefined;
  outgoingPath = undefined;
  root.removeAttribute(phase);
}

/** Lives above the individual pages so the veil survives a route change. */
export function ProposalScreenTransition() {
  const path = usePathname();
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (path === outgoingPath || root.getAttribute(phase) !== "leaving") return;
    if (cleanup) clearTimeout(cleanup);
    root.setAttribute(phase, "entering");
    cleanup = setTimeout(() => reset(root), 380);
  }, [path]);
  return null;
}

export function ProposalScreenLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (
          href === pathname ||
          (!isAudiovisual(pathname) && !isAudiovisual(href)) ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        event.preventDefault();
        const root = document.documentElement;
        if (root.getAttribute(phase) === "leaving") return;
        if (cleanup) clearTimeout(cleanup);
        outgoingPath = pathname;
        root.setAttribute(phase, "leaving");
        cleanup = setTimeout(() => reset(root), 1800);
        setTimeout(() => {
          router.push(href, { scroll: props.scroll });
        }, durationOut);
      }}
    />
  );
}
