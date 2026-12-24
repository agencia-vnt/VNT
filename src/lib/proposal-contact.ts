import type { Locale } from "@/i18n/config";
import type { ContactState } from "./contact";

export const proposalServices = {
  es: [
    "Sitio web",
    "Rediseño web",
    "Catálogo digital",
    "Sistema a medida",
    "Audiovisual",
    "Identidad visual",
    "Mantenimiento",
    "Otros",
  ],
  en: [
    "Website",
    "Website redesign",
    "Online catalog",
    "Custom system",
    "Audiovisual",
    "Visual identity",
    "Maintenance",
    "Other",
  ],
} satisfies Record<Locale, string[]>;

export const proposalDraftLimits = { name: 200, email: 254, tel: 35, message: 4500 };

export function readProposalDraft(data: FormData) {
  const locale = data.get("locale");
  const selected = new Set(data.getAll("services"));
  const text = (field: keyof typeof proposalDraftLimits) => {
    const value = data.get(field);
    return typeof value === "string" ? value.slice(0, proposalDraftLimits[field]) : "";
  };

  return {
    name: text("name"),
    email: text("email"),
    tel: text("tel"),
    message: text("message"),
    services:
      locale === "es" || locale === "en"
        ? proposalServices[locale].filter((option) => selected.has(option))
        : [],
  };
}

export type ProposalContactState = ContactState & {
  draft?: ReturnType<typeof readProposalDraft>;
};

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
          .slice(0, proposalDraftLimits.tel)}`
      : "",
    typeof notes === "string" ? notes.trim().slice(0, proposalDraftLimits.message) : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  data.set("message", message);
  return data;
}
