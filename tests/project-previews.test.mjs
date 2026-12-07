import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import { getProjectPreview, getProjectViewport } from "../src/lib/project-previews.ts";

const cases = [
  ["mat-pilates", "https://matpilatescn.com/"],
  ["argenpel", "https://argen-pel.com.ar/"],
  [
    "el-faraon-catering",
    "https://elfaraoncatering.com.ar/",
    "https://elfaraoncatering.com.ar/menu/corpo/",
  ],
  ["akdemia-autoescuela", "https://akdemiaautoescuela.vercel.app/"],
  [
    "aleatur",
    "https://www.aleaturperfumes.com.ar/",
    "https://www.aleaturperfumes.com.ar/catalogo",
  ],
  ["luquisound", "https://luquisound.com/"],
  ["rodrigo-stampone", "https://rodristampone.events/"],
];

test("public previews use the authorized live documents in both locales", async () => {
  for (const [slug, desktopUrl, mobileUrl = desktopUrl] of cases) {
    const preview = getProjectPreview(slug);
    assert.ok(preview, slug);
    assert.equal(preview.desktop.url, desktopUrl);
    assert.equal(preview.mobile.url, mobileUrl);
    for (const locale of ["es", "en"]) {
      const file = path.join(process.cwd(), "content", "projects", slug, `${locale}.mdx`);
      const { data } = matter(await readFile(file, "utf8"));
      assert.equal(data.draft, false);
      assert.equal(new URL(data.url).origin, new URL(desktopUrl).origin);
    }
  }
});

test("private, draft and unknown project slugs cannot obtain a live preview", () => {
  for (const slug of [
    "luquisound-cotizador",
    "luquisound-ot",
    "luquisound-laboratorio",
    "ejemplo",
    "unknown",
    "constructor",
    "__proto__",
  ]) {
    assert.equal(getProjectPreview(slug), undefined);
  }
});

test("Argen Pel has a real desktop viewport without changing mobile or the other case sizes", () => {
  assert.deepEqual(getProjectViewport("argenpel", false), { width: 1440, height: 900 });
  assert.deepEqual(getProjectViewport("argenpel", true), { width: 390, height: 760 });
  assert.deepEqual(getProjectViewport("luquisound", false), { width: 1280, height: 800 });
});
