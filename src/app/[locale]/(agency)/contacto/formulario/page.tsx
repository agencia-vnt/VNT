import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { ProposalForm } from "@/components/vnt-proposal/form";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";

type ContactPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ContactPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  return {
    ...pageMetadata({
      locale,
      path: "/contacto",
      title: dict.contact.title,
      description: dict.contact.intro,
      imageAlt: dict.meta.ogAlt,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function StandaloneContactPage({ params }: ContactPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  return (
    <>
      <ProposalHeader locale={locale} active="contacto" />
      <main id="contenido" tabIndex={-1} className="vp-bound vp-contact" data-open="true">
        <h1 className="sr-only">{dict.contact.title}</h1>
        <div className="vp-scroll-frame vp-contact-form-frame">
          <section
            id="formulario"
            className="vp-scroll-pane"
            data-vp-scroll
            aria-label={dict.contact.title}
            tabIndex={-1}
          >
            <ProposalForm
              es={locale === "es"}
              email={siteConfig.email}
              messages={dict.contact.form}
              standalone
            />
          </section>
        </div>
      </main>
    </>
  );
}
