"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}
function getSnapshot() {
  return window.self !== window.top;
}
function getServerSnapshot() {
  return false;
}

export function useEmbeddedView() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
