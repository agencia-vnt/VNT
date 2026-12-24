"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentProps, useLayoutEffect } from "react";
import { listenForHistory, markHistoryPosition } from "./inquiry-navigation";

const isAudiovisual = (path: string) => /^\/(es|en)\/audiovisual(?:\/|$)/.test(path);
const navigationDelay = 190;
let outgoingPath: string | undefined;
let navigation: ReturnType<typeof setTimeout> | undefined;
let cleanup: ReturnType<typeof setTimeout> | undefined;

function reset() {
  clearTimeout(navigation);
  clearTimeout(cleanup);
  outgoingPath = undefined;
}

/** Release the shared click guard as soon as the route changes. */
export function ProposalScreenTransition() {
  const path = usePathname();
  useLayoutEffect(() => listenForHistory(window), []);
  useLayoutEffect(() => {
    markHistoryPosition(window);
    if (path !== outgoingPath) reset();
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
        if (outgoingPath) return;
        outgoingPath = pathname;
        cleanup = setTimeout(reset, 1800);
        navigation = setTimeout(() => {
          router.push(href, { scroll: props.scroll });
        }, navigationDelay);
      }}
    />
  );
}
