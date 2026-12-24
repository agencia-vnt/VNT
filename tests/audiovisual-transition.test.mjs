import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import {
  afterLayerPaint,
  allowPosterPreview,
  categoryVisual,
  mediaPreferences,
  startCategoryTimeout,
} from "../src/components/vnt-proposal/audiovisual-transition.ts";

test("avoids speculative downloads with data saver or a slow connection", () => {
  assert.equal(allowPosterPreview(), true);
  assert.equal(allowPosterPreview({ effectiveType: "4g" }), true);
  assert.equal(allowPosterPreview({ saveData: true, effectiveType: "4g" }), false);
  assert.equal(allowPosterPreview({ effectiveType: "slow-2g" }), false);
  assert.equal(allowPosterPreview({ effectiveType: "2g" }), false);
});

test("autoplays only when motion and data preferences allow it", () => {
  assert.deepEqual(mediaPreferences(false), { autoplay: true, preview: true });
  assert.deepEqual(mediaPreferences(true), { autoplay: false, preview: true });
  assert.deepEqual(mediaPreferences(false, { saveData: true }), {
    autoplay: false,
    preview: false,
  });
  assert.deepEqual(mediaPreferences(false, { effectiveType: "2g" }), {
    autoplay: true,
    preview: false,
  });
});

test("shows a neutral frame when both posters and playback fail", () => {
  const waitingForVideo = {
    posterReady: false,
    postersFailed: true,
    playback: "pending",
    timedOut: false,
  };
  assert.equal(categoryVisual(waitingForVideo), "pending");
  assert.equal(
    categoryVisual({ ...waitingForVideo, playback: "unavailable" }),
    "fallback",
  );
  assert.equal(categoryVisual({ ...waitingForVideo, playback: "playing" }), "media");
});

test("a stalled destination stops holding the previous category after six seconds", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let timedOut = false;
  const stop = startCategoryTimeout(() => {
    timedOut = true;
  });
  t.after(stop);
  const waiting = { posterReady: false, postersFailed: false, playback: "pending" };

  t.mock.timers.tick(5999);
  assert.equal(categoryVisual({ ...waiting, timedOut }), "pending");
  t.mock.timers.tick(1);
  assert.equal(categoryVisual({ ...waiting, timedOut }), "fallback");
  assert.equal(categoryVisual({ ...waiting, timedOut, posterReady: true }), "media");
});

test("a superseded destination cancels its timeout", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const stop = startCategoryTimeout(() => assert.fail("released a superseded category"));
  t.mock.timers.tick(5999);
  stop();
  t.mock.timers.tick(6000);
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
