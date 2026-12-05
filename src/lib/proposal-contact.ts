import type { Locale } from "@/i18n/config";

export const proposalServices = {
  es: ["Sitio web", "Rediseño web", "Catálogo digital", "Sistema a medida", "Otros"],
  en: ["Website", "Website redesign", "Online catalog", "Custom system", "Other"],
} satisfies Record<Locale, string[]>;

export function prepareProposalContact(data: FormData): FormData | null {
  const locale = data.get("locale");
  if (locale !== "es" && locale !== "en") return null;

  const serviceOptions = proposalServices[locale];
  const selected = new Set(data.getAll("services"));
  const services = serviceOptions.filter((option) => selected.has(option));
  if (!services.length || services.length !== selected.size) return null;

  const notes = data.get("message");
  const phone = data.get("tel");
  const message = [
    `${locale === "es" ? "Servicios" : "Services"}: ${services.join(", ")}`,
    typeof phone === "string" && phone.trim()
      ? `WhatsApp: ${phone
          .trim()
          .replace(/[\r\n]+/g, " ")
          .slice(0, 35)}`
      : "",
    typeof notes === "string" ? notes.trim().slice(0, 4500) : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  data.set("message", message);
  return data;
}
