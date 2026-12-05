import Link from "next/link";
import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { ProposalProjectsLink } from "@/components/vnt-proposal/projects-link";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { luquisoundWorkSlugs } from "@/lib/luquisound";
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
  const dictionary = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/proyectos/luquisound-herramientas",
    title: es ? "Luquisound · Herramientas internas" : "Luquisound · Internal tools",
    description: es
      ? "El Cotizador, Órdenes de Trabajo y Laboratorio de conocimiento de Luquisound."
      : "Luquisound’s Quote Calculator, Work Orders and Knowledge Lab.",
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
  const tools = luquisoundWorkSlugs
    .filter((slug) => slug !== "luquisound")
    .flatMap((slug) =>
      projects.filter((entry) => entry.slug === slug && isPublished(entry, true)),
    );

  return (
    <>
      <ProposalHeader locale={locale} active="proyectos" />
      <div className="vp-case-document">
        <article className="vp-bound vp-case">
          <header className="vp-case-hero vp-case-grid">
            <div className="vp-case-top">
              <ProposalProjectsLink href={root} className="vp-case-back">
                <span aria-hidden="true">←</span> {es ? "Proyectos" : "Projects"}
              </ProposalProjectsLink>
              <p>Luquisound</p>
            </div>
            <h1 className="vp-display">
              {es ? "Herramientas internas" : "Internal tools"}
            </h1>
            <div className="vp-case-information">
              <p className="vp-case-summary">
                {es
                  ? "Tres herramientas para el día a día del taller: preparar presupuestos, llevar el seguimiento de los trabajos y consultar su conocimiento técnico."
                  : "Three tools for the workshop’s day-to-day work: preparing quotes, tracking jobs, and referring to its technical knowledge."}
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
              <Link href={`${root}/luquisound`} className="vp-case-back vp-luqui-site">
                {es ? "Ver el caso de la web pública" : "Explore the public website case"}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </header>
        </article>
      </div>
    </>
  );
}
