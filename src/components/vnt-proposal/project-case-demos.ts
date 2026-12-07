import type { Locale } from "@/i18n/config";

type DemoImage = { src: string; width: number; height: number; captureWidth?: number };
type DemoText = { label: string; alt: string };
type DemoAsset = DemoImage & Record<Locale, DemoText>;
export type DemoScreen = DemoImage & DemoText;

const demos: Record<string, [DemoAsset, DemoAsset]> = {
  "luquisound-cotizador": [
    {
      src: "/projects/luquisound-cotizador/mobile.webp",
      width: 390,
      height: 844,
      es: {
        label: "Editor",
        alt: "Cotizador de Luquisound con un presupuesto de ejemplo abierto en el celular.",
      },
      en: {
        label: "Editor",
        alt: "Luquisound’s mobile quote editor with a sample quote open. Interface in Spanish.",
      },
    },
    {
      src: "/projects/luquisound-cotizador/output.webp",
      width: 1080,
      height: 1401,
      es: {
        label: "Propuesta",
        alt: "Presupuesto de ejemplo exportado como imagen para el cliente.",
      },
      en: {
        label: "Quote",
        alt: "The sample quote exported as an image for the customer. Interface in Spanish.",
      },
    },
  ],
  "luquisound-ot": [
    {
      src: "/projects/luquisound-ot/acordado.webp",
      width: 860,
      height: 1456,
      captureWidth: 430,
      es: {
        label: "Presupuesto acordado",
        alt: "Orden 42 de ejemplo. El presupuesto incluye seis placas de insonorización y la instalación en las dos puertas delanteras.",
      },
      en: {
        label: "Agreed quote",
        alt: "Sample work order 42. The quote covers six soundproofing sheets and installation in both front doors. Interface in Spanish.",
      },
    },
    {
      src: "/projects/luquisound-ot/realizado.webp",
      width: 860,
      height: 2210,
      captureWidth: 430,
      es: {
        label: "Trabajo realizado",
        alt: "Historial de la orden 42 de ejemplo con el presupuesto acordado, la colocación de las placas y el armado de los paneles delanteros.",
      },
      en: {
        label: "Completed work",
        alt: "Sample work order 42 shows the agreed quote, the fitted soundproofing sheets and the reassembled front door panels. Interface in Spanish.",
      },
    },
  ],
  "luquisound-laboratorio": [
    {
      src: "/projects/luquisound-laboratorio/consulta.webp",
      width: 780,
      height: 1688,
      captureWidth: 390,
      es: {
        label: "Consulta",
        alt: "Ante una consulta de audio, el borrador pide marca y modelo, año y mejora buscada, y cita la ficha S1.",
      },
      en: {
        label: "Question",
        alt: "The sample car audio draft asks for the make, model, year and desired upgrade, and cites source S1. Interface in Spanish.",
      },
    },
    {
      src: "/projects/luquisound-laboratorio/fuente.webp",
      width: 780,
      height: 1840,
      captureWidth: 390,
      es: {
        label: "Fuente citada",
        alt: "Ficha de ejemplo «Datos para una primera consulta», revisión 2, con los tres datos que pide el borrador.",
      },
      en: {
        label: "Cited source",
        alt: "Revision 2 of the sample first-inquiry reference card lists the three details requested in the draft. Interface in Spanish.",
      },
    },
  ],
};

export function getProjectDemo(slug: string, locale: Locale): DemoScreen[] | undefined {
  if (!Object.hasOwn(demos, slug)) return undefined;
  return demos[slug].map((screen) => ({
    src: screen.src,
    width: screen.width,
    height: screen.height,
    captureWidth: screen.captureWidth,
    ...screen[locale],
  }));
}
