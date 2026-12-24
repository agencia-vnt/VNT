import { createHmac } from "node:crypto";
import type { ErrorResponse } from "resend";
import type { ContactDeliveryIssue } from "./contact";
import type { ContactSubmission } from "./contact-validation";

export type DeliveryStatus = "sent" | "duplicate" | ContactDeliveryIssue;
type ContactConfig = { email: string; contactSender: string };

// Los reintentos pueden devolver el mismo acuse de Resend. Sólo se recuerdan
// identificadores recientes en este proceso, sin datos del formulario.
const recentReceipts = new Set<string>();
function acknowledge(id: string): DeliveryStatus {
  if (recentReceipts.has(id)) return "duplicate";
  if (recentReceipts.size >= 1024) {
    const oldest = recentReceipts.values().next();
    if (!oldest.done) recentReceipts.delete(oldest.value);
  }
  recentReceipts.add(id);
  return "sent";
}

const providerCodes = new Set<string>([
  "application_error",
  "concurrent_idempotent_requests",
  "daily_quota_exceeded",
  "invalid_access",
  "invalid_api_key",
  "invalid_from_address",
  "invalid_idempotent_request",
  "internal_server_error",
  "missing_api_key",
  "monthly_quota_exceeded",
  "rate_limit_exceeded",
  "restricted_api_key",
  "validation_error",
] satisfies ErrorResponse["name"][]);

export async function deliverContact(
  submission: ContactSubmission,
  submissionId: string | undefined,
  reference: string,
  config: ContactConfig,
): Promise<DeliveryStatus> {
  const logReference = /^[a-zA-Z0-9-]{1,64}$/.test(reference) ? reference : "invalid";
  const logFailure = (code: string, httpStatus?: number) => {
    console.warn("[contacto]", { reference: logReference, code, httpStatus });
  };
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || /\s/.test(apiKey)) {
    logFailure("missing_or_invalid_api_key");
    return "unavailable";
  }

  const from = process.env.CONTACT_FROM_EMAIL?.trim().toLowerCase();
  if (from !== config.contactSender.toLowerCase()) {
    logFailure("invalid_sender_config");
    return "unavailable";
  }

  const { name, email, company, message } = submission;
  const subject = `Consulta de ${name}${company ? ` (${company})` : ""}`.replace(
    /[\r\n]/g,
    " ",
  );
  const mail = {
    from,
    to: [config.email],
    reply_to: email,
    subject,
    text: [
      `Nombre: ${name}`,
      `Email: ${email}`,
      company ? `Empresa: ${company}` : null,
      "",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n"),
  };
  // El mismo contenido conserva su clave al reintentar, también sin JavaScript.
  const idempotencyKey = createHmac("sha256", apiKey)
    .update(JSON.stringify([submissionId ?? "native", mail]))
    .digest("hex");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `vnt-contact/${idempotencyKey}`,
      },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const receipt: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const providerCode =
        receipt && typeof receipt === "object" && "name" in receipt
          ? receipt.name
          : undefined;
      const code =
        typeof providerCode === "string" && providerCodes.has(providerCode)
          ? providerCode
          : "provider_rejected";
      logFailure(code, response.status);
      if (response.status === 429) return "limited";
      if (response.status >= 500 || response.status === 408 || response.status === 409)
        return "uncertain";
      return "unavailable";
    }

    if (
      !receipt ||
      typeof receipt !== "object" ||
      !("id" in receipt) ||
      typeof receipt.id !== "string" ||
      !receipt.id.trim()
    ) {
      logFailure("invalid_receipt", response.status);
      return "uncertain";
    }
    return acknowledge(receipt.id);
  } catch {
    logFailure("network_or_timeout");
    return "uncertain";
  }
}
