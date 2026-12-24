import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { getProjectCaseCopy } from "../src/components/vnt-proposal/project-case-copy.ts";
import { getProjectDemo } from "../src/components/vnt-proposal/project-case-demos.ts";
import { getProjectToolNotes } from "../src/components/vnt-proposal/project-case-tools.ts";
import { defaultLocale, locales } from "../src/i18n/config.ts";
import { createProjectContent, isPublished } from "../src/lib/project-content.ts";
import {
  getFallbackScreen,
  getProjectPreview,
  getProjectViewport,
} from "../src/lib/project-previews.ts";

const content = createProjectContent({
  contentDir: path.join(process.cwd(), "content", "projects"),
  publicDir: path.join(process.cwd(), "public"),
  locales,
  defaultLocale,
  production: true,
});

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

test("preview URLs stay registered and match the published projects in both locales", async () => {
  for (const [slug, desktopUrl, mobileUrl = desktopUrl] of cases) {
    const preview = getProjectPreview(slug);
    assert.ok(preview, slug);
    assert.equal(preview.desktop.url, desktopUrl);
    assert.equal(preview.mobile.url, mobileUrl);
    for (const locale of locales) {
      const project = await content.getProject(slug, locale);
      assert.ok(project, `Falta el caso registrado para ${slug}`);
      if (!isPublished(project, true)) continue;
      const { url } = project.frontmatter;
      assert.ok(url, `${locale}/${slug}`);
      assert.equal(new URL(url).origin, new URL(desktopUrl).origin);
    }
  }
});

test("every live case has local screenshots and localized descriptions for each page", async () => {
  for (const locale of locales) {
    const file = path.join(
      process.cwd(),
      "src",
      "i18n",
      "dictionaries",
      `${locale}.json`,
    );
    const { captures } = JSON.parse(await readFile(file, "utf8")).work.preview;
    const publishedSlugs = new Set(
      (await content.getAllProjects(locale)).map(({ slug }) => slug),
    );
    for (const [slug, desktopUrl, mobileUrl = desktopUrl] of cases) {
      if (!publishedSlugs.has(slug)) continue;
      const captions = captures[slug];
      assert.equal(
        captions?.length,
        desktopUrl === mobileUrl ? 1 : 2,
        `${locale}/${slug}`,
      );
      assert.ok(
        captions.every((text) => text.trim()),
        slug,
      );
      assert.equal(new Set(captions).size, captions.length, slug);
      for (const compact of [false, true]) {
        const first = getFallbackScreen(slug, 0, compact);
        const second = getFallbackScreen(slug, 1, compact);
        assert.notEqual(first.src, second.src, slug);
        for (const screen of [first, second]) {
          await access(path.join(process.cwd(), "public", screen.src));
        }
      }
    }
  }
});

test("internal tools and unregistered projects have no live preview URL", () => {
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

test("each workshop tool has two distinct local demo views, a story and technology notes", async () => {
  for (const slug of [
    "luquisound-cotizador",
    "luquisound-ot",
    "luquisound-laboratorio",
  ]) {
    for (const locale of ["es", "en"]) {
      const views = getProjectDemo(slug, locale);
      assert.equal(views?.length, 2, slug);
      assert.notEqual(views[0].src, views[1].src);
      assert.notEqual(views[0].label, views[1].label);
      for (const view of views) {
        assert.ok(view.src.startsWith(`/projects/${slug}/`), view.src);
        assert.ok(view.label && view.alt);
        await access(path.join(process.cwd(), "public", view.src));
      }
      assert.ok(getProjectCaseCopy(slug, locale)?.solution);
      assert.ok(getProjectToolNotes(slug, locale).length);
    }
  }
  for (const slug of ["luquisound", "ejemplo", "constructor", "__proto__"]) {
    assert.equal(getProjectDemo(slug, "es"), undefined);
  }
});

test("Argen Pel has a real desktop viewport without changing mobile or the other case sizes", () => {
  assert.deepEqual(getProjectViewport("argenpel", false), { width: 1440, height: 900 });
  assert.deepEqual(getProjectViewport("argenpel", true), { width: 390, height: 760 });
  assert.deepEqual(getProjectViewport("luquisound", false), { width: 1280, height: 800 });
});
