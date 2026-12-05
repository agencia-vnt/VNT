import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { luquisoundBrandPath } from "@/lib/luquisound";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  labels: Dictionary["work"]["luquisound"];
  featured?: boolean;
};

export function LuquisoundCard({ locale, labels, featured = false }: Props) {
  const Heading = featured ? "h3" : "h2";

  return (
    <article className="h-full">
      <Link
        href={`/${locale}${luquisoundBrandPath}`}
        className={cn(
          "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ink-elev transition-colors hover:border-violeta",
          featured && "md:grid md:grid-cols-2",
        )}
      >
        <div
          className={cn(
            "relative aspect-[20/13] overflow-hidden bg-ink",
            featured && "md:aspect-auto md:min-h-80 lg:min-h-96",
          )}
        >
          <Image
            fill
            src="/projects/luquisound/mustang-taller.webp"
            alt={labels.coverAlt}
            sizes={
              featured
                ? "(min-width: 1440px) 640px, (min-width: 768px) 50vw, 100vw"
                : "(min-width: 1440px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            }
            className="object-cover"
          />
        </div>
        <div
          className={cn(
            "flex flex-1 flex-col items-start gap-3 p-6",
            featured && "justify-center gap-5 md:p-10 lg:p-14",
          )}
        >
          <p className="text-label uppercase text-lima">{labels.cardLabel}</p>
          <Heading className={featured ? "text-h2" : "text-h3"}>
            {labels.cardTitle}
          </Heading>
          <p className={cn("text-body-s text-muted", featured && "max-w-lg text-body")}>
            {labels.cardSummary}
          </p>
          <span
            className={
              featured
                ? buttonStyles("primary", "mt-2 normal-case group-hover:bg-blanco")
                : "mt-auto pt-3 text-body-s font-medium text-lima"
            }
          >
            {labels.cardCta} <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
