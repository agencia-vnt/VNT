"use client";

import { usePathname } from "next/navigation";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import { type Locale, switchLocalePath } from "@/i18n/config";

export function ProposalLanguageLink({ current }: { current: Locale }) {
  const path = usePathname();
  const next = current === "es" ? "en" : "es";

  return (
    <ProposalScreenLink
      href={switchLocalePath(path, next)}
      hrefLang={next}
      className="vp-nav-language"
      aria-label={current === "es" ? "Cambiar a inglés" : "Switch to Spanish"}
    >
      <b data-current={current === "es"}>ES</b>
      <i aria-hidden="true">/</i>
      <b data-current={current === "en"}>EN</b>
    </ProposalScreenLink>
  );
}
