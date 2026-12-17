import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/app/globals.css";
import { hostGrotesk } from "@/app/fonts";
import { ContactAnalytics } from "@/components/contact-analytics";
import { EmbeddedNavigation } from "@/components/embedded-navigation";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SignatureArrival } from "@/components/signature-arrival";
import { ProposalScreenTransition } from "@/components/vnt-proposal/screen-transition";
import { isLocale, localeMap, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";

type LayoutParams = { params: Promise<{ locale: string }> };

/** Sólo existen los idiomas declarados; cualquier otro prefijo es 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return {
    ...pageMetadata({
      locale,
      title: dict.meta.title,
      description: dict.meta.description,
      imageAlt: dict.meta.ogAlt,
    }),
    title: {
      default: dict.meta.title,
      // Las páginas internas sólo declaran su título; el sufijo lo pone esto.
      template: `%s — ${siteConfig.name}`,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutParams & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <html
      lang={localeMap[locale]}
      className={hostGrotesk.variable}
      suppressHydrationWarning
    >
      <head>
        <EmbeddedNavigation />

        {/* Sin JavaScript no hay IntersectionObserver, así que las
            animaciones de entrada nunca dispararían y el contenido quedaría
            invisible. Esto lo fuerza a verse. */}
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-lima focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
        >
          {dict.nav.skipToContent}
        </a>

        <Header locale={locale} dict={dict} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer dict={dict} />

        <ProposalScreenTransition />
        <SignatureArrival />
        <Analytics />
        <ContactAnalytics locale={locale} />
      </body>
    </html>
  );
}
