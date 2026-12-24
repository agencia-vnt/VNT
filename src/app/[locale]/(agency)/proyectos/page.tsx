import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { getCoverDesign } from "@/components/vnt-proposal/project-covers";
import { ProposalRail } from "@/components/vnt-proposal/rail";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { luquisoundToolSlugs } from "@/lib/luquisound";
import { pageMetadata } from "@/lib/metadata";
import { getPortfolioProjects } from "@/lib/projects";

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
  const projects = await getPortfolioProjects(locale);
  const cards = projects.map(({ slug, project }) => ({
    slug,
    name:
      project?.frontmatter.client ??
      (locale === "es" ? "Luquisound · Herramientas" : "Luquisound · Tools"),
    cover: project
      ? getCoverDesign(slug, project.frontmatter.cover)
      : getCoverDesign(luquisoundToolSlugs[0]),
    href: `/${locale}/proyectos/${slug}`,
  }));
  return (
    <>
      <ProposalHeader locale={locale} active="proyectos" />
      <main id="contenido" tabIndex={-1} className="vp-projects vp-bound">
        <ProposalRail
          cards={cards}
          label={
            locale === "es"
              ? "Galería horizontal de proyectos"
              : "Horizontal project gallery"
          }
        />
        <h1 className="vp-display">{title}</h1>
      </main>
    </>
  );
}
