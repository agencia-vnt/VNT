import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AudiovisualStage } from "@/components/vnt-proposal/audiovisual-stage";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { copy } from "./copy";
import "../audiovisual.css";

export default async function AudiovisualCategoryLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { audiovisual } = await getDictionary(locale);

  return (
    <AudiovisualStage
      header={<ProposalHeader locale={locale} active="audiovisual" />}
      locale={locale}
      copy={copy[locale]}
      clips={audiovisual.clips}
    >
      {children}
    </AudiovisualStage>
  );
}
