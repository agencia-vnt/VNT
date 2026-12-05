import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { getCoverDesign } from "@/components/vnt-proposal/project-covers";
import { ProposalRail } from "@/components/vnt-proposal/rail";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/metadata";
import { getAllProjects } from "@/lib/projects";

const order = [
  "luquisound",
  "luquisound-cotizador",
  "rodrigo-stampone",
  "el-faraon-catering",
  "argenpel",
  "mat-pilates",
  "akdemia-autoescuela",
  "aleatur",
];
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/proyectos",
    title: dict.work.title,
    description: dict.work.intro,
    imageAlt: dict.meta.ogAlt,
  });
}

export default async function PreviewProjects({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const title = locale === "es" ? "Proyectos" : "Projects";
  const projects = await getAllProjects(locale);
  const cards = order.flatMap((slug) => {
    const p = projects.find((project) => project.slug === slug);
    if (!p) return [];
    return [
      {
        slug,
        name:
          slug === "luquisound-cotizador"
            ? locale === "es"
              ? "Luquisound · Herramientas"
              : "Luquisound · Tools"
            : p.frontmatter.client,
        cover: getCoverDesign(slug),
        href: `/${locale}/proyectos/${slug === "luquisound-cotizador" ? "luquisound-herramientas" : slug}`,
      },
    ];
  });
  return (
    <>
      <ProposalHeader locale={locale} active="proyectos" />
      <div className="vp-projects vp-bound">
        <ProposalRail
          cards={cards}
          label={
            locale === "es"
              ? "Galería horizontal de proyectos"
              : "Horizontal project gallery"
          }
        />
        <h1 className="vp-display">{title}</h1>
      </div>
    </>
  );
}
