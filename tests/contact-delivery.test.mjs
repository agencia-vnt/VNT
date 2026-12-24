import assert from "node:assert/strict";
import { test } from "node:test";
import { deliverContact } from "../src/lib/contact-delivery.ts";
import { submitContact } from "../src/lib/contact-validation.ts";
import { siteConfig } from "../src/site.config.ts";

const submission = {
  name: "Ada",
  email: "ada@example.com",
  company: "Example",
  message: "Please tell me about your services.",
  locale: "es",
};
const submissionId = "b0ed1562-8970-4c6a-86d8-daa52e63df69";
const reference = "35d3d7ba-069f-4a18-8ce4-d6c229ab36b8";

function harness(t, handler = async () => Response.json({ id: "accepted-id" })) {
  const originalKey = process.env.RESEND_API_KEY;
  const originalSender = process.env.CONTACT_FROM_EMAIL;
  process.env.RESEND_API_KEY = "test-only-api-key";
  process.env.CONTACT_FROM_EMAIL = siteConfig.contactSender;
  t.after(() => {
    if (originalKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = originalKey;
    if (originalSender === undefined) delete process.env.CONTACT_FROM_EMAIL;
    else process.env.CONTACT_FROM_EMAIL = originalSender;
  });
  const requests = [];
  const logs = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url, options });
    return handler(url, options);
  });
  t.mock.method(console, "warn", (...values) => logs.push(values));
  return { requests, logs };
}

test("delivery uses the configured recipient and visitor Reply-To with a bounded request", async (t) => {
  const { requests, logs } = harness(t);
  process.env.CONTACT_FROM_EMAIL = " WEB@VNTAGENCIA.COM ";
  assert.equal(
    await deliverContact(submission, submissionId, reference, siteConfig),
    "sent",
  );
  assert.equal(requests.length, 1);
  const { url, options } = requests[0];
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(options.method, "POST");
  assert.equal(options.cache, "no-store");
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(options.headers.Authorization, "Bearer test-only-api-key");
  assert.deepEqual(JSON.parse(options.body), {
    from: "web@vntagencia.com",
    to: ["vntclub@gmail.com"],
    reply_to: submission.email,
    subject: "Consulta de Ada (Example)",
    text: `Nombre: Ada\nEmail: ada@example.com\nEmpresa: Example\n\n${submission.message}`,
  });
  assert.deepEqual(logs, []);
});

test("missing credentials and an unexpected sender stop before the provider", async (t) => {
  const { requests, logs } = harness(t);
  for (const key of [undefined, "", "key with spaces"]) {
    if (key === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = key;
    assert.equal(
      await deliverContact(submission, submissionId, reference, siteConfig),
      "unavailable",
    );
    assert.equal(logs.at(-1)[1].code, "missing_or_invalid_api_key");
  }
  process.env.RESEND_API_KEY = "test-only-api-key";
  for (const sender of [undefined, "", "visitor@gmail.com", "web@preview.vercel.app"]) {
    if (sender === undefined) delete process.env.CONTACT_FROM_EMAIL;
    else process.env.CONTACT_FROM_EMAIL = sender;
    assert.equal(
      await deliverContact(submission, submissionId, reference, siteConfig),
      "unavailable",
    );
    assert.equal(logs.at(-1)[1].code, "invalid_sender_config");
  }
  assert.equal(requests.length, 0);
});

test("retries preserve the provider key and changed content or submission creates a new key", async (t) => {
  const { requests } = harness(t);
  await deliverContact(submission, submissionId, reference, siteConfig);
  await deliverContact(submission, submissionId, "another-reference", siteConfig);
  await deliverContact(
    { ...submission, message: "A different project and message." },
    submissionId,
    reference,
    siteConfig,
  );
  await deliverContact(submission, "another-submission", reference, siteConfig);
  const keys = requests.map(({ options }) => options.headers["Idempotency-Key"]);
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[0], keys[2]);
  assert.notEqual(keys[0], keys[3]);
  assert.match(keys[0], /^vnt-contact\/[a-f0-9]{64}$/);
});

