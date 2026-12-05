import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxComponents } from "@/components/mdx";
import { ProjectWebPreview } from "@/components/project-web-preview";
import { Container } from "@/components/ui/container";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { luquisoundBrandPath } from "@/lib/luquisound";
import type { ProjectPreview } from "@/lib/project-previews";
import type { Project } from "@/lib/projects";

type LuquisoundCaseProps = {
  project: Project;
  locale: Locale;
  dict: Dictionary;
  nextProject?: Project;
  preview?: ProjectPreview;
};

export function LuquisoundCase({
  project,
  locale,
  dict,
  nextProject,
  preview,
}: LuquisoundCaseProps) {
  const labels = dict.work.luquisound;
  const workLabel = labels.workLabels[project.slug as keyof typeof labels.workLabels];

  return (
    <article className="py-16 md:py-24">
      <Container>
        <Link
          href={`/${locale}${luquisoundBrandPath}`}
          className="text-body-s text-muted transition-colors hover:text-lima"
        >
          ← {labels.backToBrand}
        </Link>
        <header className="mt-8 max-w-4xl">
          <p className="mb-4 text-label uppercase text-lima">
            {project.frontmatter.client} · {workLabel}
          </p>
          <h1 className="text-display text-balance [overflow-wrap:anywhere]">
            {project.frontmatter.title}
          </h1>
          <p className="mt-5 max-w-3xl text-body leading-relaxed text-muted">
            {project.frontmatter.summary}
          </p>
        </header>

        <div className="mt-12 md:mt-16">
          <MDXRemote
            source={project.content}
            components={mdxComponents}
            options={{ blockJS: false }}
          />
        </div>

        {preview ? (
          <div className="mt-14 md:mt-20">
            <ProjectWebPreview
              preview={preview}
              client={project.frontmatter.client}
              labels={dict.work.preview}
            />
          </div>
        ) : null}

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-line pt-6 md:mt-16">
          <Link
            href={`/${locale}${luquisoundBrandPath}`}
            className="text-body-s transition-colors hover:text-lima"
          >
            ← {labels.backToBrand}
          </Link>
          <Link
            href={nextProject ? `/${locale}/proyectos/${nextProject.slug}` : `/${locale}`}
            className="text-body-s transition-colors hover:text-lima"
          >
            {nextProject ? nextProject.frontmatter.title : labels.backToHome}{" "}
            <span aria-hidden="true" className="text-lima">
              →
            </span>
          </Link>
        </footer>
      </Container>
    </article>
  );
}
