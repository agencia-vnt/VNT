"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Locale, switchLocalePath } from "@/i18n/config";

export function ProposalLanguageLink({ current }: { current: Locale }) {
  const path = usePathname();
  const next = current === "es" ? "en" : "es";

  return (
    <Link
      href={switchLocalePath(path, next)}
      hrefLang={next}
      className="vp-nav-language"
      aria-label={current === "es" ? "Cambiar a inglés" : "Switch to Spanish"}
    >
      <b data-current={current === "es"}>ES</b>
      <i aria-hidden="true">/</i>
      <b data-current={current === "en"}>EN</b>
    </Link>
  );
}
