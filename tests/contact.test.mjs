import assert from "node:assert/strict";
import { test } from "node:test";
import { submitContact } from "../src/lib/contact-validation.ts";

const baseValues = {
  name: "Ada",
  email: "ada@example.com",
  company: "Example",
  message: "Please tell me about your services.",
};

function makeForm(overrides = {}) {
  const formData = new FormData();
  const fields = {
    ...baseValues,
    locale: "es",
    website: "",
    ...overrides,
  };
  for (const [field, value] of Object.entries(fields)) {
    formData.set(field, value);
  }
  return formData;
}

test("an oversized company reports its field and skips delivery", async () => {
  let deliveries = 0;
  let events = 0;
  const state = await submitContact(makeForm({ company: "x".repeat(201) }), {
    send: async () => {
      deliveries += 1;
      return "sent";
    },
    onSubmitted: async () => {
      events += 1;
    },
  });
  assert.deepEqual(state, {
    status: "error",
    submissionId: "",
    fieldErrors: { company: true },
    fieldValues: { ...baseValues, company: "x".repeat(200) },
  });
  assert.equal(deliveries, 0);
  assert.equal(events, 0);
});

test("a filled honeypot succeeds before validation without delivery or analytics", async () => {
  const formData = new FormData();
  formData.set("website", "https://spam.example");
  const state = await submitContact(formData, {
    send: async () => assert.fail("The honeypot must not send mail"),
    onSubmitted: async () => assert.fail("The honeypot must not emit events"),
  });
  assert.deepEqual(state, { status: "success" });
});

test("validation reports all invalid editable fields", async () => {
  const state = await submitContact(
    makeForm({ name: "  ", email: "invalid", message: "short" }),
    { send: async () => assert.fail("Invalid fields must not reach the provider") },
  );
  assert.deepEqual(state, {
    status: "error",
    submissionId: "",
    fieldErrors: { name: true, email: true, message: true },
    fieldValues: { ...baseValues, name: "  ", email: "invalid", message: "short" },
  });
});

test("an unsupported locale gets a visible general error without delivery", async () => {
  const state = await submitContact(makeForm({ locale: "fr" }), {
    send: async () => assert.fail("Only configured locales may reach the provider"),
  });
  assert.deepEqual(state, { status: "error", fieldValues: baseValues, submissionId: "" });
});

test("accepted delivery trims inputs and only then records the locale", async () => {
  const calls = [];
  const state = await submitContact(
    makeForm({
      name: " Ada ",
      email: " ada@example.com ",
      company: " Example ",
      message: " Please tell me about your services. ",
      locale: "en",
    }),
    {
      send: async (submission) => {
        calls.push(["delivery", submission]);
        return "sent";
      },
      onSubmitted: async (...properties) => {
        calls.push(["analytics", ...properties]);
      },
    },
  );
  assert.deepEqual(state, { status: "success" });
  assert.deepEqual(calls, [
    [
      "delivery",
      {
        name: "Ada",
        email: "ada@example.com",
        company: "Example",
        message: "Please tell me about your services.",
        locale: "en",
      },
    ],
    ["analytics", "en"],
  ]);
});

test("a delivery failure preserves the draft and retry ID and reports the logged reference", async () => {
  const originalMessage = "  Please preserve my original message.  ";
  const submissionId = "050ae10f-6ebe-4718-9b78-8134528fc80a";
  const formData = makeForm({ message: originalMessage, submissionId });
  const references = new Set();
  let events = 0;
  for (const reason of ["unavailable", "uncertain", "limited"]) {
    let reference;
    const state = await submitContact(formData, {
      send: async (_submission, id, logReference) => {
        assert.equal(id, submissionId);
        reference = logReference;
        return reason;
      },
      onSubmitted: async () => {
        events++;
      },
    });
    assert.match(reference, /^[0-9a-f-]{36}$/);
    references.add(reference);
    assert.deepEqual(state, {
      status: "error",
      submissionId,
      fieldValues: { ...baseValues, message: originalMessage },
      deliveryError: { reason, reference },
    });
  }
  assert.equal(references.size, 3);
  assert.equal(events, 0);
});

test("an unexpected delivery exception logs only its reference and reports uncertainty", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  let events = 0;
  const state = await submitContact(makeForm(), {
    send: async () => {
      throw new Error("Simulated provider outage");
    },
    onSubmitted: async () => {
      events++;
    },
  });
  assert.equal(state.status, "error");
  assert.equal(state.submissionId, "");
  assert.deepEqual(state.fieldValues, baseValues);
  assert.equal(state.deliveryError.reason, "uncertain");
  assert.deepEqual(log.mock.calls[0].arguments, [
    "[contacto]",
    { reference: state.deliveryError.reference, code: "unexpected_delivery_error" },
  ]);
  assert.equal(events, 0);
});

test("analytics failure preserves accepted delivery", async () => {
  let accepted = false;
  const state = await submitContact(makeForm(), {
    send: async () => {
      accepted = true;
      return "sent";
    },
    onSubmitted: async () => {
      assert.equal(accepted, true);
      throw new Error("Simulated analytics outage");
    },
  });
  assert.deepEqual(state, { status: "success" });
});

test("valid boundary lengths and an omitted company are accepted", async () => {
  const formData = makeForm({ name: "n".repeat(200), message: "m".repeat(5000) });
  formData.delete("company");
  const state = await submitContact(formData, {
    send: async (submission) => {
      assert.equal(submission.company, undefined);
      return "sent";
    },
  });
  assert.deepEqual(state, { status: "success" });
});

test("oversized fields are rejected and values returned to the form are bounded", async () => {
  const state = await submitContact(
    makeForm({
      name: "n".repeat(201),
      email: "e".repeat(1000),
      company: "c".repeat(201),
      message: "m".repeat(5001),
    }),
    { send: async () => assert.fail("Oversized fields must not reach the provider") },
  );
  assert.deepEqual(state, {
    status: "error",
    submissionId: "",
    fieldErrors: { name: true, email: true, company: true, message: true },
    fieldValues: {
      name: "n".repeat(200),
      email: "e".repeat(254),
      company: "c".repeat(200),
      message: "m".repeat(5000),
    },
  });
});

test("file inputs are rejected and never become text field defaults", async () => {
  const formData = makeForm();
  formData.set("message", new Blob(["Not a text field"]), "project.txt");
  const state = await submitContact(formData, {
    send: async () => assert.fail("Files must not reach the provider"),
    onSubmitted: async () => assert.fail("Invalid fields must not emit events"),
  });
  assert.deepEqual(state, {
    status: "error",
    submissionId: "",
    fieldErrors: { message: true },
    fieldValues: {
      name: "Ada",
      email: "ada@example.com",
      company: "Example",
    },
  });
});
