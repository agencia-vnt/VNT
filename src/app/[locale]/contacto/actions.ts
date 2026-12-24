"use server";

import { track } from "@vercel/analytics/server";
import { headers } from "next/headers";
import type { ContactState } from "@/lib/contact";
import { deliverContact } from "@/lib/contact-delivery";
import { submitContact } from "@/lib/contact-validation";
import {
  type ProposalContactState,
  prepareProposalContact,
  readProposalDraft,
} from "@/lib/proposal-contact";
import { siteConfig } from "@/site.config";

// Este archivo sólo puede exportar funciones async: los tipos y el estado
// inicial están en @/lib/contact.
export async function sendContact(
  _prevState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  return submitContact(formData, {
    send: (submission, submissionId, reference) =>
      deliverContact(submission, submissionId, reference, siteConfig),
    onSubmitted: async (locale) => {
      if (!siteConfig.analytics.customEvents) return;
      await track("contact_submitted", { locale }, { headers: await headers() });
    },
  });
}

export async function sendProposalContact(
  previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  if (formData.get("website")) return { status: "success" };
  const prepared = prepareProposalContact(formData);
  if (!prepared) return { status: "error" };
  return sendContact(previous, prepared);
}

export async function sendStandaloneProposalContact(
  previous: ProposalContactState,
  formData: FormData,
): Promise<ProposalContactState> {
  // La acción principal arma el cuerpo del correo sobre el mismo FormData.
  const draft = readProposalDraft(formData);
  const state = await sendProposalContact(previous, formData);
  return { ...state, draft };
}
