import type { Locale } from "@/i18n/config";

type ToolNote = { name: string; es: string; en: string };

const notes: Record<string, ToolNote[]> = {
  "el-faraon-catering": [
    {
      name: "Astro",
      es: "Genera una copia del menú publicado. Los platos y precios siguen a la vista aunque se interrumpa la conexión con la base de datos.",
      en: "Builds a copy of the published menu. Dishes and prices stay visible even if the database connection drops.",
    },
    {
      name: "Supabase",
      es: "Guarda la disponibilidad por comedor. Al abrir el QR, el menú consulta qué platos puede servir ese local.",
      en: "Stores availability for each dining room. When a diner scans the QR code, the menu checks which dishes that location can serve.",
    },
  ],
  "akdemia-autoescuela": [
    {
      name: "Astro",
      es: "Entrega la lista de barrios con el texto de la web. Se puede consultar incluso mientras carga el mapa.",
      en: "Delivers the neighborhood list with the page text, so visitors can check it even while the map loads.",
    },
    {
      name: "MapLibre GL JS",
      es: "Dibuja la zona de clases con los límites barriales de Buenos Aires Data. El mapa interactivo se carga al acercarse a esa sección.",
      en: "Maps the teaching area using neighborhood boundaries from Buenos Aires Data. The interactive map loads as visitors approach the section.",
    },
  ],
  aleatur: [
    {
      name: "Google Sheets + Google Drive",
      es: "La planilla maestra aporta los datos de cada fragancia y Drive guarda las fotos originales. El panel reúne ambos para revisar cada ficha antes de publicarla.",
      en: "The master sheet holds fragrance details and Drive holds the original photos. The dashboard brings them together so the team can review each listing before publishing.",
    },
    {
      name: "PostgreSQL",
      es: "Conserva el borrador compartido y el historial de publicaciones. El equipo puede ver qué cambio se envió y cuándo se verificó en la tienda.",
      en: "Keeps the shared draft and publishing history. The team can see which change was sent and when it was verified on the storefront.",
    },
  ],
  argenpel: [
    {
      name: "Next.js + TypeScript",
      es: "El catálogo se genera a partir de una ficha de datos por producto. Al corregir un peso o una presentación, la siguiente publicación toma el valor de esa misma ficha.",
      en: "The catalog builds from a single record per product. When a weight or pack size changes, the next release picks up the value from that record.",
    },
  ],
  "luquisound-cotizador": [
    {
      name: "Cloudflare Workers + D1",
      es: "Workers controla el acceso al tablero privado y D1 conserva los presupuestos. El equipo puede abrir en otro dispositivo lo que guardó desde el celular.",
      en: "Workers controls access to the private board and D1 stores the quotes. Staff can reopen a quote on another device after saving it from a phone.",
    },
    {
      name: "Canvas API",
      es: "Dibuja los conceptos y totales en un PNG listo para enviar. El taller elige si la imagen también muestra las señas y el saldo.",
      en: "Draws the line items and totals as a PNG ready to send. Staff choose whether the image also shows deposits and the remaining balance.",
    },
  ],
  "luquisound-ot": [
    {
      name: "JavaScript + Cloudflare Workers",
      es: "Sirven la aplicación privada que el equipo usa para abrir una orden, consultar el historial del vehículo y vincular el presupuesto aprobado.",
      en: "Power the private app staff use to open a work order, look up a vehicle’s history and link the approved quote.",
    },
    {
      name: "Supabase",
      es: "Guarda los conceptos y totales que se acordaron en cada orden. Esa copia sigue disponible cuando el taller vuelve a editar el presupuesto en el cotizador.",
      en: "Stores the agreed line items and totals on each work order. That copy remains available when the workshop edits the original quote.",
    },
    {
      name: "Google Sheets + Apps Script",
      es: "El alta de una orden se registra en la planilla del taller. Apps Script comprueba que la fila quedó guardada antes de devolver el número de orden.",
      en: "New work orders are recorded in the workshop’s spreadsheet. Apps Script checks that the row was saved before returning the order number.",
    },
  ],
  "luquisound-laboratorio": [
    {
      name: "OpenAI",
      es: "Redacta el borrador a partir de las fichas que el asistente le entrega para esa consulta. Las citas permiten revisar el texto antes de usarlo.",
      en: "Drafts a reply from the reference cards supplied for that question. Citations let the owner check the wording before using it.",
    },
    {
      name: "Next.js + TypeScript",
      es: "Conectan el chat con las fichas y sus revisiones. Desde una respuesta, el titular puede abrir la fuente citada o registrar una corrección vinculada al mensaje.",
      en: "Connect the chat to the reference cards and their revisions. From a reply, the owner can open the cited source or record a correction tied to that message.",
    },
    {
      name: "Supabase",
      es: "Gestiona el acceso privado y conserva las conversaciones junto con las revisiones consultadas. Al recuperar un borrador, el titular también recupera sus fuentes.",
      en: "Manages private access and keeps conversations with the revisions they used. When the owner returns to a draft, its sources are still there.",
    },
  ],
  luquisound: [
    {
      name: "JavaScript",
      es: "Conecta los filtros de la galería con la ficha de cada vehículo y lleva el trabajo elegido al formulario de consulta.",
      en: "Connects gallery filters to individual vehicle entries and carries the chosen installation into the inquiry form.",
    },
  ],
  "mat-pilates": [
    {
      name: "TypeScript",
      es: "Las fichas de clase y la grilla semanal leen la misma programación. Un cambio de horario se refleja en ambas vistas.",
      en: "Class details and the weekly timetable read from the same schedule. A time change appears in both views.",
    },
    {
      name: "Motion",
      es: "Anima el menú, la galería y la selección de clases respetando la preferencia de movimiento reducido del dispositivo.",
      en: "Animates the menu, gallery and class selection while respecting the device’s reduced-motion setting.",
    },
  ],
  "rodrigo-stampone": [
    {
      name: "Sanity Studio",
      es: "El panel, hecho con React, reúne eventos, lugares y productoras. El equipo prepara borradores, publica fechas y elige cuál destacar.",
      en: "The dashboard, built with React, brings together events, venues and promoters. The team prepares drafts, publishes dates and chooses which event to feature.",
    },
    {
      name: "Astro",
      es: "Genera la web pública con las fechas publicadas. Cada evento lleva su vigencia para que la agenda pueda retirarlo al vencer.",
      en: "Builds the public site from published dates. Each event carries its expiry time so the schedule can remove it when it ends.",
    },
  ],
};

export function getProjectToolNotes(slug: string, locale: Locale) {
  return Object.hasOwn(notes, slug)
    ? notes[slug].map((note) => ({ name: note.name, description: note[locale] }))
    : [];
}
