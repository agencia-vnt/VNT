"use server";

import { track } from "@vercel/analytics/server";
import { headers } from "next/headers";
import type { ContactState } from "@/lib/contact";
import { deliverContact } from "@/lib/contact-delivery";
import { submitContact } from "@/lib/contact-validation";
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
      await track("contact_submitted", { locale }, { headers: await headers() });
    },
  });
}
