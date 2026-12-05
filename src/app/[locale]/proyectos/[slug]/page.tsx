import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { LuquisoundCase } from "@/components/luquisound-case";
import { mdxComponents } from "@/components/mdx";
import { ProjectWebPreview } from "@/components/project-web-preview";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  isLuquisoundWork,
  luquisoundBrandPath,
  luquisoundWorkSlugs,
} from "@/lib/luquisound";
import { pageMetadata } from "@/lib/metadata";
import { getProjectPreview } from "@/lib/project-previews";
import {
  getAllProjects,
  getPortfolioProjects,
  getProject,
  isPublished,
} from "@/lib/projects";

type PageParams = { params: Promise<{ locale: string; slug: string }> };

/** Cualquier slug que no se haya prerenderizado es 404, sin render on-demand. */
export const dynamicParams = false;

/**
 * Prerenderiza cada proyecto publicado en cada idioma: el sitio entero sale
 * estático. Usa getAllProjects (y no la lista cruda de slugs) para que los
 * borradores no generen una URL accesible en producción.
 */
export async function generateStaticParams() {
  const params = await Promise.all(
    locales.map(async (locale) => {
      const projects = await getAllProjects(locale);
      return projects.map((project) => ({ locale, slug: project.slug }));
    }),
  );

  return params.flat();
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const project = await getProject(slug, locale);
  if (!project || !isPublished(project)) notFound();

  const dict = await getDictionary(locale);
  const { title, summary, cover, coverAlt } = project.frontmatter;

  return pageMetadata({
    locale,
    path: `/proyectos/${slug}`,
    title,
    description: summary,
    type: "article",
    image: cover ? { url: cover, alt: coverAlt ?? title } : undefined,
    imageAlt: dict.meta.ogAlt,
  });
}

export default async function ProjectPage({ params }: PageParams) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const project = await getProject(slug, locale);
  if (!project || !isPublished(project)) notFound();

  const dict = await getDictionary(locale);
  const { title, client, year, summary, roles, stack, url, cover, coverAlt } =
    project.frontmatter;
  const { kind, scope } = project.frontmatter;
  const preview = getProjectPreview(slug);

  if (isLuquisoundWork(slug)) {
    const published = await getAllProjects(locale);
    const works = luquisoundWorkSlugs.flatMap((workSlug) => {
      const work = published.find((item) => item.slug === workSlug);
      return work ? [work] : [];
    });
    const index = works.findIndex((work) => work.slug === slug);
    return (
      <LuquisoundCase
        project={project}
        locale={locale}
        dict={dict}
        nextProject={works[index + 1]}
        preview={preview}
      />
    );
  }

  const projects = await getPortfolioProjects(locale);
  const currentIndex = projects.findIndex((item) => item.slug === slug);
  const nextProject =
    projects.length > 1 ? projects[(currentIndex + 1) % projects.length] : null;

  const meta = [
    { label: dict.work.meta.client, value: client },
    { label: dict.work.meta.year, value: String(year) },
    roles.length > 0 ? { label: dict.work.meta.roles, value: roles.join(", ") } : null,
    scope.length > 0 ? { label: dict.work.meta.scope, value: scope.join(", ") } : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  return (
    <article className="py-16 md:py-24">
      <Container>
        <Link
          href={`/${locale}/proyectos`}
          className="text-sm text-muted transition-colors hover:text-blanco"
        >
          ← {dict.work.backToWork}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="mb-4 text-label text-muted">{dict.work.kinds[kind]}</p>
          <h1 className="text-4xl leading-tight tracking-tight text-balance [overflow-wrap:anywhere] md:text-5xl">
            {title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{summary}</p>
        </header>

        <dl className="mt-12 grid gap-6 border-y border-line py-8 sm:grid-cols-2 md:grid-cols-4">
          {meta.map((item) => (
            <div key={item.label}>
              <dt className="text-xs uppercase tracking-[0.18em] text-muted">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-sm">{item.value}</dd>
            </div>
          ))}
        </dl>

        {url && !preview ? (
          <div className="mt-8">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles("secondary")}
            >
              {dict.work.visitSite} ↗
            </a>
          </div>
        ) : null}
      </Container>

      {preview ? (
        <Container className="mt-14 md:mt-20">
          <ProjectWebPreview
            key={slug}
            preview={preview}
            client={client}
            labels={dict.work.preview}
          />
        </Container>
      ) : cover ? (
        <div className="mt-14 md:mt-20">
          <Container>
            <Image
              src={cover}
              alt={coverAlt ?? ""}
              width={1600}
              height={1040}
              priority
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="w-full rounded-lg bg-ink"
            />
          </Container>
        </div>
      ) : null}

      <Container className="mt-14 md:mt-20">
        <div className="max-w-2xl">
          {/* blockJS: false es necesario, no una comodidad. Por defecto
              next-mdx-remote borra toda expresión JS del MDX, incluidas las de
              los atributos JSX: `<Figure width={1600} />` llega sin width y
              next/image revienta en runtime (el build no lo detecta, porque
              los borradores no se prerenderizan). Ese default protege contra
              MDX de terceros; el nuestro se escribe en este repo y pasa por
              pull request. `blockDangerousJS` sigue en true por defecto, así
              que eval, Function y compañía se siguen bloqueando. */}
          <MDXRemote
            source={project.content}
            components={mdxComponents}
            options={{ blockJS: false }}
          />
          {stack.length > 0 ? (
            <div className="mt-12 border-t border-line pt-6">
              <p className="text-label uppercase text-muted">{dict.work.meta.stack}</p>
              <p className="mt-2 text-body-s text-muted">{stack.join(", ")}</p>
            </div>
          ) : null}
        </div>
      </Container>

      <Container className="mt-16 md:mt-24">
        <div className="grid gap-10 border-t border-line pt-10 md:grid-cols-2">
          <div>
            <h2 className="text-h3">{dict.work.closing.title}</h2>
            <p className="mt-3 max-w-lg text-body-s text-muted">
              {dict.work.closing.description}
            </p>
            <Link
              href={`/${locale}/contacto`}
              data-contact-source="contact-cta"
              className={`${buttonStyles("primary")} mt-6`}
            >
              {dict.contact.ctaButton}
            </Link>
          </div>
          {nextProject ? (
            <div>
              <p className="text-label uppercase text-muted">{dict.work.nextProject}</p>
              <Link
                href={
                  isLuquisoundWork(nextProject.slug)
                    ? `/${locale}${luquisoundBrandPath}`
                    : `/${locale}/proyectos/${nextProject.slug}`
                }
                className="mt-3 block text-h3 transition-colors hover:text-lima"
              >
                {isLuquisoundWork(nextProject.slug)
                  ? dict.work.luquisound.cardTitle
                  : nextProject.frontmatter.title}{" "}
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href={`/${locale}/proyectos`}
                className="mt-6 inline-block text-body-s text-muted transition-colors hover:text-blanco"
              >
                {dict.work.viewAll}
              </Link>
            </div>
          ) : null}
        </div>
      </Container>
    </article>
  );
}
