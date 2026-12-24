import type { Project } from "./project-content";

export const luquisoundBrandPath = "/proyectos/marcas/luquisound";
export const luquisoundToolsSlug = "luquisound-herramientas";

export const luquisoundToolSlugs = [
  "luquisound-cotizador",
  "luquisound-ot",
  "luquisound-laboratorio",
] as const;

export const luquisoundWorkSlugs = ["luquisound", ...luquisoundToolSlugs] as const;

export function isLuquisoundWork(slug: string): boolean {
  return luquisoundWorkSlugs.some((workSlug) => workSlug === slug);
}

export function getLuquisoundTools(projects: readonly Project[]) {
  return luquisoundToolSlugs.flatMap((slug) =>
    projects.filter((project) => project.slug === slug && !project.frontmatter.draft),
  );
}

type PortfolioEntry = { slug: string; project: Project | null };

const portfolioOrder = [
  "luquisound",
  luquisoundToolsSlug,
  "rodrigo-stampone",
  "el-faraon-catering",
  "argenpel",
  "mat-pilates",
  "akdemia-autoescuela",
  "aleatur",
];

/** Mantiene la selección histórica y añade los casos según el orden del contenido. */
export function getPortfolioEntries(projects: readonly Project[]): PortfolioEntry[] {
  const entries = new Map<string, PortfolioEntry>();
  for (const project of projects) {
    if (
      !project.frontmatter.draft &&
      !luquisoundToolSlugs.some((slug) => slug === project.slug)
    ) {
      entries.set(project.slug, { slug: project.slug, project });
    }
  }
  if (getLuquisoundTools(projects).length > 0) {
    entries.set(luquisoundToolsSlug, { slug: luquisoundToolsSlug, project: null });
  }
  return [
    ...portfolioOrder.flatMap((slug) => {
      const entry = entries.get(slug);
      return entry ? [entry] : [];
    }),
    ...[...entries.values()].filter(({ slug }) => !portfolioOrder.includes(slug)),
  ];
}
