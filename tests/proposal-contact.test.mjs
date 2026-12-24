import assert from "node:assert/strict";
import test from "node:test";
import {
  prepareProposalContact,
  readProposalDraft,
} from "../src/lib/proposal-contact.ts";

test("the redesigned form requires a valid service in the current locale", () => {
  const data = new FormData();
  data.set("locale", "es");
  assert.equal(prepareProposalContact(data), null);
  data.append("services", "Website");
  assert.equal(prepareProposalContact(data), null);
});

test("the redesigned form sends its selections and optional phone even without a note", () => {
  const data = new FormData();
  data.set("locale", "es");
  data.set("name", "Test Name");
  data.set("email", "example@example.com");
  data.append("services", "Sitio web");
  data.append("services", "Otros");
  data.set("tel", "+54 11 5555 5555");
  const prepared = prepareProposalContact(data);
  assert.ok(prepared);
  assert.equal(prepared.get("email"), "example@example.com");
  assert.equal(
    prepared.get("message"),
    "Servicios: Sitio web, Otros\n\nWhatsApp: +54 11 5555 5555",
  );
});

test("the three new services are recognized in each locale", () => {
  for (const [locale, heading, services] of [
    ["es", "Servicios", ["Audiovisual", "Identidad visual", "Mantenimiento"]],
    ["en", "Services", ["Audiovisual", "Visual identity", "Maintenance"]],
  ]) {
    const data = new FormData();
    data.set("locale", locale);
    for (const service of services) data.append("services", service);
    assert.equal(
      prepareProposalContact(data)?.get("message"),
      `${heading}: ${services.join(", ")}`,
    );
  }
});

test("a standalone submission keeps its draft before the message is prepared", () => {
  const data = new FormData();
  data.set("locale", "es");
  data.set("name", " Test Name ");
  data.set("email", "example@example.com");
  data.append("services", "Audiovisual");
  data.append("services", "Mantenimiento");
  data.set("tel", "+54 11 5555 5555");
  data.set("message", " Nota original ");

  const draft = readProposalDraft(data);
  const prepared = prepareProposalContact(data);
  assert.equal(
    prepared?.get("message"),
    "Servicios: Audiovisual, Mantenimiento\n\nWhatsApp: +54 11 5555 5555\n\nNota original",
  );
  assert.deepEqual(draft, {
    name: " Test Name ",
    email: "example@example.com",
    services: ["Audiovisual", "Mantenimiento"],
    tel: "+54 11 5555 5555",
    message: " Nota original ",
  });
});

test("a standalone draft restores only bounded text and recognized services", () => {
  const data = new FormData();
  data.set("locale", "en");
  data.set("name", new File(["not text"], "name.txt"));
  data.set("email", "e".repeat(300));
  data.set("tel", "1".repeat(40));
  data.set("message", "m".repeat(5000));
  data.append("services", "Identidad visual");
  data.append("services", "Maintenance");
  assert.deepEqual(readProposalDraft(data), {
    name: "",
    email: "e".repeat(254),
    tel: "1".repeat(35),
    message: "m".repeat(4500),
    services: ["Maintenance"],
  });
  assert.equal(prepareProposalContact(data), null);
});

test("messages stay within the established delivery limits", () => {
  const data = new FormData();
  data.set("locale", "en");
  data.append("services", "Custom system");
  data.set("message", "a".repeat(6000));
  const message = prepareProposalContact(data)?.get("message");
  assert.ok(typeof message === "string" && message.length < 5000);
  assert.match(message, /^Services: Custom system/);
});
