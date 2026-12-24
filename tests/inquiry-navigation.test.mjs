import assert from "node:assert/strict";
import { test } from "node:test";
import {
  guardInquiry,
  listenForHistory,
  markHistoryPosition,
} from "../src/components/vnt-proposal/inquiry-navigation.ts";

function setup(t, legacy = false) {
  const prompts = [];
  const moves = [];
  const page = Object.assign(new EventTarget(), {
    document: new EventTarget(),
    location: new URL("https://vntagencia.com/es/contacto"),
    history: {
      state: { router: true },
      length: 3,
      replaceState(state) {
        this.state = state;
      },
      go: (delta) => moves.push(delta),
    },
    navigation: legacy ? undefined : { currentEntry: { index: 3 } },
    confirm: (text) => {
      prompts.push(text);
      return false;
    },
  });
  const stop = listenForHistory(page);
  t.after(stop);
  markHistoryPosition(page);
  // El router ya escucha al momento de empezar a escribir la consulta.
  const routed = [];
  page.addEventListener("popstate", () => routed.push(page.location.pathname));
  const release = guardInquiry(page, "leave", "language");
  t.after(release);
  function click(href, linkOptions = {}, modifiers = {}) {
    page.document.closest = () =>
      Object.assign(
        new URL(href, page.location),
        { hasAttribute: () => false },
        linkOptions,
      );
    const event = Object.assign(new Event("click", { cancelable: true }), {
      button: 0,
      ...modifiers,
    });
    return page.document.dispatchEvent(event);
  }
  return { page, prompts, moves, click, release, routed };
}

test("only leaving the current inquiry in this tab asks for confirmation", (t) => {
  const { click, prompts } = setup(t);
  assert.equal(click("#contenido"), true);
  assert.equal(click("mailto:info@example.org"), true);
  assert.equal(click("/es/empresa", { target: "_blank" }), true);
  assert.equal(click("/es/proyectos", {}, { metaKey: true }), true);
  assert.equal(click("/es/proyectos", {}, { ctrlKey: true }), true);
  assert.equal(click("/es/empresa"), false);
  assert.equal(click("/en/contacto", { hreflang: "en" }), false);
  assert.deepEqual(prompts, ["leave", "language"]);
});

test("cancelled history navigation returns to the original entry before the router runs", (t) => {
  const { page, moves, prompts, routed } = setup(t);
  assert.deepEqual(page.history.state, { router: true });
  for (const index of [1, 4]) {
    page.navigation.currentEntry.index = index;
    page.location.pathname = "/es/empresa";
    page.dispatchEvent(new Event("popstate"));
    assert.deepEqual(routed, []);
  }
  assert.deepEqual(moves, [2, -1]);
  page.location.pathname = "/es/contacto";
  page.dispatchEvent(new Event("popstate"));
  assert.deepEqual(prompts, ["leave", "leave"]);
  assert.deepEqual(routed, ["/es/contacto"]);
  page.location.pathname = "/es";
  page.confirm = () => true;
  page.dispatchEvent(new Event("popstate"));
  assert.deepEqual(routed, ["/es/contacto", "/es"]);
  assert.deepEqual(moves, [2, -1]);
});

test("legacy traversal can cancel Back and Forward without adding history entries", (t) => {
  const { page, moves } = setup(t, true);
  assert.deepEqual(page.history.state, { router: true, vntPosition: 3 });
  page.history.length = 5;
  markHistoryPosition(page);
  assert.equal(page.history.state.vntPosition, 3);
  page.location.pathname = "/es/empresa";
  for (const vntPosition of [1, 4]) {
    page.history.state = { router: true, vntPosition };
    page.dispatchEvent(new Event("popstate"));
  }
  assert.deepEqual(moves, [2, -1]);
});

test("unmarked Back entries and releasing the guard restore normal navigation", (t) => {
  const { page, moves, click, release } = setup(t, true);
  const unload = () =>
    page.dispatchEvent(new Event("beforeunload", { cancelable: true }));
  page.location.pathname = "/es";
  page.history.state = null;
  page.dispatchEvent(new Event("popstate"));
  assert.deepEqual(moves, [1]);
  assert.equal(unload(), false);
  release();
  assert.equal(unload(), true);
  assert.equal(click("/es/proyectos"), true);
  page.dispatchEvent(new Event("popstate"));
  assert.deepEqual(moves, [1]);
});
