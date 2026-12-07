// Per-session case selection: each visitor sees their own random subset of the case pool.
// The set lives in sessionStorage, so it stays stable while the tab is open and a new
// session gets a new draw. Cases the user has not passed yet are preferred.

import { businessCases } from "@/data/cases";
import { isPassed, loadProgress } from "./progress";

export const CASE_SET_SIZE = 6;

const KEY = "tf-case-set-v1";
const EVENT = "tf-case-set";

// In-memory fallback when sessionStorage is unavailable (privacy mode, blocked storage).
let memory: string | null = null;

function readRaw(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

function writeRaw(value: string) {
  memory = value;
  try {
    window.sessionStorage.setItem(KEY, value);
  } catch {
    // Storage unavailable: the in-memory copy is used instead.
  }
  window.dispatchEvent(new Event(EVENT));
}

function parse(raw: string | null): string[] | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    const known = new Set(businessCases.map((c) => c.slug));
    const slugs = data.filter((s): s is string => typeof s === "string" && known.has(s));
    const expected = Math.min(CASE_SET_SIZE, businessCases.length);
    return slugs.length === expected && slugs.length === data.length ? slugs : null;
  } catch {
    return null;
  }
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Draws a new set: unpassed cases first, then passed ones, avoiding `exclude` while possible. */
function draw(exclude: string[] = []): string[] {
  const progress = loadProgress();
  const excluded = new Set(exclude);
  const fresh = businessCases.filter((c) => !excluded.has(c.slug));
  const unpassed = shuffle(fresh.filter((c) => !isPassed(progress.cases[c.slug])));
  const passed = shuffle(fresh.filter((c) => isPassed(progress.cases[c.slug])));
  const repeats = shuffle(businessCases.filter((c) => excluded.has(c.slug)));
  return [...unpassed, ...passed, ...repeats].slice(0, CASE_SET_SIZE).map((c) => c.slug);
}

/** Stores a set for this session if there is no valid one yet. Call from an effect, not during render. */
export function ensureCaseSet() {
  if (!parse(readRaw())) writeRaw(JSON.stringify(draw()));
}

/** Replaces the current set with a new draw that avoids the cases shown now. */
export function redrawCaseSet(current: string[]) {
  writeRaw(JSON.stringify(draw(current)));
}

// Stable snapshots for useSyncExternalStore: same reference until the stored value changes.
let cachedRaw: string | null | undefined;
let cachedValue: string[] | null = null;

export function getCaseSetSnapshot(): string[] | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parse(raw);
  }
  return cachedValue;
}

export function getServerCaseSetSnapshot(): string[] | null {
  return null;
}

export function subscribeCaseSet(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
