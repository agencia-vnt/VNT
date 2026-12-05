import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import { getProjectPreview } from "../src/lib/project-previews.ts";

const cases = [
  ["mat-pilates", "https://matpilatescn.com/"],
  ["argenpel", "https://argen-pel.com.ar/productos/higienico"],
  ["el-faraon-catering", "https://elfaraoncatering.com.ar/"],
  ["akdemia-autoescuela", "https://akdemiaautoescuela.vercel.app/"],
  ["aleatur", "https://aleatur.vercel.app/catalogo"],
  ["luquisound", "https://luquisound.com/"],
  ["rodrigo-stampone", "https://rodristampone.events/"],
];

test("public previews use the authorized documents and existing captures in both locales", async () => {
  for (const [slug, desktopUrl] of cases) {
    const preview = getProjectPreview(slug);
    assert.ok(preview, slug);
    assert.equal(preview.desktop.url, desktopUrl);
    assert.equal(
      preview.mobile.url,
      slug === "el-faraon-catering"
        ? "https://elfaraoncatering.com.ar/menu/corpo/"
        : desktopUrl,
    );
    for (const device of ["desktop", "mobile"]) {
      assert.ok(preview[device].image.startsWith(`/projects/${slug}/`));
      const imagePath = path.join(process.cwd(), "public", preview[device].image);
      assert.equal((await stat(imagePath)).isFile(), true);
    }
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
    "ejemplo",
    "unknown",
    "constructor",
    "__proto__",
  ]) {
    assert.equal(getProjectPreview(slug), undefined);
  }
});
