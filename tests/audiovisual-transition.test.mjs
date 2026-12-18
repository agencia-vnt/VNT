import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import {
  afterLayerPaint,
  allowPosterPreview,
} from "../src/components/vnt-proposal/audiovisual-transition.ts";

test("avoids speculative downloads with data saver or a slow connection", () => {
  assert.equal(allowPosterPreview(), true);
  assert.equal(allowPosterPreview({ effectiveType: "4g" }), true);
  assert.equal(allowPosterPreview({ saveData: true, effectiveType: "4g" }), false);
  assert.equal(allowPosterPreview({ effectiveType: "slow-2g" }), false);
  assert.equal(allowPosterPreview({ effectiveType: "2g" }), false);
});

function frames(t) {
  const pending = new Map();
  let id = 0;
  globalThis.requestAnimationFrame = (callback) => {
    pending.set(++id, callback);
    return id;
  };
  globalThis.cancelAnimationFrame = (key) => pending.delete(key);
  t.after(() => {
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  });
  return async () => {
    for (const [key, callback] of [...pending]) {
      pending.delete(key);
      callback();
    }
    await setImmediate();
  };
}

test("keeps the previous visual through the entire fade", async (t) => {
  const paint = frames(t);
  const fade = Promise.withResolvers();
  const layer = { getAnimations: () => [{ finished: fade.promise }] };
  let releases = 0;
  afterLayerPaint(layer, () => releases++);
  await paint();
  await paint();
  assert.equal(releases, 0);
  fade.resolve();
  await setImmediate();
  assert.equal(releases, 0);
  await paint();
  await paint();
  assert.equal(releases, 1);
});

test("even without animation the incoming still gets a paint before release", async (t) => {
  const paint = frames(t);
  let released = false;
  afterLayerPaint({ getAnimations: () => [] }, () => {
    released = true;
  });
  await paint();
  assert.equal(released, false);
  await paint();
  assert.equal(released, true);
});

test("rapid reversals cancel pending paints and ignore stale completion", async (t) => {
  const paint = frames(t);
  const fade = Promise.withResolvers();
  const layer = { getAnimations: () => [{ finished: fade.promise }] };
  const release = () => assert.fail("released a superseded layer");
  afterLayerPaint(layer, release)();
  const cancel = afterLayerPaint(layer, release);
  await paint();
  cancel();
  fade.reject(new DOMException("Interrupted", "AbortError"));
  await setImmediate();
  const cancelPaint = afterLayerPaint({ getAnimations: () => [] }, release);
  await paint();
  cancelPaint();
  await paint();
});
