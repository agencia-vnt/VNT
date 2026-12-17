import { notFound } from "next/navigation";
import { CategoryVideo } from "@/components/vnt-proposal/audiovisual-client";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { ProposalScreenLink } from "@/components/vnt-proposal/screen-transition";
import { isLocale } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";
import "../audiovisual.css";

const keys = ["automotriz", "producto"] as const;
const copy = {
  es: {
    automotriz: [
      "Automotriz",
      "Vehículos en movimiento, reflejos",
      "y detalles de carrocería y taller.",
    ],
    producto: [
      "Producto",
      "Materiales, texturas y luz",
      "para mostrar el producto de cerca.",
    ],
  },
  en: {
    automotriz: [
      "Automotive",
      "Vehicles in motion, bodywork reflections",
      "and details from the workshop.",
    ],
    producto: [
      "Product",
      "Materials, textures and light",
      "bring each product into focus.",
    ],
  },
};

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

export default async function Category({
  params,
}: {
  params: Promise<{ locale: string; categoria: string }>;
}) {
  const { locale, categoria } = await params;
  if (!isLocale(locale) || (categoria !== "automotriz" && categoria !== "producto"))
    notFound();
  const es = locale === "es";
  return (
    <div className="vnt-proposal av-shell">
      <ProposalHeader locale={locale} active="audiovisual" />
      <section className="av-category-grid vp-bound">
        <div className="av-category-copy">
          <div className="vp-case-top av-back">
            <ProposalScreenLink className="vp-case-back" href={`/${locale}/audiovisual`}>
              <span aria-hidden="true">←</span> {es ? "Volver" : "Back"}
            </ProposalScreenLink>
          </div>
          <h1 data-vp-page-piece="arrived">{copy[locale][categoria][0]}</h1>
          <nav
            className="av-tabs"
            data-vp-page-piece="arrived"
            aria-label={es ? "Categorías de video" : "Video categories"}
          >
            {keys.map((key) => (
              <ProposalScreenLink
                key={key}
                href={`/${locale}/audiovisual/${key}`}
                className="vp-compact av-button"
                aria-current={key === categoria ? "page" : undefined}
              >
                {copy[locale][key][0]}
                <span aria-hidden="true">↗</span>
              </ProposalScreenLink>
            ))}
          </nav>
          <p data-vp-page-piece="arrived">
            <span>{copy[locale][categoria][1]}</span>{" "}
            <span>{copy[locale][categoria][2]}</span>
          </p>
        </div>
        <div className="av-category-player" data-vp-page-piece="arrived">
          <CategoryVideo
            key={categoria}
            category={categoria}
            title={copy[locale][categoria][0]}
          />
        </div>
      </section>
    </div>
  );
}
