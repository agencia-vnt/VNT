import type { Locale } from "@/i18n/config";

export type CaseText = { brief: string; solution: string; solutionDetail?: string };

const stories: Record<string, Record<Locale, CaseText>> = {
  "el-faraon-catering": {
    es: {
      brief:
        "El Faraón necesitaba una web para presentar sus servicios de catering y una forma más práctica de comunicar el menú del día en los comedores internos de Telefe. Hasta entonces lo compartían por WhatsApp y en carteles, que había que actualizar cada vez que algo cambiaba.",
      solution:
        "Diseñamos y desarrollamos una landing para presentar los servicios y un menú digital que se abre por QR. El equipo puede actualizar los platos y sus precios, y gestionar la disponibilidad por local desde un panel, sin tocar código ni cambiar el QR.",
    },
    en: {
      brief:
        "El Faraón needed a site to present its catering services and a simpler way to share the daily menu in Telefe’s staff dining rooms. They had been relying on WhatsApp and printed signs, which had to be updated every time something changed.",
      solution:
        "We designed and built a landing page for the catering services and a digital menu that opens via QR code. Staff can update dishes and prices and manage availability by location from a dashboard, without changing the code or replacing the QR code.",
    },
  },
  argenpel: {
    es: {
      brief:
        "ARGEN PEL necesitaba renovar una web que había quedado desactualizada y ordenar su catálogo: incorporar los productos nuevos, quitar los que ya no vendía y actualizar las especificaciones. La web tenía que servir para consultar, no para comprar.",
      solution:
        "Rediseñamos la web institucional y agrupamos el catálogo en cuatro categorías. Cada ficha reúne fotos y datos técnicos del producto, y las consultas se derivan a los canales de la empresa, sin sumar un carrito.",
    },
    en: {
      brief:
        "ARGEN PEL needed to update an outdated website and bring its catalog in line with what it actually sold: add new products, remove discontinued ones, and update specifications. The site was meant for inquiries, not online purchases.",
      solution:
        "We redesigned the company site and organized the catalog into four categories. Each product page brings together photos and technical details, and buyers can contact the company directly instead of checking out online.",
    },
  },
  "mat-pilates": {
    es: {
      brief:
        "MAT Pilates estaba por abrir su estudio en Canning. Necesitaba una landing que explicara el método Hot Mat, mostrara qué clases ofrecían y ayudara a resolver las dudas antes de la primera visita.",
      solution:
        "Diseñamos y desarrollamos la landing a partir de la identidad de CONTRAST3. Conectamos la información de cada clase con la grilla de horarios, adaptada a escritorio y celular. Desde cada propuesta se puede consultar por WhatsApp.",
    },
    en: {
      brief:
        "MAT Pilates was preparing to open its studio in Canning. It needed a landing page to explain its Hot Mat method, show the classes on offer, and answer questions before a first visit.",
      solution:
        "We designed and built the landing page using CONTRAST3’s visual identity. Each class links to the weekly schedule, adapted for desktop and mobile, with a WhatsApp link to ask about that specific class.",
    },
  },
  "akdemia-autoescuela": {
    es: {
      brief:
        "AKDemia atendía consultas desde Instagram, pero no tenía una web que reuniera cómo eran las clases, quién las daba y en qué barrios trabajaban. La comunicación tenía que dar confianza a quienes querían aprender, aunque les diera miedo empezar.",
      solution:
        "Diseñamos una landing que explica la modalidad y qué esperar en la primera clase. Sumamos un mapa acompañado por una lista de barrios y un acceso a WhatsApp para confirmar la cobertura de una dirección.",
    },
    en: {
      brief:
        "AKDemia handled inquiries through Instagram but had no website covering how lessons worked, who taught them, or which neighborhoods they served. The site needed to reassure people who were nervous about learning to drive.",
      solution:
        "We designed a landing page that explains the lesson format and what to expect in the first class. A coverage map, a written neighborhood list, and a WhatsApp link help people check whether lessons are available at their address.",
    },
  },
  aleatur: {
    es: {
      brief:
        "Aleatur necesitaba que una persona pudiera encontrar un perfume, compartir su ficha o consultar por varias fragancias en un solo mensaje. A la vez, el equipo necesitaba decidir qué productos mostrar, actualizar sus fotos y elegir los destacados de portada.",
      solution:
        "En la tienda, cada perfume tiene una ficha propia. Se puede buscar por nombre, marca o código y guardar varios productos en «Mi selección». Al abrir WhatsApp, la consulta ya incluye las fragancias elegidas para que Aleatur pueda confirmar precio y disponibilidad.",
      solutionDetail:
        "Diseñamos el panel con un enfoque agent-first. Por ejemplo, quien administra puede pedirle a su agente «Mostrame qué cambió en las notas de estos dos perfumes». El agente compara las fichas publicadas con la planilla del catálogo y muestra las diferencias. Con esa información, la persona puede indicarle «Publicá solo la primera». El agente actualiza esa ficha y verifica que el cambio haya llegado a la tienda.",
    },
    en: {
      brief:
        "Aleatur needed a way for customers to find a fragrance, share its product page or ask about several fragrances in one message. The team also needed to choose which products to show, update their photos and select the home page highlights.",
      solution:
        "Each fragrance has its own page in the store. Customers can search by name, brand or code and save several products to “Mi selección” (My selection). Opening WhatsApp prepares an enquiry containing the chosen fragrances, so Aleatur can confirm prices and availability.",
      solutionDetail:
        "We designed the admin panel with an agent-first approach. For example, the person managing the catalog can ask their agent to “Show me what changed in the notes for these two fragrances.” The agent compares the published product pages with the catalog spreadsheet and shows the differences. The person can then ask it to “Publish only the first one.” The agent updates that product page and checks that the change has reached the store.",
    },
  },
  luquisound: {
    es: {
      brief:
        "Luquisound necesitaba explicar qué trabajos hace en audio, insonorización y personalización de vehículos. Una lista de servicios no alcanzaba para mostrar cómo quedan las instalaciones ni el trabajo detrás de cada una.",
      solution:
        "Conectamos cada servicio con instalaciones reales en una galería de fotos y videos. Así, la persona puede ver ejemplos antes de escribir por WhatsApp para consultar por su vehículo.",
    },
    en: {
      brief:
        "Luquisound needed to explain its car audio, soundproofing, and customization services. A list alone couldn’t show how each installation turned out or what went into it.",
      solution:
        "We connected each service to real installations in a photo and video gallery. Visitors can see examples before getting in touch over WhatsApp about their own vehicle.",
    },
  },
  "luquisound-cotizador": {
    es: {
      brief:
        "Luquisound necesitaba preparar presupuestos personalizados desde el celular. Cada instalación combina equipos, accesorios y mano de obra, con importes que pueden estar en pesos o dólares.",
      solution:
        "Diseñamos y desarrollamos un cotizador interno que permite editar los rubros sobre la misma vista del presupuesto, calcular totales en ambas monedas y exportar un PNG para compartir con el cliente.",
    },
    en: {
      brief:
        "Luquisound needed to prepare custom quotes from a phone. Each installation combines equipment, accessories, and labor, with prices that can be in pesos or US dollars.",
      solution:
        "We designed and built an internal tool that lets the team edit line items directly on the quote, calculate totals in both currencies, and export a PNG to share with the customer.",
    },
  },
  "rodrigo-stampone": {
    es: {
      brief:
        "Rodrigo Stampone necesitaba reunir en una sola página la agenda de eventos, los links de entradas y las consultas por mesas. También tenía que poder actualizar las fechas sin depender de cambios en el sitio.",
      solution:
        "Armamos una landing que pone primero los próximos eventos y separa las acciones de comprar entradas, ver la ubicación y consultar por mesas. Con un panel en Sanity, el equipo puede editar y publicar fechas, actualizar enlaces y destacar eventos.",
    },
    en: {
      brief:
        "Rodrigo Stampone needed one page for upcoming events, ticket links, and table inquiries, with a way to update the schedule without changing the website itself.",
      solution:
        "We built a landing page that puts upcoming events first and gives tickets, directions, and table inquiries separate actions. A Sanity dashboard lets the team publish dates, update links, and feature events.",
    },
  },
};

export function getProjectCaseCopy(slug: string, locale: Locale): CaseText | undefined {
  return Object.hasOwn(stories, slug) ? stories[slug][locale] : undefined;
}