test("replaying a receipt on one instance succeeds without repeating the analytics event", async (t) => {
  let receiptId = "replayed-receipt";
  const { requests } = harness(t, async () => Response.json({ id: receiptId }));
  const events = [];
  const delivery = {
    send: (...args) => deliverContact(...args, siteConfig),
    onSubmitted: async (...properties) => events.push(properties),
  };
  const form = new FormData();
  for (const [key, value] of Object.entries({ ...submission, submissionId })) {
    form.set(key, value);
  }
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await submitContact(form, delivery), { status: "success" });
  }
  assert.equal(requests.length, 2);
  assert.deepEqual(events, [["es"]]);

  receiptId = "another-receipt";
  form.set("message", "Please tell me about a different project.");
  assert.deepEqual(await submitContact(form, delivery), { status: "success" });
  assert.deepEqual(events, [["es"], ["es"]]);
});

test("native retries without a submission UUID reuse the content key", async (t) => {
  const { requests } = harness(t);
  await deliverContact(submission, undefined, reference, siteConfig);
  await deliverContact(submission, undefined, "another-reference", siteConfig);
  assert.equal(
    requests[0].options.headers["Idempotency-Key"],
    requests[1].options.headers["Idempotency-Key"],
  );
});

test("provider statuses distinguish a limit, an uncertain result and a definitive rejection", async (t) => {
  let status = 400;
  const { logs } = harness(t, async () =>
    Response.json(
      { name: "validation_error", message: "Private provider detail" },
      { status },
    ),
  );
  for (const [httpStatus, expected] of [
    [400, "unavailable"],
    [401, "unavailable"],
    [403, "unavailable"],
    [408, "uncertain"],
    [409, "uncertain"],
    [429, "limited"],
    [500, "uncertain"],
    [503, "uncertain"],
  ]) {
    status = httpStatus;
    assert.equal(
      await deliverContact(submission, submissionId, reference, siteConfig),
      expected,
    );
    assert.deepEqual(logs.at(-1), [
      "[contacto]",
      { reference, code: "validation_error", httpStatus },
    ]);
  }
});

test("an empty or malformed success receipt never confirms delivery", async (t) => {
  let receipt = {};
  harness(t, async () => Response.json(receipt));
  for (const value of [{}, { id: "" }, { id: " " }, { id: 123 }, null]) {
    receipt = value;
    assert.equal(
      await deliverContact(submission, submissionId, reference, siteConfig),
      "uncertain",
    );
  }
});

test("a malformed provider body is uncertain on success and rejected on a client error", async (t) => {
  let status = 200;
  harness(t, async () => new Response("not JSON", { status }));
  assert.equal(
    await deliverContact(submission, submissionId, reference, siteConfig),
    "uncertain",
  );
  status = 403;
  assert.equal(
    await deliverContact(submission, submissionId, reference, siteConfig),
    "unavailable",
  );
});

test("network failures keep delivery uncertain", async (t) => {
  const { logs } = harness(t, async () => {
    throw new Error("Sensitive failure detail");
  });
  assert.equal(
    await deliverContact(submission, submissionId, reference, siteConfig),
    "uncertain",
  );
  assert.equal(logs[0][1].code, "network_or_timeout");
});

test("the ten-second deadline cancels the provider request", async (t) => {
  const controller = new AbortController();
  t.mock.method(AbortSignal, "timeout", (milliseconds) => {
    assert.equal(milliseconds, 10_000);
    return controller.signal;
  });
  harness(t, async (_url, { signal }) => {
    const pending = new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
    controller.abort(new DOMException("Timed out", "TimeoutError"));
    return pending;
  });
  assert.equal(
    await deliverContact(submission, submissionId, reference, siteConfig),
    "uncertain",
  );
  assert.ok(controller.signal.aborted);
});

test("failure logs exclude payload, credentials and arbitrary provider strings", async (t) => {
  const { logs } = harness(t, async () =>
    Response.json(
      { name: submission.email, message: submission.message },
      { status: 403 },
    ),
  );
  await deliverContact(submission, submissionId, submission.message, siteConfig);
  assert.deepEqual(logs, [
    ["[contacto]", { reference: "invalid", code: "provider_rejected", httpStatus: 403 }],
  ]);
  const output = JSON.stringify(logs);
  for (const secret of [submission.email, submission.message, "test-only-api-key"])
    assert.equal(output.includes(secret), false);
});

test("a multiline name cannot introduce a newline in the email subject", async (t) => {
  const { requests } = harness(t);
  await deliverContact(
    { ...submission, name: "Ada\r\nOther", company: undefined },
    submissionId,
    reference,
    siteConfig,
  );
  const mail = JSON.parse(requests[0].options.body);
  assert.doesNotMatch(mail.subject, /[\r\n]/);
  assert.equal(mail.subject, "Consulta de Ada  Other");
  assert.equal(mail.text.includes("Empresa:"), false);
});
