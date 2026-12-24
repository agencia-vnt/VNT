"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import { type Locale, switchLocalePath } from "@/i18n/config";

function subscribe() {
  return () => {};
}

export function ProposalLanguageLink({ current }: { current: Locale }) {
  const path = usePathname();
  const next = current === "es" ? "en" : "es";
  // Sin JavaScript no hay confirmación. Dejar la consulta en la pestaña original.
  const nativeForm = useSyncExternalStore(
    subscribe,
    () => false,
    () => path === `/${current}/contacto/formulario`,
  );

  return (
    <ProposalScreenLink
      href={switchLocalePath(path, next)}
      hrefLang={next}
      target={nativeForm ? "_blank" : undefined}
      rel={nativeForm ? "noopener noreferrer" : undefined}
      className="vp-nav-language"
      aria-label={current === "es" ? "Cambiar a inglés" : "Switch to Spanish"}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.shiftKey
        )
          return;
        const form = document.querySelector<HTMLFormElement>(
          "form[data-discard-inquiry]",
        );
        const prompt = form?.dataset.discardInquiry;
        if (prompt && !window.confirm(prompt)) event.preventDefault();
      }}
    >
      <b data-current={current === "es"}>ES</b>
      <i aria-hidden="true">/</i>
      <b data-current={current === "en"}>EN</b>
    </ProposalScreenLink>
  );
}
