import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { type Figure, mdxComponents } from "@/components/mdx";
import { CaseStickyStory } from "@/components/vnt-proposal/case-sticky-story";
import { caseStoryLayout } from "@/components/vnt-proposal/case-story-layout";
import { CaseWebView } from "@/components/vnt-proposal/case-web-view";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { getProjectCaseCopy } from "@/components/vnt-proposal/project-case-copy";
import { getProjectDemo } from "@/components/vnt-proposal/project-case-demos";
import { getProjectToolNotes } from "@/components/vnt-proposal/project-case-tools";
import { getProjectSocialImage } from "@/components/vnt-proposal/project-covers";
import { ProjectWebsiteCase } from "@/components/vnt-proposal/project-website-case";
import { ProposalProjectsLink } from "@/components/vnt-proposal/projects-link";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isLuquisoundWork } from "@/lib/luquisound";
import { pageMetadata } from "@/lib/metadata";
import { getProjectPreview } from "@/lib/project-previews";
import { getAllProjects, getProject, isPublished } from "@/lib/projects";

type Params = { locale: string; slug: string };
export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    locales.map(async (locale) => {
      const projects = await getAllProjects(locale);
      return projects
        .filter((entry) => isPublished(entry))
        .map(({ slug }) => ({ locale, slug }));
    }),
  );
  return all.flat();
}

const caseComponents = {
  ...mdxComponents,
  hr: () => null,
  CaseStickyStory,
  Figure: ({
    src,
    alt,
    width,
    height,
    caption,
    narrow,
  }: Parameters<typeof Figure>[0]) => (
    <figure className="vp-case-figure" data-narrow={Boolean(narrow)}>
      <a
        href={src}
        className="vp-case-asset-link"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image src={src} alt={alt} width={width} height={height} unoptimized />
      </a>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  ),
  Grid: ({ children }: { children: React.ReactNode }) => (
    <div className="vp-case-figure-pair">{children}</div>
  ),
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const project = await getProject(slug, locale);
  if (!project || !isPublished(project)) notFound();

  const dict = await getDictionary(locale);
  const { title, client, summary, cover, coverAlt } = project.frontmatter;
  const withClient = (text: string) =>
    text.toLowerCase().includes(client.toLowerCase()) ? text : `${client} · ${text}`;
  const heading = withClient(title.replaceAll("\n", " "));

  return pageMetadata({
    locale,
    path: `/proyectos/${slug}`,
    title: heading,
    description: summary,
    type: "article",
    image: cover
      ? getProjectSocialImage(cover, coverAlt ? withClient(coverAlt) : heading)
      : undefined,
    imageAlt: dict.meta.ogAlt,
  });
}

