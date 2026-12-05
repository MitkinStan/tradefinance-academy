// Прогресс обучения в localStorage без регистрации.
// Ключ версионированный: при смене структуры данных меняем версию.

export type BlockResult = { score: number; total: number; at: string };
export type TestResult = { best: number; total: number; attempts: number; at?: string };

export type Progress = {
  learn: Record<string, BlockResult>;
  cases: Record<string, BlockResult>;
  test: TestResult;
};

const KEY = "tf-progress-v1";

const empty = (): Progress => ({ learn: {}, cases: {}, test: { best: 0, total: 20, attempts: 0 } });

const EVENT = "tf-progress";

export function loadProgress(): Progress {
  if (typeof window === "undefined") return empty();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw) as Partial<Progress>;
    return {
      learn: data.learn ?? {},
      cases: data.cases ?? {},
      test: { ...empty().test, ...data.test },
    };
  } catch {
    return empty();
  }
}

function save(progress: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Хранилище недоступно — прогресс просто не сохранится.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function saveBlockResult(kind: "learn" | "cases", slug: string, score: number, total: number) {
  const progress = loadProgress();
  const prev = progress[kind][slug];
  // Фиксируем лучший результат прохождения.
  if (!prev || score / total > prev.score / prev.total) {
    progress[kind][slug] = { score, total, at: new Date().toISOString() };
    save(progress);
  }
}

export function saveTestResult(score: number, total: number) {
  const progress = loadProgress();
  const t = progress.test;
  progress.test = {
    best: Math.max(t.best, score),
    total,
    attempts: t.attempts + 1,
    at: new Date().toISOString(),
  };
  save(progress);
}

/** A block, case or test counts as passed at two thirds correct or better. */
export function isPassed(res: BlockResult | undefined): boolean {
  return !!res && res.total > 0 && res.score / res.total >= 2 / 3;
}

export function resetProgress() {
  save(empty());
}

// Stable snapshots for useSyncExternalStore: same reference until the stored data changes.
const SERVER_SNAPSHOT: Progress = empty();
let cachedRaw: string | null | undefined;
let cachedValue: Progress = SERVER_SNAPSHOT;

export function getProgressSnapshot(): Progress {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Storage unavailable: fall through with an empty value.
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = loadProgress();
  }
  return cachedValue;
}

export function getServerProgressSnapshot(): Progress {
  return SERVER_SNAPSHOT;
}

export function subscribeProgress(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function ratio(res: BlockResult | undefined): number {
  return res && res.total > 0 ? res.score / res.total : 0;
}
