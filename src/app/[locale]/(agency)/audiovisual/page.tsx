import { notFound } from "next/navigation";
import { AudiovisualIntro } from "@/components/vnt-proposal/audiovisual-client";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { isLocale } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";
import "./audiovisual.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const es = locale === "es";
  return pageMetadata({
    locale,
    path: "/audiovisual",
    title: es ? "Producciones audiovisuales" : "Audiovisual productions",
    description: es
      ? "Producimos contenido audiovisual para marcas. Desde tomas sueltas hasta piezas listas para redes."
      : "We produce audiovisual content for brands, from individual shots to social-ready videos.",
    imageAlt: es
      ? "VNT Agencia · Producciones audiovisuales"
      : "VNT Agency · Audiovisual productions",
  });
}

export default async function Audiovisual({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div className="vnt-proposal av-shell av-cover">
      <ProposalHeader locale={locale} active="audiovisual" />
      <AudiovisualIntro locale={locale} />
    </div>
  );
}
