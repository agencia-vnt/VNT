import Image from "next/image";
import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { HomeSpotlight } from "@/components/vnt-proposal/home-spotlight";
import { isLocale } from "@/i18n/config";

export default async function PreviewHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <section className="vp-home">
      <HomeSpotlight />
      <ProposalHeader locale={locale} active="inicio" />
      <h1 className="vp-home-mark">
        <Image
          src="/vista-vnt/vnt-lockup.svg"
          alt="VNT Agencia"
          draggable={false}
          width={754}
          height={322}
          priority
        />
      </h1>
      <footer className="vp-home-foot vp-bound">
        <span>
          {locale === "es"
            ? "Diseño y desarrollo digital"
            : "Digital design and development"}
        </span>
        <span>Buenos Aires, AR</span>
      </footer>
    </section>
  );
}
