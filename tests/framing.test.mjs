import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { test } from "node:test";
import nextConfig from "../next.config.ts";

// El runner de Node no ejecuta el arranque del servidor de Next, que expone
// AsyncLocalStorage antes de importar los módulos de renderizado.
globalThis.AsyncLocalStorage ??= AsyncLocalStorage;
const { unstable_getResponseFromNextConfig } = await import(
  "next/experimental/testing/server.js"
);

test("public editorial routes and the contact preview allow the canonical VALMA origin", async () => {
  for (const path of [
    "/es",
    "/en",
    "/es/",
    "/en?source=portfolio",
    "/es/empresa",
    "/en/empresa/",
    "/es/contacto",
    "/en/contacto/",
    "/es/proyectos",
    "/en/proyectos/",
    "/es/proyectos/mat-pilates",
    "/en/proyectos/luquisound-herramientas",
  ]) {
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
    "/es/contacto/extra",
    "/en/contacto/extra",
    "/es/contacto/formulario",
    "/en/contacto/formulario",
    "/es/empresa/extra",
    "/en/proyectos/mat-pilates/extra",
    "/pt/proyectos",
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

test("only signature routes override the general referrer policy", async () => {
  for (const path of [
    "/r/example-site",
    "/api/signature-arrival",
    "/es",
    "/es/contacto",
  ]) {
    const response = await unstable_getResponseFromNextConfig({
      url: `https://vntagencia.com${path}`,
      nextConfig,
    });
    assert.equal(
      response.headers.get("Referrer-Policy"),
      path.startsWith("/es") ? "strict-origin-when-cross-origin" : "no-referrer",
    );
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
