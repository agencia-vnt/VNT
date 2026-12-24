import Image from "next/image";
import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { HomeSpotlight } from "@/components/vnt-proposal/home-spotlight";
import { ProposalHomeLink } from "@/components/vnt-proposal/projects-link";
import { isLocale } from "@/i18n/config";
import { siteConfig } from "@/site.config";

export default async function PreviewHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const agency = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: siteConfig.url,
    logo: new URL("/vista-vnt/vnt-logo.svg", siteConfig.url).href,
    email: siteConfig.email,
    sameAs: Object.values(siteConfig.social).filter(Boolean),
  };
  return (
    <div className="vp-home">
      <script type="application/ld+json">
        {JSON.stringify(agency).replace(/</g, "\\u003c")}
      </script>
      <HomeSpotlight />
      <ProposalHeader locale={locale} active="inicio" />
      <main id="contenido" className="vp-home-mark" tabIndex={-1}>
        <h1>
          <Image
            src="/vista-vnt/vnt-lockup.svg"
            alt={siteConfig.legalName}
            draggable={false}
            width={754}
            height={322}
            priority
          />
        </h1>
      </main>
      <footer className="vp-home-foot vp-bound">
        <ProposalHomeLink href={`/${locale}/empresa`}>
          {locale === "es"
            ? "Diseño y desarrollo digital"
            : "Digital design and development"}
        </ProposalHomeLink>
        <span>Buenos Aires, AR</span>
      </footer>
    </div>
  );
}
