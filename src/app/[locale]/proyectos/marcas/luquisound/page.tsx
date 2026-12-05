import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { luquisoundBrandPath, luquisoundWorkSlugs } from "@/lib/luquisound";
import { pageMetadata } from "@/lib/metadata";
import { getAllProjects } from "@/lib/projects";

type PageParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const copy = dict.work.luquisound;
  return pageMetadata({
    locale,
    path: luquisoundBrandPath,
    title: copy.pageTitle,
    description: copy.pageSummary,
    image: {
      url: "/projects/luquisound/mustang-taller.webp",
      alt: copy.coverAlt,
    },
    imageAlt: dict.meta.ogAlt,
  });
}

export default async function LuquisoundPage({ params }: PageParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const copy = dict.work.luquisound;
  const projects = await getAllProjects(locale);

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
          <p className="mb-4 text-label uppercase text-lima">{copy.eyebrow}</p>
          <h1 className="text-display">{copy.pageTitle}</h1>
          <p className="mt-5 text-body text-muted">{copy.pageSummary}</p>
        </header>

        <div className="mt-8 grid items-center gap-6 md:grid-cols-2 md:gap-12">
          <p className="max-w-xl text-body-s leading-relaxed text-muted">{copy.intro}</p>
          <div className="relative h-40 overflow-hidden rounded-lg bg-ink-elev md:h-52 xl:h-64">
            <Image
              src="/projects/luquisound/mustang-piso.webp"
              alt={copy.imageAlt}
              fill
              priority
              sizes="(min-width: 1440px) 600px, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <section className="mt-10 md:mt-14" aria-labelledby="luquisound-works">
          <h2 id="luquisound-works" className="text-h2">
            {copy.worksTitle}
          </h2>
          <div className="mt-8 grid gap-x-10 md:grid-cols-2">
            {luquisoundWorkSlugs.map((slug) => {
              const project = projects.find((item) => item.slug === slug);
              if (!project) return null;

              return (
                <Link
                  key={slug}
                  href={`/${locale}/proyectos/${slug}`}
                  className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 border-t border-line py-6"
                >
                  <h3 className="text-h3 transition-colors group-hover:text-lima">
                    {project.frontmatter.title}
                  </h3>
                  <span aria-hidden="true" className="text-h3 text-lima">
                    ↗
                  </span>
                  <p className="col-start-1 text-body-s text-muted">
                    {copy.workDescriptions[slug]}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
          <p className="max-w-lg text-sm text-muted">{copy.credit}</p>
          <Link
            href={`/${locale}/contacto`}
            data-contact-source="contact-cta"
            className={buttonStyles("primary")}
          >
            {copy.contactCta} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </Container>
    </article>
  );
}
