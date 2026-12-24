"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Locale, localeLabels, locales, switchLocalePath } from "@/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Mantiene la ruta y sólo cambia el prefijo de idioma:
 * /es/proyectos/foo -> /en/proyectos/foo
 */
export function LocaleSwitcher({
  current,
  label,
  path,
}: {
  current: Locale;
  label: string;
  path?: string;
}) {
  const pathname = usePathname();

  // Es un <nav> propio, no un <div>: cambiar de idioma es navegación, y así
  // un lector de pantalla lo anuncia como tal y lo puede saltear.
  return (
    <nav aria-label={label} className="flex items-center text-label uppercase">
      {locales.map((locale, index) => (
        <span key={locale} className="flex items-center">
          {index > 0 ? <span className="hidden text-line sm:inline">/</span> : null}
          <Link
            href={switchLocalePath(path ?? pathname, locale)}
            hrefLang={locale}
            aria-current={locale === current ? "true" : undefined}
            className={cn(
              "min-h-11 min-w-11 items-center justify-center rounded transition-colors sm:flex",
              locale === current
                ? "hidden text-blanco"
                : "flex text-muted hover:text-blanco",
            )}
          >
            {localeLabels[locale]}
          </Link>
        </span>
      ))}
    </nav>
  );
}
