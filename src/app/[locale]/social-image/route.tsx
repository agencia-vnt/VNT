import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { siteSocialImage } from "@/lib/metadata";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // Conserva las URLs usadas en otros sitios y compartidos anteriores.
  const image = await readFile(join(process.cwd(), "public", siteSocialImage.url));
  return new Response(Uint8Array.from(image), {
    headers: { "Content-Type": siteSocialImage.type },
  });
}
