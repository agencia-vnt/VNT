import assert from "node:assert/strict";
import { test } from "node:test";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server.js";
import nextConfig from "../next.config.ts";

test("only the two home documents allow the canonical VALMA origin", async () => {
  for (const path of ["/es", "/en", "/es/", "/en?source=portfolio"]) {
    const response = await unstable_getResponseFromNextConfig({
      url: `https://vntagencia.com${path}`,
      nextConfig,
    });
    assert.equal(
      response.headers.get("Content-Security-Policy"),
      "frame-ancestors https://valmagraphic.com",
    );
    assert.equal(response.headers.get("X-Frame-Options"), null);
    assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  }
});

test("other documents and service routes reject framing", async () => {
  for (const path of [
    "/es/contacto",
    "/en/proyectos",
    "/es/proyectos/mat-pilates",
    "/api/signature-arrival",
    "/r/example-site",
    "/es/extra",
    "/favicon.ico",
  ]) {
    const response = await unstable_getResponseFromNextConfig({
      url: `https://vntagencia.com${path}`,
      nextConfig,
    });
    assert.equal(
      response.headers.get("Content-Security-Policy"),
      "frame-ancestors 'none'",
    );
    assert.equal(response.headers.get("X-Frame-Options"), "DENY");
  }
});

test("the root retains its temporary language redirect", async () => {
  const response = await unstable_getResponseFromNextConfig({
    url: "https://vntagencia.com/",
    nextConfig,
  });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("Location"), "https://vntagencia.com/es");
});
