import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { getProjectSocialImage } from "../src/components/vnt-proposal/project-covers.ts";

test("the eight versioned social covers declare their verified dimensions", async () => {
  for (const slug of [
    "akdemia-autoescuela",
    "aleatur",
    "argenpel",
    "el-faraon-catering",
    "luquisound",
    "luquisound-cotizador",
    "mat-pilates",
    "rodrigo-stampone",
  ]) {
    const url = `/projects/${slug}/portada-studio-v6.webp`;
    const alt = `${slug} · Project cover`;
    await access(path.join(process.cwd(), "public", url));
    assert.deepEqual(getProjectSocialImage(url, alt), {
      url,
      alt,
      width: 1600,
      height: 1040,
      type: "image/webp",
    });
  }
});

test("unmeasured cover images keep their URL and alt without invented dimensions", () => {
  const alt = "Project cover";
  for (const url of [
    "/projects/luquisound/portada-studio-v7.webp",
    "/projects/luquisound/portada-studio-v6.png",
    "/projects/new-case/portada-studio-v6.webp",
    "https://example.com/projects/luquisound/portada-studio-v6.webp",
  ]) {
    assert.deepEqual(getProjectSocialImage(url, alt), { url, alt });
  }
});
