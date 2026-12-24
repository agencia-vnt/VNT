"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import {
  sendProposalContact,
  sendStandaloneProposalContact,
} from "@/app/[locale]/contacto/actions";
import type { Dictionary } from "@/i18n/dictionaries";
import { initialContactState } from "@/lib/contact";
import {
  type ProposalContactState,
  proposalDraftLimits,
  proposalServices,
} from "@/lib/proposal-contact";
import { guardInquiry } from "./inquiry-navigation";
import { useEmbeddedView } from "./use-embedded-view";

export function ProposalForm({
  es,
  email,
  messages,
  standalone = false,
}: {
  es: boolean;
  email: string;
  messages: Dictionary["contact"]["form"];
  standalone?: boolean;
}) {
  const [state, action, pending] = useActionState<ProposalContactState, FormData>(
    standalone ? sendStandaloneProposalContact : sendProposalContact,
    initialContactState,
  );
  const embedded = useEmbeddedView();
  const id = useId();
  const submissionId = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState({
    name: state.draft?.name ?? "",
    email: state.draft?.email ?? "",
    tel: state.draft?.tel ?? "",
    message: state.draft?.message ?? "",
  });
  const locale = es ? "es" : "en";
  const [selected, setSelected] = useState<string[]>(state.draft?.services ?? []);
  const hasService = selected.length > 0;
  const unsent =
    !embedded &&
    state.status !== "success" &&
    (hasService || Object.values(values).some(Boolean));
  useEffect(() => {
    if (unsent)
      return guardInquiry(window, messages.leaveInquiry, messages.discardInquiry);
  }, [unsent, messages.leaveInquiry, messages.discardInquiry]);
  const showDetails = embedded || standalone || hasService;
  const locked = pending || state.status === "success";
  const services = proposalServices[locale];
  let result: string | null = null;
  if (state.status === "success") {
    result = es
      ? "Recibimos tu consulta. Te vamos a responder por email."
      : "We received your inquiry and will reply by email.";
  } else if (state.deliveryError) {
    result = messages[state.deliveryError.reason];
  } else if (state.status === "error") {
    result =
      state.draft?.services.length === 0
        ? messages.validation.services
        : messages.validation.summary;
  }
  const feedback = result ? (
    <output
      className="vp-preview-notice"
      role={state.status === "error" ? "alert" : "status"}
    >
      {result}
      {state.deliveryError && (
        <span className="block wrap-anywhere">
          {messages.reference} {state.deliveryError.reference}
        </span>
      )}
    </output>
  ) : null;
  const fields = (
    <>
      <fieldset className="vp-choice" disabled={embedded || locked}>
        <legend>
          {es ? "¿Qué servicio buscás?" : "What service are you looking for?"}
        </legend>
        <p>
          {embedded
            ? es
              ? "Vista previa. Los campos no se pueden completar desde VALMA."
              : "Preview only. This form can’t be filled in from VALMA."
            : es
              ? "Elegí al menos un servicio para completar tus datos."
              : "Select at least one service to enter your contact details."}
        </p>
        <div className="vp-service-options">
          {services.map((name) => (
            <label key={name}>
              <input
                type="checkbox"
                name="services"
                value={name}
                className="sr-only"
                checked={selected.includes(name)}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  setSelected((previous) =>
                    checked
                      ? [...previous, name]
                      : previous.filter((service) => service !== name),
                  );
                }}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset
        className="vp-details"
        disabled={embedded || locked || !showDetails}
        aria-hidden={!showDetails}
        inert={!showDetails}
      >
        <legend>{es ? "Tus datos de contacto" : "Your contact details"}</legend>
        {!embedded && <p className="vp-data-use">{messages.dataUse}</p>}
        <div className="vp-detail-fields">
          <div>
            <label>
              {messages.name}
              <input
                name="name"
                value={values.name}
                onChange={(e) => setValues({ ...values, name: e.currentTarget.value })}
                aria-invalid={state.fieldErrors?.name}
                aria-describedby={
                  state.fieldErrors?.name ? `${id}-name-error` : undefined
                }
                autoComplete="name"
                placeholder={es ? "Tu nombre" : "Your name"}
                required
                maxLength={proposalDraftLimits.name}
              />
            </label>
            {state.fieldErrors?.name && (
              <p id={`${id}-name-error`} className="text-sm text-lima">
                {messages.validation.name}
              </p>
            )}
          </div>
          <div>
            <label>
              {messages.email}
              <input
                name="email"
                value={values.email}
                onChange={(e) => setValues({ ...values, email: e.currentTarget.value })}
                aria-invalid={state.fieldErrors?.email}
                aria-describedby={
                  state.fieldErrors?.email ? `${id}-email-error` : undefined
                }
                type="email"
                autoComplete="email"
                placeholder={es ? "nombre@ejemplo.com" : "name@example.com"}
                required
                maxLength={proposalDraftLimits.email}
              />
            </label>
            {state.fieldErrors?.email && (
              <p id={`${id}-email-error`} className="text-sm text-lima">
                {messages.validation.email}
              </p>
            )}
          </div>
          <label>
            {es ? "WhatsApp (opcional)" : "WhatsApp (optional)"}
            <input
              name="tel"
              value={values.tel}
              onChange={(e) => setValues({ ...values, tel: e.currentTarget.value })}
              type="tel"
              autoComplete="tel"
              placeholder={es ? "Tu número de contacto" : "Contact number"}
              maxLength={proposalDraftLimits.tel}
            />
          </label>
          <label className="vp-message">
            {es
              ? "Algo más sobre tu proyecto (opcional)"
              : "More about your project (optional)"}
            <textarea
              name="message"
              value={values.message}
              onChange={(e) => setValues({ ...values, message: e.currentTarget.value })}
              rows={2}
              maxLength={proposalDraftLimits.message}
              placeholder={
                es
                  ? "Si elegiste «Otros», contanos qué necesitás."
                  : "If you chose “Other”, tell us what you need."
              }
            />
          </label>
        </div>
      </fieldset>
    </>
  );

  if (embedded) {
    return (
      <section className="vp-form" data-readonly="true">
        {fields}
        <div className="vp-form-actions">
          <a
            className="vp-compact vp-submit"
            href={`https://vntagencia.com/${locale}/contacto`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {es ? "Abrir Contacto en VNT" : "Open Contact on VNT"}{" "}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    );
  }

  return (
    <form
      className="vp-form"
      data-has-service={standalone ? undefined : hasService}
      action={action}
      aria-busy={pending}
      // El reinicio automático de React desmarcaría los servicios al reintentar.
      onReset={(event) => event.preventDefault()}
      onSubmit={(e) => {
        if (window.self !== window.top || (!standalone && !hasService) || locked) {
          e.preventDefault();
          return;
        }
        const token = submissionId.current;
        if (token && !token.value) token.value = crypto.randomUUID?.() ?? "";
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input
        type="hidden"
        name="submissionId"
        ref={submissionId}
        defaultValue={state.submissionId ?? ""}
      />
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {standalone && feedback}
      {fields}
      <div className="vp-form-actions" aria-hidden={!showDetails} inert={!showDetails}>
        {!standalone && feedback}
        <button
          className="vp-compact vp-submit"
          type="submit"
          disabled={!showDetails || locked}
        >
          {pending
            ? es
              ? "Enviando…"
              : "Sending…"
            : es
              ? "Enviar consulta"
              : "Send inquiry"}{" "}
          <span aria-hidden="true">↗</span>
        </button>
        <p className="vp-alternative">
          {es ? "También podés escribirnos a" : "You can also write to"}{" "}
          <a href={`mailto:${email}`} data-contact-source="contact-page">
            {email}
          </a>
        </p>
      </div>
    </form>
  );
}
