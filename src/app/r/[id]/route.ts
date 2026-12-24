import path from "node:path";
import { defaultLocale, isLocale, locales } from "@/i18n/config";
import {
  getLuquisoundTools,
  luquisoundToolSlugs,
  luquisoundToolsSlug,
} from "@/lib/luquisound";
import { createProjectContent, isPublished } from "@/lib/project-content";
import { signatureRedirect } from "@/lib/signature";
import { signatureDependencies } from "@/lib/signature-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

type Context = { params: Promise<{ id: string }> };

const content = createProjectContent({
  contentDir: path.join(process.cwd(), "content", "projects"),
  publicDir: path.join(process.cwd(), "public"),
  locales,
  defaultLocale,
  // Las imágenes se validan durante el build y pueden quedar fuera del bundle de esta ruta.
  production: false,
});

async function isPublishedProject(slug: string, locale: string) {
  if (!isLocale(locale)) return false;
  if (slug === luquisoundToolsSlug) {
    const projects = await Promise.all(
      luquisoundToolSlugs.map((toolSlug) => content.getProject(toolSlug, locale)),
    );
    const localized = projects.flatMap((project) =>
      project?.locale === locale ? [project] : [],
    );
    return getLuquisoundTools(localized).length > 0;
  }
  const project = await content.getProject(slug, locale);
  return project?.locale === locale && isPublished(project, true);
}

export async function GET(request: Request, { params }: Context) {
  const { id } = await params;
  return signatureRedirect(request, id, {
    ...signatureDependencies(),
    isPublishedProject,
  });
}

export async function HEAD(request: Request, context: Context) {
  return GET(request, context);
}
