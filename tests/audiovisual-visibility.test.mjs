import assert from "node:assert/strict";
import { test } from "node:test";
import { startAutoHide } from "../src/components/vnt-proposal/audiovisual-visibility.ts";

function start(t, entranceRemaining = 0) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const page = new EventTarget();
  const stage = Object.assign(new EventTarget(), { ownerDocument: page });
  const panel = Object.assign(new EventTarget(), {
    focused: false,
    matches: (selector) => selector === ":focus-within" && panel.focused,
  });
  const changes = [];
  const stop = startAutoHide(stage, panel, entranceRemaining, (value) =>
    changes.push(value),
  );
  t.after(stop);
  return { stage, panel, page, changes, stop, tick: (ms) => t.mock.timers.tick(ms) };
}

test("allows ten seconds after both the first play and the entrance", (t) => {
  const { changes, tick } = start(t, 530);
  tick(10_529);
  assert.deepEqual(changes, []);
  tick(1);
  assert.deepEqual(changes, [true]);
});

test("a late play still gets ten seconds and a completed tap grants twenty", (t) => {
  const { stage, changes, tick } = start(t, -1500);
  tick(9999);
  assert.deepEqual(changes, []);
  tick(1);
  stage.dispatchEvent(new Event("pointerdown"));
  stage.dispatchEvent(new Event("pointerup"));
  assert.deepEqual(changes, [true]);
  stage.dispatchEvent(new Event("click"));
  tick(19_999);
  assert.deepEqual(changes, [true, false]);
  tick(1);
  assert.deepEqual(changes, [true, false, true]);
});

test("does not hide during a gesture, scrolling or keyboard navigation", (t) => {
  const { stage, panel, changes, tick } = start(t);
  tick(9000);
  stage.dispatchEvent(new Event("pointerdown"));
  tick(4000);
  stage.dispatchEvent(new Event("pointercancel"));
  tick(19_000);
  panel.dispatchEvent(new Event("scroll"));
  tick(19_000);
  panel.focused = true;
  panel.dispatchEvent(new Event("focusin"));
  tick(22_000);
  assert.deepEqual(changes, [false]);
  panel.focused = false;
  panel.dispatchEvent(new Event("focusout"));
  tick(20_000);
  assert.deepEqual(changes, [false, true]);
});

test("keyboard or skip link focus restores a hidden panel immediately", (t) => {
  const { panel, changes, tick } = start(t);
  tick(10_000);
  assert.deepEqual(changes, [true]);
  panel.focused = true;
  panel.dispatchEvent(new Event("focusin"));
  tick(60_000);
  assert.deepEqual(changes, [true, false]);
});

test("returning from the background restores the full reading interval", (t) => {
  const { changes, tick, page } = start(t);
  tick(10_000);
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  tick(60_000);
  assert.equal(changes.at(-1), false);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  tick(19_999);
  assert.equal(changes.at(-1), false);
  tick(1);
  assert.equal(changes.at(-1), true);
});

test("stopping cancels the timer and all subsequent interactions", (t) => {
  const { stage, panel, page, changes, tick, stop } = start(t);
  stop();
  stage.dispatchEvent(new Event("click"));
  panel.dispatchEvent(new Event("scroll"));
  page.dispatchEvent(new Event("visibilitychange"));
  tick(30_000);
  assert.deepEqual(changes, []);
});