export default async function PreviewCase({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const projects = (await getAllProjects(locale)).filter((entry) => isPublished(entry));
  const index = projects.findIndex((entry) => entry.slug === slug);
  const project = projects[index];
  if (!project) notFound();

  const dict = await getDictionary(locale);
  const es = locale === "es";
  const root = `/${locale}`;
  const labels = dict.work.meta;
  const { title, client, year, summary, roles, scope, kind, stack, url } =
    project.frontmatter;
  const preview = getProjectPreview(slug);
  const demo = getProjectDemo(slug, locale);
  const story = (preview || demo) && getProjectCaseCopy(slug, locale);
  const storefront = slug === "aleatur" ? dict.work.preview.storefront : undefined;
  const captures: Record<string, string[]> = dict.work.preview.captures;
  const site = url ?? preview?.desktop.url;
  const alternate =
    preview?.mobile.url !== preview?.desktop.url ? preview?.mobile.url : undefined;
  const facts = [
    { label: labels.client, values: [client] },
    { label: labels.year, values: [String(year)] },
    { label: labels.roles, values: roles },
    { label: labels.scope, values: scope },
  ];

  return (
    <>
      <ProposalHeader locale={locale} active="proyectos" />
      <main id="contenido" tabIndex={-1} className="vp-case-document">
        <article className="vp-bound vp-case">
          <header className="vp-case-hero vp-case-grid">
            <div className="vp-case-top">
              {kind === "internal-tool" && isLuquisoundWork(slug) ? (
                <Link
                  href={`${root}/proyectos/luquisound-herramientas`}
                  className="vp-case-back"
                >
                  <span aria-hidden="true">←</span> {dict.work.backToInternalTools}
                </Link>
              ) : (
                <ProposalProjectsLink href={`${root}/proyectos`} className="vp-case-back">
                  <span aria-hidden="true">←</span> {dict.work.backToWork}
                </ProposalProjectsLink>
              )}
              <p>{dict.work.kinds[kind]}</p>
            </div>
            <h1 className="vp-display whitespace-pre-line">{title}</h1>
            <div className="vp-case-information">
              <p className="vp-case-summary">{summary}</p>
              <dl className="vp-case-facts">
                {facts
                  .filter((fact) => fact.values.length)
                  .map(({ label, values }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>
                        {values.length > 1 ? (
                          <ul>
                            {values.map((value) => (
                              <li key={value}>{value}</li>
                            ))}
                          </ul>
                        ) : (
                          values[0]
                        )}
                      </dd>
                    </div>
                  ))}
              </dl>
              {site ? (
                <div className="vp-case-actions">
                  <a
                    className="vp-compact"
                    href={site}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {storefront?.visitStore ?? dict.work.visitSite}{" "}
                    <span aria-hidden="true">↗</span>
                  </a>
                  {alternate ? (
                    <a
                      className="vp-compact"
                      href={alternate}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {slug === "el-faraon-catering"
                        ? es
                          ? "Ver menú digital"
                          : "Open digital menu"
                        : (storefront?.viewCatalog ?? dict.work.preview.mobile)}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </header>

          {story ? (
            <ProjectWebsiteCase
              slug={slug}
              client={client}
              locale={locale}
              preview={preview}
              demo={demo}
              previewLabels={{
                showCapture: dict.work.preview.showCapture,
                showLive: dict.work.preview.showLive,
                captures: captures[slug],
              }}
              storefront={storefront}
              story={story}
              stack={stack}
              tools={getProjectToolNotes(slug, locale)}
            />
          ) : preview ? (
            <CaseWebView
              slug={slug}
              client={client}
              preview={preview}
              labels={dict.work.preview}
              description={
                es
                  ? "Así se ve el sitio en escritorio y en el celular. Podés abrir cada versión para recorrer la web."
                  : "See how the site looks on desktop and mobile. Open either version to explore the site."
              }
            />
          ) : null}

          {!story ? (
            <div className="vp-case-body">
              <p className="vp-case-section-index">
                {es ? "Sobre el proyecto" : "About the project"}
              </p>
              <MDXRemote
                source={project.content}
                components={caseComponents}
                options={{
                  mdxOptions: {
                    remarkPlugins: [caseStoryLayout],
                  },
                }}
              />
              {stack.length ? (
                <div className="vp-case-stack">
                  <p>{labels.stack}</p>
                  <span>{stack.join(" · ")}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </article>
        <section className="vp-studio-banner" aria-labelledby="vp-project-contact-title">
          <div className="vp-bound vp-banner-inner">
            <div className="vp-banner-copy">
              <ProposalProjectsLink
                href={`${root}/proyectos`}
                className="vp-case-back vp-case-banner-back"
              >
                <span aria-hidden="true">←</span> {dict.work.viewAll}
              </ProposalProjectsLink>
              <h2 className="vp-display" id="vp-project-contact-title">
                {es ? "¿Tenés algo en mente?" : "Have something in mind?"}
              </h2>
              <div className="vp-case-banner-detail">
                <p>
                  {es
                    ? "Contanos qué necesitás y vemos cómo darle forma."
                    : "Tell us what you need and we’ll figure out how to make it happen."}
                </p>
                <div className="vp-banner-actions">
                  <Link
                    href={`${root}/contacto`}
                    className="vp-compact vp-banner-link"
                    data-contact-source="contact-cta"
                  >
                    {es ? "Hablemos" : "Let’s talk"} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            </div>
            <Image
              className="vp-banner-mark"
              src="/brand/isotipo-lime.svg"
              alt=""
              width={174}
              height={130}
            />
          </div>
        </section>
      </main>
    </>
  );
}
