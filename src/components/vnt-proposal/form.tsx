"use client";

import { useActionState, useRef, useState } from "react";
import { sendProposalContact } from "@/app/[locale]/contacto/actions";
import { initialContactState } from "@/lib/contact";
import { proposalServices } from "@/lib/proposal-contact";
import { useEmbeddedView } from "./use-embedded-view";

export function ProposalForm({ es, email }: { es: boolean; email: string }) {
  const [state, action, pending] = useActionState(
    sendProposalContact,
    initialContactState,
  );
  const embedded = useEmbeddedView();
  const submissionId = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState({ name: "", email: "", tel: "", message: "" });
  const locale = es ? "es" : "en";
  const [selected, setSelected] = useState<string[]>([]);
  const hasService = selected.length > 0;
  const showDetails = embedded || hasService;
  const services = proposalServices[locale];
  const result =
    state.status === "success"
      ? es
        ? "Recibimos tu consulta. Te vamos a responder por email."
        : "We received your inquiry and will reply by email."
      : state.status === "error"
        ? state.deliveryError
          ? es
            ? "No pudimos confirmar el envío. Escribinos por email."
            : "We couldn’t confirm delivery. Please email us."
          : es
            ? "Revisá tus datos e intentá de nuevo."
            : "Check your details and try again."
        : null;
  const fields = (
    <>
      <fieldset className="vp-choice" disabled={embedded}>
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
        disabled={embedded || !hasService}
        aria-hidden={!showDetails}
        inert={!showDetails}
      >
        <legend>{es ? "Tus datos de contacto" : "Your contact details"}</legend>
        <div className="vp-detail-fields">
          <label>
            {es ? "Nombre" : "Name"}
            <input
              name="name"
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.currentTarget.value })}
              aria-invalid={state.fieldErrors?.name || undefined}
              autoComplete="name"
              placeholder={es ? "Tu nombre" : "Your name"}
              required
              maxLength={200}
            />
          </label>
          <label>
            Email
            <input
              name="email"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.currentTarget.value })}
              aria-invalid={state.fieldErrors?.email || undefined}
              type="email"
              autoComplete="email"
              placeholder={es ? "nombre@ejemplo.com" : "name@example.com"}
              required
              maxLength={254}
            />
          </label>
          <label>
            {es ? "WhatsApp (opcional)" : "WhatsApp (optional)"}
            <input
              name="tel"
              value={values.tel}
              onChange={(e) => setValues({ ...values, tel: e.currentTarget.value })}
              type="tel"
              autoComplete="tel"
              placeholder={es ? "Tu número de contacto" : "Contact number"}
              maxLength={35}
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
              maxLength={4500}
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
      data-has-service={hasService}
      action={action}
      aria-busy={pending}
      onSubmit={(e) => {
        if (
          window.self !== window.top ||
          !hasService ||
          pending ||
          state.status === "success"
        ) {
          e.preventDefault();
          return;
        }
        const token = submissionId.current;
        if (token && !token.value) token.value = crypto.randomUUID?.() ?? "";
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="submissionId" ref={submissionId} defaultValue="" />
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {fields}
      <div className="vp-form-actions" aria-hidden={!hasService} inert={!hasService}>
        {result ? (
          <output
            className="vp-preview-notice"
            role={state.status === "error" ? "alert" : "status"}
          >
            {result}
          </output>
        ) : null}
        <button
          className="vp-compact vp-submit"
          type="submit"
          disabled={!hasService || pending || state.status === "success"}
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
