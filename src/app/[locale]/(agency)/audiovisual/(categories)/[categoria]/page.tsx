import { notFound } from "next/navigation";
import { categories } from "@/components/vnt-proposal/audiovisual-transition";
import { isLocale } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";
import { copy } from "../copy";

export const viewport = { viewportFit: "cover" };
export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((categoria) => ({ categoria }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; categoria: string }>;
}) {
  const { locale, categoria } = await params;
  if (!isLocale(locale) || (categoria !== "automotriz" && categoria !== "producto"))
    notFound();
  const [title, description, end] = copy[locale][categoria];
  return pageMetadata({
    locale,
    path: `/audiovisual/${categoria}`,
    title,
    description: `${description} ${end}`,
    imageAlt: `VNT · ${title}`,
  });
}

export default function Category() {
  // The shared layout renders the selected category without replacing the player.
  return null;
}
