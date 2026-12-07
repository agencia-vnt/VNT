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
      ? "Presupuestos, órdenes de trabajo y un asistente de IA con el conocimiento de Luquisound."
      : "Quotes, work orders and an AI assistant with Luquisound’s workshop knowledge.",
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
              <Link href={`${root}/luquisound`} className="vp-case-back vp-luqui-site">
                {es ? "Ver el caso de la web pública" : "Explore the public website case"}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="vp-case-information">
              <p className="vp-case-summary">
                {es
                  ? "Presupuestos desde el celular, el historial de cada vehículo y un asistente de IA con el conocimiento del taller. Tres herramientas que acompañan el trabajo de Luquisound, de la primera consulta a la próxima visita."
                  : "Quotes from a phone, every vehicle’s history and an AI assistant with the workshop’s knowledge. Three tools that support Luquisound’s work, from the first inquiry to the next visit."}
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
      </div>
    </>
  );
}
