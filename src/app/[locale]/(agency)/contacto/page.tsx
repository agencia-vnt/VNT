import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { ContactScreen } from "@/components/vnt-proposal/contact-screen";
import { ProposalForm } from "@/components/vnt-proposal/form";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/contacto",
    title: dict.contact.title,
    description: dict.contact.intro,
    imageAlt: dict.meta.ogAlt,
  });
}

export default async function PreviewContact({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const es = locale === "es";
  const dict = await getDictionary(locale);
  return (
    <>
      <ProposalHeader locale={locale} active="contacto" />
      <ContactScreen es={es} email={siteConfig.email}>
        <ProposalForm es={es} email={siteConfig.email} messages={dict.contact.form} />
      </ContactScreen>
    </>
  );
}
