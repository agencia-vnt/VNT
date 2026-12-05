export const luquisoundBrandPath = "/proyectos/marcas/luquisound";

export const luquisoundWorkSlugs = [
  "luquisound",
  "luquisound-cotizador",
  "luquisound-ot",
  "luquisound-laboratorio",
] as const;

export function isLuquisoundWork(slug: string): boolean {
  return luquisoundWorkSlugs.some((workSlug) => workSlug === slug);
}
