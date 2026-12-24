import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getLuquisoundTools, luquisoundToolsSlug } from "@/lib/luquisound";
import { languageAlternates } from "@/lib/metadata";
import { getAllProjects } from "@/lib/projects";
import { siteConfig } from "@/site.config";

/** Rutas fijas del sitio, sin el prefijo de idioma. */
const staticPaths = [
  "",
  "/proyectos",
  "/empresa",
  "/audiovisual",
  "/audiovisual/automotriz",
  "/audiovisual/producto",
  "/contacto",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await Promise.all(
    locales.map(async (locale) => {
      const projects = await getAllProjects(locale);
      const paths = [...staticPaths];
      if (getLuquisoundTools(projects).length)
        paths.push(`/proyectos/${luquisoundToolsSlug}`);
      // La fecha de compilación no indica la última edición de una página.
      return [
        ...paths.map((path) => ({
          url: `${siteConfig.url}/${locale}${path}`,
          alternates: { languages: languageAlternates(path) },
          changeFrequency: "monthly" as const,
          priority: path === "" ? 1 : 0.7,
        })),
        ...projects.map(({ slug }) => ({
          url: `${siteConfig.url}/${locale}/proyectos/${slug}`,
          alternates: { languages: languageAlternates(`/proyectos/${slug}`) },
          changeFrequency: "yearly" as const,
          priority: 0.8,
        })),
      ];
    }),
  );
  return pages.flat();
}
