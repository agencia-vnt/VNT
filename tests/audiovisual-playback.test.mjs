import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import {
  shuffleClips,
  startClipSequence,
} from "../src/components/vnt-proposal/audiovisual-playback.ts";

test("shuffles the whole playlist without changing the approved clips", () => {
  const clips = Object.freeze(["a", "b", "c", "d"]);
  const draws = [0.6, 0, 0.8];
  const order = shuffleClips(clips, null, () => draws.shift());
  assert.deepEqual(order, ["d", "b", "a", "c"]);
  assert.deepEqual(clips, ["a", "b", "c", "d"]);
});

test("a repeated opener moves into the same lap, even with identical random draws", () => {
  const clips = ["a", "b", "c"];
  const first = shuffleClips(clips, null, () => 0);
  const next = shuffleClips(clips, first[0], () => 0);
  assert.notEqual(next[0], first[0]);
  assert.deepEqual(next.toSorted(), clips);
  assert.deepEqual(shuffleClips(["a"], "a"), ["a"]);
});

class Video extends EventTarget {
  currentTime = 0;
  paused = true;
  ended = false;
  error = null;
  playCount = 0;
  loadCount = 0;
  failures = 0;
  pendingPlay;

  async play() {
    this.playCount += 1;
    if (this.failures > 0) {
      this.failures -= 1;
      throw new DOMException("Clip unavailable", "NotSupportedError");
    }
    this.paused = false;
    this.ended = false;
    await this.pendingPlay;
    this.dispatchEvent(new Event("playing"));
  }

  pause() {
    this.paused = true;
  }

  load() {
    this.loadCount += 1;
    this.currentTime = 0;
    this.paused = true;
    this.ended = false;
    this.error = null;
  }

  finish() {
    this.currentTime = 4;
    this.paused = true;
    this.ended = true;
    this.dispatchEvent(new Event("ended"));
  }

  fail() {
    this.paused = true;
    this.error = { code: 3 };
    this.dispatchEvent(new Event("error"));
  }
}

function start(t, videos) {
  const active = [0];
  const stop = startClipSequence(videos, (index) => active.push(index));
  t.after(stop);
  return { active, stop };
}

function playCounts(videos) {
  return videos.map((video) => video.playCount);
}

test("plays each clip in order and starts the first again", async (t) => {
  const videos = [new Video(), new Video(), new Video()];
  const { active } = start(t, videos);

  await setImmediate();
  assert.deepEqual(playCounts(videos), [1, 0, 0]);
  for (const [index, video] of videos.entries()) {
    assert.equal(active.at(-1), index);
    video.finish();
    await setImmediate();
  }

  assert.equal(active.at(-1), 0);
  assert.equal(videos[0].currentTime, 0);
  assert.deepEqual(playCounts(videos), [2, 1, 1]);
});

test("reloads a failed clip once, skips it, and tries it on the next lap", async (t) => {
  const [first, second, third] = [new Video(), new Video(), new Video()];
  second.failures = 2;
  const { active } = start(t, [first, second, third]);

  await setImmediate();
  first.finish();
  await setImmediate();

  assert.equal(second.playCount, 2);
  assert.equal(second.loadCount, 1);
  assert.equal(active.at(-1), 2);
  assert.equal(first.playCount, 1);
  assert.ok(!active.includes(1));

  third.finish();
  await setImmediate();
  assert.equal(active.at(-1), 0);

  first.finish();
  await setImmediate();
  assert.equal(second.playCount, 3);
  assert.equal(active.at(-1), 1);
});

test("retries a clip that errors during playback before advancing", async (t) => {
  const videos = [new Video(), new Video()];
  const { active } = start(t, videos);
  await setImmediate();

  videos[0].fail();
  await setImmediate();
  assert.equal(videos[0].playCount, 2);
  assert.equal(videos[0].loadCount, 1);
  assert.equal(active.at(-1), 0);

  videos[0].fail();
  await setImmediate();
  assert.equal(videos[0].playCount, 2);
  assert.equal(active.at(-1), 1);
});

