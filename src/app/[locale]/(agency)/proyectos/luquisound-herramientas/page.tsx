import Link from "next/link";
import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { ProposalProjectsLink } from "@/components/vnt-proposal/projects-link";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  getLuquisoundTools,
  luquisoundToolSlugs,
  luquisoundToolsSlug,
} from "@/lib/luquisound";
import { pageMetadata } from "@/lib/metadata";
import { getAllProjects, isPublished } from "@/lib/projects";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const es = locale === "es";
  const tools = getLuquisoundTools(await getAllProjects(locale));
  if (tools.length === 0) notFound();
  const dictionary = await getDictionary(locale);
  const labels = dictionary.work.luquisound;
  const allTools = tools.length === luquisoundToolSlugs.length;
  return pageMetadata({
    locale,
    path: `/proyectos/${luquisoundToolsSlug}`,
    title: es ? "Luquisound · Herramientas internas" : "Luquisound · Internal tools",
    description: allTools ? labels.toolsDescription : labels.partialToolsDescription,
    imageAlt: dictionary.meta.ogAlt,
  });
}

export default async function LuquisoundTools({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const es = locale === "es";
  const root = `/${locale}/proyectos`;
  const projects = await getAllProjects(locale);
  const labels = (await getDictionary(locale)).work.luquisound;
  const tools = getLuquisoundTools(projects);
  if (tools.length === 0) notFound();
  const allTools = tools.length === luquisoundToolSlugs.length;
  const hasSite = projects.some(
    (project) => project.slug === "luquisound" && isPublished(project),
  );

  return (
    <>
      <ProposalHeader locale={locale} active="proyectos" />
      <main id="contenido" tabIndex={-1} className="vp-case-document">
        <article className="vp-bound vp-case vp-luqui-overview">
          <header className="vp-case-hero vp-case-grid">
            <div className="vp-case-top">
              <ProposalProjectsLink href={root} className="vp-case-back">
                <span aria-hidden="true">←</span> {es ? "Proyectos" : "Projects"}
              </ProposalProjectsLink>
              <p>Luquisound</p>
            </div>
            <div className="vp-luqui-heading">
              <h1 className="vp-display">
                {es ? "Herramientas internas" : "Internal tools"}
              </h1>
              {hasSite && (
                <Link href={`${root}/luquisound`} className="vp-case-back vp-luqui-site">
                  {es
                    ? "Ver el caso de la web pública"
                    : "Explore the public website case"}
                  <span aria-hidden="true">↗</span>
                </Link>
              )}
            </div>
            <div className="vp-case-information">
              <p className="vp-case-summary">
                {allTools ? labels.toolsSummary : labels.partialToolsSummary}
              </p>
              <ul className="vp-luqui-tools">
                {tools.map(({ slug, frontmatter }, index) => (
                  <li key={slug}>
                    <Link href={`${root}/${slug}`}>
                      <span className="vp-luqui-tools-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h2>{frontmatter.title}</h2>
                        <p>{frontmatter.summary}</p>
                      </div>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </header>
        </article>
      </main>
    </>
  );
}
