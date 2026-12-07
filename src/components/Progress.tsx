"use client";

import { useSyncExternalStore } from "react";
import { isPassed, getProgressSnapshot, getServerProgressSnapshot, subscribeProgress, type Progress } from "@/lib/progress";
import { sections } from "@/data/products";
import { businessCases } from "@/data/cases";

export function useProgress(): Progress {
  return useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
}

/** Полоска прогресса: value из 0 до 1. */
export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full bg-line ${className}`}
      role="progressbar"
      aria-label="Прогресс"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-accent-gradient transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Чип «X из Y» для списка блоков/кейсов. */
export function DoneChip({ done, total }: { done: number; total: number }) {
  const complete = done >= total && total > 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
        complete ? "bg-ok-soft text-ok" : "bg-accent-soft text-accent-strong"
      }`}
    >
      {complete && (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      {done} из {total}
    </span>
  );
}

export function LearnDoneChip({ slug }: { slug: string }) {
  const progress = useProgress();
  const res = progress.learn[slug];
  const passed = isPassed(res);
  if (!res) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold ${
        passed ? "text-ok" : "text-muted"
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      тест {res.score}/{res.total}
    </span>
  );
}

/** Сводка прогресса по блокам обучения (для страницы /learn). */
export function LearnSummary() {
  const progress = useProgress();
  const totalBlocks = sections.reduce((n, s) => n + s.blocks.length, 0);
  const done = sections.reduce((n, s) => n + s.blocks.filter((b) => isPassed(progress.learn[b.slug])).length, 0);
  return (
    <div className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span>Ваш прогресс по обучению</span>
        <span className="text-muted">
          {done} из {totalBlocks} блоков
        </span>
      </div>
      <ProgressBar value={totalBlocks ? done / totalBlocks : 0} className="mt-3" />
    </div>
  );
}

/** Сводка разобранных кейсов (для страницы /cases). */
export function CasesSummary() {
  const progress = useProgress();
  const done = businessCases.filter((c) => isPassed(progress.cases[c.slug])).length;
  const total = businessCases.length;
  return (
    <div className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span>Разобрано кейсов</span>
        <span className="text-muted">
          {done} из {total}
        </span>
      </div>
      <ProgressBar value={total ? done / total : 0} className="mt-3" />
    </div>
  );
}

/** Чип результата кейса (для карточки на странице /cases). */
export function CaseChip({ slug }: { slug: string }) {
  const progress = useProgress();
  const res = progress.cases[slug];
  if (!res) return <DoneChip done={0} total={1} />;
  return <DoneChip done={res.score} total={res.total} />;
}
