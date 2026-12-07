import type { Locale } from "@/i18n/config";

export type CaseText = { brief: string; solution: string; solutionDetail?: string };

const stories: Record<string, Record<Locale, CaseText>> = {
  "el-faraon-catering": {
    es: {
      brief:
        "En los comedores de Telefe, un plato podía agotarse al mediodía mientras seguía en el cartel o en el último mensaje de WhatsApp. El Faraón necesitaba que cada local pudiera comunicar qué quedaba para servir.",
      solution:
        "Diseñamos la web de catering y un menú para consultar en la mesa. El equipo publica platos y precios desde el celular. Si se agota una opción, la marca en el panel de ese local y la siguiente persona que abre el mismo QR ve la disponibilidad actualizada.",
    },
    en: {
      brief:
        "In Telefe’s staff dining rooms, a dish could sell out at lunch while it was still on the printed menu or in the latest WhatsApp message. El Faraón needed a way for each location to show what it could still serve.",
      solution:
        "We designed the catering website and a menu diners can open at the table. Staff publish dishes and prices from a phone. When a dish sells out, they mark it in that location’s dashboard. The next diner to scan the same QR code sees the updated selection.",
    },
  },
  argenpel: {
    es: {
      brief:
        "Para hacer una consulta mayorista de papel tissue importa el detalle. Dos productos parecidos en una foto pueden tener distintos pesos, calidades o presentaciones. ARGEN PEL necesitaba que esas diferencias quedaran claras en la web.",
      solution:
        "Ordenamos los nueve productos en cuatro categorías. Cada ficha muestra las fotos y las especificaciones que corresponden a ese producto. Así, el comprador puede identificar la presentación que necesita antes de consultar al equipo comercial.",
    },
    en: {
      brief:
        "When buying tissue paper wholesale, the details matter. Two products can look similar in a photo yet come in different weights, grades or pack sizes. ARGEN PEL needed its website to make those distinctions clear.",
      solution:
        "We organized nine products into four categories. Each listing pairs product photos with its own specifications, so buyers can identify the pack or grade they need before they contact the sales team.",
    },
  },
  "mat-pilates": {
    es: {
      brief:
        "Antes de su primera visita al estudio de Canning, la gente quería saber cómo se entrena con calor, qué clase elegir y qué día podía ir. La web tenía que responder esas tres preguntas en el mismo recorrido.",
      solution:
        "Llevamos la identidad de CONTRAST3 a una web donde cada una de las cuatro clases abre sus horarios. También se puede empezar por el día disponible, volver al detalle de la clase y consultar por WhatsApp con su nombre ya escrito.",
    },
    en: {
      brief:
        "Before their first visit to the Canning studio, people wanted to know what training in the heat felt like, which class to choose and when they could go. The website needed to answer all three questions in one visit.",
      solution:
        "We brought CONTRAST3’s visual identity to a site where each of the four classes links to its times. Visitors can also start with a day that suits them, open the class details and ask about it on WhatsApp with the class name already filled in.",
    },
  },
  "akdemia-autoescuela": {
    es: {
      brief:
        "Para quien posterga aprender a manejar por miedo, la primera decisión es animarse a tomar una clase. AKDemia quería transmitir la calma de sus clases desde el primer contacto, en Instagram y en la web.",
      solution:
        "«Paso a paso» guía la identidad, el tono y las piezas de redes. En la web se puede conocer al instructor, ver qué pasa en la primera clase y encontrar los diez barrios de cobertura. La consulta por una dirección puntual se resuelve con la escuela por WhatsApp.",
    },
    en: {
      brief:
        "For someone who has put off learning to drive out of fear, booking the first lesson is a big step. AKDemia wanted people to feel the calm of its lessons from their first encounter with the school, on Instagram and on the web.",
      solution:
        "“Paso a paso” (“Step by step”) shapes the identity, voice and social posts. On the site, prospective students can meet the instructor, see what happens in a first lesson and check the ten neighborhoods served. They can ask the school about a specific address on WhatsApp.",
    },
  },
  aleatur: {
    es: {
      brief:
        "Aleatur trabaja con una planilla de fragancias y una biblioteca de fotos. El desafío era llevar a la tienda exactamente los cambios que el equipo eligiera y darle al cliente una forma de consultar por varios perfumes juntos.",
      solution:
        "Diseñamos un panel que el equipo puede operar con Dot, su agente de IA. Cuando le piden «mostrame qué cambió en estas dos fragancias», Dot compara las fichas. Con «publicá solo la primera», aplica la elección en el panel y comprueba que el cambio llegó a la tienda.",
      solutionDetail:
        "Del lado del cliente, cada perfume tiene una ficha para compartir. Se puede buscar por nombre, marca o código, guardar los favoritos en «Mi selección» y llevar esa lista a WhatsApp para consultar precio y disponibilidad.",
    },
    en: {
      brief:
        "Aleatur keeps its fragrances in a spreadsheet and its photos in an image library. The team wanted to choose exactly which changes reached the store, while giving customers a way to ask about several perfumes at once.",
      solution:
        "We built a dashboard the team can operate with Dot, its AI agent. Ask it to “show me what changed for these two fragrances” and Dot compares the listings. With “publish just the first one,” it applies that choice in the dashboard and checks that the update reached the store.",
      solutionDetail:
        "On the storefront, each perfume has a page customers can share. They can search by name, brand or product code, save favorites to “Mi selección” (My selection) and take that list to WhatsApp to ask about price and availability.",
    },
  },
  luquisound: {
    es: {
      brief:
        "Buena parte del oficio de Luquisound queda escondida cuando vuelve a armar un auto. El taller quería que alguien que consulta por audio o insonorización pudiera ver qué implica una instalación en un vehículo real.",
      solution:
        "En la galería del Ford Mustang se ve el piso con los asientos retirados y el tratamiento del túnel central. Quien busca algo parecido puede consultar desde ese trabajo. El mensaje de WhatsApp lleva la instalación de referencia, el modelo y el año de su auto.",
    },
    en: {
      brief:
        "Much of Luquisound’s craft disappears from view once a car is put back together. The workshop wanted people interested in audio or soundproofing to see what an installation involves on an actual vehicle.",
      solution:
        "The Ford Mustang gallery shows the floor with the seats out and the soundproofing fitted to the center tunnel. Someone looking for similar work can start an inquiry from that installation. The WhatsApp message includes the job they saw and their own car’s model and year.",
    },
  },
  "luquisound-cotizador": {
    es: {
      brief:
        "Una instalación puede combinar equipos en dólares, mano de obra en pesos y un accesorio que todavía no tiene precio. El taller necesita preparar la propuesta desde el celular y volver a ella cuando el cliente confirma el trabajo.",
      solution:
        "El equipo edita sobre la misma plantilla que recibe el cliente. Puede dejar un precio pendiente, retomar el presupuesto desde el tablero compartido y registrar una seña. Al exportar la imagen, decide si incluye los pagos y el saldo.",
    },
    en: {
      brief:
        "One installation can combine equipment priced in dollars, labor in pesos and an accessory still awaiting a price. The workshop needs to prepare the offer on a phone and pick it up again when the customer confirms the job.",
      solution:
        "Staff edit the same layout the customer will receive. They can leave a price pending, reopen the quote from the shared board and record a deposit. When they export the image, they choose whether to include payments and the outstanding balance.",
    },
  },
  "luquisound-ot": {
    es: {
      brief:
        "Cuando un auto vuelve al taller, el presupuesto cuenta qué se ofreció. El equipo también necesita saber qué aceptó el cliente, qué materiales se usaron y qué quedó instalado en esa visita.",
      solution:
        "Vinculamos cada orden con la versión del presupuesto que aprobó el cliente. El taller conserva ese acuerdo y registra el trabajo realizado en la misma ficha. Así puede abrir el historial del vehículo y reconstruir una visita, incluso si después cambian los precios.",
      solutionDetail:
        "En la orden de ejemplo se presupuestan seis placas y la mano de obra para insonorizar las puertas delanteras. Al retirar el auto, la ficha deja asentado que se colocaron las placas y se volvieron a armar ambos paneles.",
    },
    en: {
      brief:
        "When a car returns to the workshop, the quote shows what was offered. Staff also need to know what the customer approved, which materials they used and what they actually installed on that visit.",
      solution:
        "We linked each work order to the version of the quote the customer approved. The workshop keeps that agreement and records the completed work on the same order. Staff can open the vehicle’s history and see exactly what happened on a visit, even after prices change.",
      solutionDetail:
        "The sample order quotes six soundproofing sheets and the labor to fit them in the front doors. At pickup, the vehicle record shows that the sheets were fitted and both door panels reassembled.",
    },
  },
  "luquisound-laboratorio": {
    es: {
      brief:
        "El titular quiere responder cada consulta con el criterio de Luquisound. Para usar un borrador de la IA, necesita poder abrir la ficha del taller que respalda lo que dice.",
      solution:
        "El titular le hace una pregunta al asistente en sus propias palabras. La IA redacta una respuesta con las fichas revisadas del taller y cita sus fuentes. Desde una cita se abre la revisión exacta que usó. Si algo necesita un ajuste, el titular puede proponer una corrección desde el mensaje.",
      solutionDetail:
        "En el ejemplo, alguien quiere mejorar el audio de su auto. El borrador pide marca y modelo, año y qué le gustaría mejorar. La cita S1 abre la revisión 2 de la ficha que explica por qué el taller pide esos datos.",
    },
    en: {
      brief:
        "When answering a customer, Luquisound’s owner needs a draft that reflects the workshop’s experience and a reference they can open to check what it says.",
      solution:
        "The owner asks the assistant a question in their own words. The AI drafts a reply from the workshop’s reviewed reference cards and cites its sources. Opening a citation shows the exact revision it used. If something needs adjusting, the owner can propose a correction from that message.",
      solutionDetail:
        "In the example, a customer wants to upgrade their car audio. The draft asks for the car’s make, model and year, and what they want to improve. Citation S1 opens revision 2 of the reference card explaining why the workshop asks for those details.",
    },
  },
  "rodrigo-stampone": {
    es: {
      brief:
        "Con cada fecha cambian el lugar, el flyer y el enlace de entradas. Rodrigo necesitaba una sola dirección para compartir toda la temporada, con la programación vigente y el contacto para reservar mesas.",
      solution:
        "Cada evento reúne el acceso a la venta de entradas, la ubicación disponible y una consulta por mesas que ya lleva el nombre y la fecha. El equipo elige qué evento destacar desde su panel. Cuando vence, la web lo retira de la agenda pública.",
    },
    en: {
      brief:
        "The venue, artwork and ticket link change with each event. Rodrigo needed one address to share all season, with the current lineup and a way for guests to ask about tables.",
      solution:
        "Each event brings together its ticket link, directions when available and a table inquiry prefilled with the event name and date. The team chooses what to feature in its dashboard. When an event expires, the site takes it off the public schedule.",
    },
  },
};

export function getProjectCaseCopy(slug: string, locale: Locale): CaseText | undefined {
  return Object.hasOwn(stories, slug) ? stories[slug][locale] : undefined;
}
