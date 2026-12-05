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
    services: [
      [
        "Sitios web y landings",
        "Mostrá qué hacés y facilitá que tus clientes te contacten. Si necesitás un catálogo, organizamos tus productos con categorías, filtros y fichas.",
      ],
      [
        "Mantenimiento y mejoras",
        "Si el proyecto necesita ajustes o funciones nuevas después del lanzamiento, podemos seguir acompañándote.",
      ],
      [
        "Sistemas a medida",
        "Turnos, cotizadores y paneles de gestión. Diseñamos la herramienta alrededor de cómo trabaja tu equipo.",
      ],
      [
        "Puesta en marcha",
        "Nos ocupamos de publicar el sitio y configurar el dominio, las métricas y las bases para que lo encuentren en buscadores.",
      ],
    ],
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
    services: [
      [
        "Websites and landing pages",
        "Show what you do and make it easy for customers to get in touch. We can organize your catalog with categories, filters, and product pages.",
      ],
      [
        "Maintenance and improvements",
        "We can stay involved after launch if your project needs changes or new features.",
      ],
      [
        "Custom systems",
        "Booking tools, quote calculators, and admin dashboards built around how your team works.",
      ],
      [
        "Launch",
        "We publish the site and set up the domain, analytics, and the basics for search visibility.",
      ],
    ],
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
    description: es
      ? "Diseño y desarrollo digital para negocios: conocé la agencia y cómo trabajamos."
      : "Digital design and development for businesses: meet the agency and see how we work.",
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
                <Link href={`/${locale}/contacto`} className="vp-compact vp-banner-link">
                  {es ? "Hablemos" : "Let’s talk"} <span aria-hidden="true">↗</span>
                </Link>
                <p className="vp-studio-social">
                  <span>
                    {es ? "O escribinos a" : "Or email us at"}{" "}
                    <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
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
            unoptimized
            priority
          />
        }
      >
        <ul className="vp-services">
          {t.services.map(([title, desc]) => (
            <li key={title}>
              <h2>{title}</h2>
              <p>{desc}</p>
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
