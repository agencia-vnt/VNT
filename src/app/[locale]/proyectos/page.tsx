import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LuquisoundCard } from "@/components/luquisound-card";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/ui/reveal";
import { Section, SectionHeading } from "@/components/ui/section";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isLuquisoundWork } from "@/lib/luquisound";
import { pageMetadata } from "@/lib/metadata";
import { getPortfolioProjects } from "@/lib/projects";

type PageParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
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

export default async function ProjectsPage({ params }: PageParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const projects = await getPortfolioProjects(locale);

  return (
    <Section className="cover-scroll-clean">
      <SectionHeading as="h1" title={dict.work.title} intro={dict.work.intro} />

      {projects.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-line p-8 text-sm text-muted">
          {dict.work.empty}
        </p>
      ) : (
        <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.06} className="h-full">
              {isLuquisoundWork(project.slug) ? (
                <LuquisoundCard locale={locale} labels={dict.work.luquisound} />
              ) : (
                <ProjectCard
                  project={project}
                  locale={locale}
                  dict={dict}
                  headingLevel="h2"
                  priority={index === 0}
                  sizes="(min-width: 1440px) 400px, (min-width: 1280px) calc((100vw - 240px) / 3), (min-width: 1024px) calc((100vw - 208px) / 3), (min-width: 768px) calc((100vw - 120px) / 2), calc(100vw - 48px)"
                />
              )}
            </Reveal>
          ))}
        </div>
      )}
    </Section>
  );
}
