"use client";

import { useSyncExternalStore } from "react";

const EVENT = "aurelle:storage";
const noopSubscribe = () => () => {};

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** True once rendering on the client (false during SSR and hydration). */
export function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Reactive read of a raw browser-storage string. Returns null on the server. */
export function useStorageItem(key: string, storage: "local" | "session" = "local") {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return (storage === "local" ? window.localStorage : window.sessionStorage).getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

export function writeStorageItem(key: string, value: string, storage: "local" | "session" = "local") {
  try {
    (storage === "local" ? window.localStorage : window.sessionStorage).setItem(key, value);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

/* ── Time ──────────────────────────────────────────────────── */

const clocks = new Map<number, { listeners: Set<() => void>; timer: number | null }>();

function subscribeClock(interval: number) {
  return (cb: () => void) => {
    let clock = clocks.get(interval);
    if (!clock) {
      clock = { listeners: new Set(), timer: null };
      clocks.set(interval, clock);
    }
    clock.listeners.add(cb);
    if (clock.timer === null) {
      const c = clock;
      c.timer = window.setInterval(() => c.listeners.forEach((l) => l()), interval);
    }
    return () => {
      const c = clocks.get(interval);
      if (!c) return;
      c.listeners.delete(cb);
      if (c.listeners.size === 0 && c.timer !== null) {
        window.clearInterval(c.timer);
        c.timer = null;
      }
    };
  };
}

const clockSubscribers = new Map<number, (cb: () => void) => () => void>();

/**
 * Current time, quantised to `interval` ms so renders stay stable.
 * Returns null on the server and during hydration — callers treat
 * null as "assume campaigns are inside their configured window".
 */
export function useNow(interval = 60_000): number | null {
  let sub = clockSubscribers.get(interval);
  if (!sub) {
    sub = subscribeClock(interval);
    clockSubscribers.set(interval, sub);
  }
  return useSyncExternalStore(
    sub,
    () => Math.floor(Date.now() / interval) * interval,
    () => null,
  );
}
