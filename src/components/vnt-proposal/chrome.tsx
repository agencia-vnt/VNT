import Image from "next/image";
import Link from "next/link";
import { ProposalLanguageLink } from "@/components/vnt-proposal/language-link";
import {
  ProposalHomeLink,
  ProposalProjectsLink,
} from "@/components/vnt-proposal/projects-link";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import type { Locale } from "@/i18n/config";

type Area = "inicio" | "proyectos" | "empresa" | "contacto" | "audiovisual";
export function ProposalHeader({ locale, active }: { locale: Locale; active: Area }) {
  const home = active === "inicio";
  const BrandLink = active === "audiovisual" ? ProposalScreenLink : Link;
  const root = `/${locale}`;
  const items = [
    ["proyectos", locale === "es" ? "Proyectos" : "Projects"],
    ["audiovisual", locale === "es" ? "Audiovisual" : "Film"],
    ["empresa", locale === "es" ? "Agencia" : "Agency"],
    ["contacto", locale === "es" ? "Contacto" : "Contact"],
  ] as const;
  return (
    <header className="vp-header vp-bound" data-home={home}>
      {home ? null : (
        <BrandLink
          href={root}
          className="vp-nav-logo"
          aria-label={locale === "es" ? "VNT Agencia, inicio" : "VNT Agency, home"}
        >
          <Image src="/vista-vnt/vnt-logo.svg" alt="" width={137} height={34} priority />
        </BrandLink>
      )}
      <nav
        aria-label={locale === "es" ? "Navegación principal" : "Main navigation"}
        className="vp-nav vp-nav-audiovisual"
      >
        {items.map(([key, label]) => {
          const NavLink =
            active === "audiovisual" || key === "audiovisual"
              ? ProposalScreenLink
              : home
                ? ProposalHomeLink
                : key === "proyectos"
                  ? ProposalProjectsLink
                  : Link;
          return (
            <NavLink
              key={key}
              href={`${root}/${key}`}
              aria-current={active === key ? "page" : undefined}
            >
              {label}
              <span aria-hidden="true">↗</span>
            </NavLink>
          );
        })}
        <ProposalLanguageLink current={locale} />
      </nav>
    </header>
  );
}
