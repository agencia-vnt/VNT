import type { Locale } from "@/i18n/config";

type ToolNote = { name: string; es: string; en: string };

const notes: Record<string, ToolNote[]> = {
  "el-faraon-catering": [
    {
      name: "Astro",
      es: "Genera el menú con el contenido de la última publicación, para que se pueda consultar aunque falle la conexión con la base de datos.",
      en: "Builds the menu from the latest published content so it remains readable if the database is unavailable.",
    },
    {
      name: "Supabase",
      es: "La disponibilidad se actualiza por local sin tener que volver a publicar toda la web.",
      en: "Updates availability by location without republishing the whole site.",
    },
  ],
  "akdemia-autoescuela": [
    {
      name: "MapLibre",
      es: "Muestra la zona de cobertura con los límites barriales de Buenos Aires Data.",
      en: "Displays the service area using neighborhood boundaries from Buenos Aires Data.",
    },
    {
      name: "WhatsApp",
      es: "Permite confirmar con la autoescuela si dan clases en una dirección puntual.",
      en: "Lets visitors ask whether lessons are available at a specific address.",
    },
  ],
  aleatur: [
    {
      name: "Google Sheets",
      es: "Es la fuente maestra del catálogo. El panel permite comparar los datos de la planilla con las fichas publicadas y elegir cuáles actualizar.",
      en: "Provides the master catalog data. The panel compares the spreadsheet with the published product pages so the team can choose which ones to update.",
    },
    {
      name: "WhatsApp",
      es: "Prepara un único mensaje con los productos guardados en «Mi selección».",
      en: "Prepares one message containing the products saved to the visitor’s selection.",
    },
  ],
  argenpel: [
    {
      name: "Catálogo estructurado",
      es: "Los datos y las fotos se mantienen separados de la presentación. Así se pueden corregir las especificaciones sin rehacer las fichas.",
      en: "Product data and images are kept separate from the page layout, so specifications can be corrected without rebuilding listings.",
    },
  ],
  "luquisound-cotizador": [
    {
      name: "Guardado en el navegador",
      es: "Recupera el presupuesto en curso en el mismo dispositivo para seguir editándolo.",
      en: "Restores the quote in progress on the same device so the team can keep editing it.",
    },
    {
      name: "Exportación PNG",
      es: "Genera una imagen compartible con los conceptos y totales, sin los controles del editor.",
      en: "Creates a shareable image with line items and totals, leaving out the editor controls.",
    },
  ],
  luquisound: [
    {
      name: "Galería de fotos y videos",
      es: "Agrupa el material por instalación. Los filtros permiten recorrer los trabajos y los videos solo se reproducen al elegirlos.",
      en: "Groups media by installation. Visitors can filter the work and choose when to play each video.",
    },
  ],
  "mat-pilates": [
    {
      name: "Motion",
      es: "Acompaña la navegación con transiciones y contempla la preferencia de movimiento reducido.",
      en: "Adds transitions to the browsing experience while respecting reduced-motion preferences.",
    },
    {
      name: "Programación compartida",
      es: "La ficha de cada clase y la grilla semanal leen los mismos horarios, así no hay que mantener dos versiones.",
      en: "Class descriptions and the weekly schedule read from the same timetable, so there are no separate versions to maintain.",
    },
  ],
  "rodrigo-stampone": [
    {
      name: "Sanity",
      es: "Desde el panel se pueden publicar y destacar fechas, separar borradores y actualizar los enlaces de la agenda.",
      en: "The dashboard lets the team publish and feature dates, manage drafts, and update links in the schedule.",
    },
  ],
};

export function getProjectToolNotes(slug: string, locale: Locale) {
  return Object.hasOwn(notes, slug)
    ? notes[slug].map((note) => ({ name: note.name, description: note[locale] }))
    : [];
}
