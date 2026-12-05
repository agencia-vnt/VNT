import assert from "node:assert/strict";
import test from "node:test";
import { prepareProposalContact } from "../src/lib/proposal-contact.ts";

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

test("messages stay within the established delivery limits", () => {
  const data = new FormData();
  data.set("locale", "en");
  data.append("services", "Custom system");
  data.set("message", "a".repeat(6000));
  const message = prepareProposalContact(data)?.get("message");
  assert.ok(typeof message === "string" && message.length < 5000);
  assert.match(message, /^Services: Custom system/);
});
