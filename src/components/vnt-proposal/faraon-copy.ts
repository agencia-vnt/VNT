import type { Locale } from "@/i18n/config";

type CaseCopy = {
  summary: string;
  roles: string[];
  scope: string[];
};

export const faraonCopy: Record<Locale, CaseCopy> = {
  es: {
    summary:
      "Diseñamos y desarrollamos una landing para presentar los servicios de El Faraón y un menú digital por QR para los comedores de Telefe. El equipo puede actualizar platos y precios desde el celular.",
    roles: ["Diseño web", "Desarrollo"],
    scope: ["Landing institucional", "Menú por QR", "Panel de gestión"],
  },
  en: {
    summary:
      "We designed and built a landing page for El Faraón’s catering services and a QR menu for Telefe’s dining rooms. The team can update dishes and prices from a phone.",
    roles: ["Web design", "Development"],
    scope: ["Company landing page", "QR menu", "Admin panel"],
  },
};