test("blocked autoplay keeps the poster without retrying or loading other clips", async (t) => {
  const videos = [new Video(), new Video()];
  videos[0].pendingPlay = Promise.reject(new DOMException("Blocked", "NotAllowedError"));
  const { active } = start(t, videos);
  await setImmediate();

  assert.deepEqual(active, [0, null]);
  assert.deepEqual(playCounts(videos), [1, 0]);
  assert.ok(videos.every((video) => video.paused && video.loadCount === 0));
});

test("falls back to a static image when every clip fails", async (t) => {
  const videos = [new Video(), new Video()];
  for (const video of videos) video.failures = 2;
  const { active } = start(t, videos);

  await setImmediate();
  assert.equal(active.at(-1), null);
  assert.deepEqual(playCounts(videos), [2, 2]);
  assert.ok(videos.every((video) => video.loadCount === 1));

  videos[0].finish();
  await setImmediate();
  assert.equal(active.at(-1), null);
  assert.deepEqual(playCounts(videos), [2, 2]);
});

test("skips a clip whose playback does not start after a retry", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const videos = [new Video(), new Video()];
  const pending = Promise.withResolvers();
  videos[0].pendingPlay = pending.promise;
  const { active } = start(t, videos);
  await setImmediate();

  t.mock.timers.tick(6000);
  await setImmediate();
  assert.equal(videos[0].playCount, 2);

  t.mock.timers.tick(6000);
  await setImmediate();
  pending.resolve();
  await setImmediate();
  assert.equal(active.at(-1), 1);
  assert.ok(videos[0].paused);
});

test("stops a stalled playlist after one recovery window", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const videos = Array.from({ length: 14 }, () => new Video());
  const pending = Promise.withResolvers();
  for (const video of videos) video.pendingPlay = pending.promise;
  const { active } = start(t, videos);

  t.mock.timers.tick(6000);
  t.mock.timers.tick(6000);
  t.mock.timers.tick(5999);
  assert.deepEqual(active, [0]);
  t.mock.timers.tick(1);
  assert.deepEqual(active, [0, null]);
  assert.deepEqual(playCounts(videos).slice(0, 3), [2, 1, 0]);
  assert.ok(videos.every((video) => video.paused));

  pending.resolve();
  await setImmediate();
  assert.deepEqual(active, [0, null]);
});

test("repeated waiting events cannot prolong the recovery window", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const videos = [new Video(), new Video()];
  const pending = Promise.withResolvers();
  videos[0].pendingPlay = pending.promise;
  const { active } = start(t, videos);

  for (let i = 0; i < 4; i++) {
    t.mock.timers.tick(4000);
    videos[0].dispatchEvent(new Event("waiting"));
  }
  t.mock.timers.tick(2000);
  assert.deepEqual(active, [0, null]);
  assert.deepEqual(playCounts(videos), [1, 0]);

  pending.resolve();
  await setImmediate();
  assert.deepEqual(active, [0, null]);
});

test("successful playback cancels the recovery deadline", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const videos = [new Video(), new Video()];
  const pending = Promise.withResolvers();
  videos[0].pendingPlay = pending.promise;
  const { active } = start(t, videos);

  t.mock.timers.tick(5999);
  pending.resolve();
  await setImmediate();
  t.mock.timers.tick(18000);
  assert.deepEqual(active, [0, 0]);

  videos[0].finish();
  await setImmediate();
  assert.equal(active.at(-1), 1);
});

test("stopping pauses playback and ignores a late play result", async (t) => {
  const videos = [new Video(), new Video(), new Video()];
  const pending = Promise.withResolvers();
  videos[1].pendingPlay = pending.promise;
  const { active, stop } = start(t, videos);
  await setImmediate();

  videos[0].finish();
  await setImmediate();
  assert.equal(videos[1].playCount, 1);
  assert.equal(active.at(-1), 0);

  const notifications = active.length;
  stop();
  pending.resolve();
  await setImmediate();
  assert.ok(videos.every((video) => video.paused));

  videos[1].finish();
  await setImmediate();

  assert.equal(active.length, notifications);
  assert.deepEqual(playCounts(videos), [1, 1, 0]);
});
