import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProposalHeader } from "@/components/vnt-proposal/chrome";
import { StudioScreen } from "@/components/vnt-proposal/studio-title";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";

const copy = {
  es: {
    title: ["Qué podemos hacer", "por tu negocio"],
    method: "Cómo trabajamos",
    photo: "Notebook con el logo de VNT Agencia sobre una pantalla violeta",
    steps: [
      [
        "Un equipo, de principio a fin",
        "Diseñamos y desarrollamos juntos. Hablás directo con quienes hacen el proyecto.",
      ],
      [
        "A la medida de tu negocio",
        "Partimos de lo que necesitás resolver: una web, un catálogo o una herramienta.",
      ],
      [
        "Listo para usar",
        "Publicamos el proyecto y te mostramos cómo manejar lo que quieras actualizar.",
      ],
    ],
  },
  en: {
    title: ["What we can build", "for your business"],
    method: "How we work",
    photo: "Laptop displaying the VNT Agency logo on a violet screen",
    steps: [
      [
        "One team from start to finish",
        "We design and build together. You talk directly to the people making your project.",
      ],
      [
        "Built around your business",
        "We start with what you need to solve: a website, catalog, or tool.",
      ],
      ["Ready to use", "We launch the project and show you how to update what you need."],
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const es = locale === "es";
  const dictionary = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/empresa",
    title: es ? "Agencia" : "Agency",
    description: dictionary.services.intro,
    imageAlt: dictionary.meta.ogAlt,
  });
}

export default async function PreviewStudio({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const { services } = await getDictionary(locale);
  const es = locale === "es";
  return (
    <>
      <ProposalHeader locale={locale} active="empresa" />
      <StudioScreen
        lines={t.title}
        next={
          locale === "es"
            ? ["Diseño & desarrollo", "digital"]
            : ["Design &", "digital development"]
        }
        label={
          locale === "es" ? "Servicios y cómo trabajamos" : "Services and how we work"
        }
        banner={
          <div className="vp-bound vp-banner-inner">
            <div className="vp-banner-copy">
              <h2 className="vp-display" id="vp-banner-title">
                {es ? "Trabajemos juntos" : "Let’s work together"}
              </h2>
              <p>
                {es
                  ? "¿Necesitás una web nueva o querés simplificar un proceso de tu negocio? Contanos qué querés resolver."
                  : "Need a new website or a simpler way to run part of your business? Tell us what you want to solve."}
              </p>
              <div className="vp-banner-actions">
                <Link
                  href={`/${locale}/contacto`}
                  className="vp-compact vp-banner-link"
                  data-contact-source="contact-cta"
                >
                  {es ? "Hablemos" : "Let’s talk"} <span aria-hidden="true">↗</span>
                </Link>
                <p className="vp-studio-social">
                  <span>
                    {es ? "O escribinos a" : "Or email us at"}{" "}
                    <a
                      href={`mailto:${siteConfig.email}`}
                      data-contact-source="contact-cta"
                    >
                      {siteConfig.email}
                    </a>
                  </span>
                  <a
                    className="vp-studio-instagram"
                    href={siteConfig.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram <span aria-hidden="true">↗</span>
                  </a>
                </p>
              </div>
            </div>
            <Image
              className="vp-banner-mark"
              src="/brand/isotipo-lime.svg"
              alt=""
              width={174}
              height={130}
            />
          </div>
        }
        picture={
          <Image
            src="/vista-vnt/vnt-macbook-original.webp"
            alt={t.photo}
            width={2048}
            height={1365}
            sizes="(max-width: 800px) 89vw, (max-width: 1440px) 36vw, 516px"
            priority
          />
        }
      >
        <ul className="vp-services">
          {services.items.map(({ title, description }) => (
            <li key={title}>
              <h2>{title}</h2>
              <p>{description}</p>
            </li>
          ))}
        </ul>
        <section className="vp-method">
          <h2>{t.method}</h2>
          <ol>
            {t.steps.map(([title, desc], idx) => (
              <li key={title}>
                <span className="vp-step-index" aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </li>
            ))}
          </ol>
        </section>
      </StudioScreen>
    </>
  );
}
