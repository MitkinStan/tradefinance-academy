"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { businessCases, findCase, type BusinessCase } from "@/data/cases";
import {
  CASE_SET_SIZE,
  ensureCaseSet,
  getCaseSetSnapshot,
  getServerCaseSetSnapshot,
  redrawCaseSet,
  subscribeCaseSet,
} from "@/lib/case-set";
import { CaseChip } from "./Progress";

/** The visitor's personal set of cases for this session, with a button to draw another set. */
export function CaseList() {
  const slugs = useSyncExternalStore(subscribeCaseSet, getCaseSetSnapshot, getServerCaseSetSnapshot);

  useEffect(() => {
    if (!slugs) ensureCaseSet();
  }, [slugs]);

  const cases = (slugs ?? []).map(findCase).filter((c): c is BusinessCase => !!c);

  return (
    <section className="mt-8" aria-labelledby="case-set-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="case-set-title" className="text-lg font-semibold">
            Ваша подборка
          </h2>
          <p className="mt-1 text-sm text-muted">
            {CASE_SET_SIZE} кейсов из {businessCases.length}. Подборка сохраняется, пока открыта вкладка; сначала
            попадают кейсы, которые вы ещё не прошли.
          </p>
        </div>
        <button
          type="button"
          onClick={() => slugs && redrawCaseSet(slugs)}
          disabled={!slugs}
          className="rounded-full border border-line-strong px-5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent-strong disabled:opacity-50"
        >
          ↻ Другие кейсы
        </button>
      </div>

      <ol className="mt-4 grid gap-x-10 sm:grid-cols-2" aria-busy={!slugs}>
        {slugs
          ? cases.map((c, i) => (
              <li key={c.slug} className="fade-in">
                <Link
                  href={`/cases/${c.slug}`}
                  className="group grid grid-cols-[44px_1fr_28px] items-start gap-2 border-t border-line py-5 transition-colors hover:border-accent"
                >
                  <span className="pt-1 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[17px] font-medium leading-snug group-hover:text-accent">{c.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">
                      {c.story.owner} · {c.story.company}
                    </span>
                    <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      {c.story.facts.slice(0, 3).map(([label, value]) => (
                        <span key={label}>
                          {label}: <span className="text-ink-soft">{value}</span>
                        </span>
                      ))}
                    </span>
                    <span className="mt-3 block">
                      <CaseChip slug={c.slug} />
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-7 w-7 place-items-center rounded-full border border-line text-lg leading-none transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent"
                  >
                    +
                  </span>
                </Link>
              </li>
            ))
          : Array.from({ length: CASE_SET_SIZE }, (_, i) => (
              <li key={i} className="border-t border-line py-5" aria-hidden="true">
                <div className="ml-[52px] h-5 w-3/4 rounded bg-line/60" />
                <div className="ml-[52px] mt-2 h-4 w-1/2 rounded bg-line/40" />
                <div className="ml-[52px] mt-4 h-3 w-2/3 rounded bg-line/30" />
              </li>
            ))}
      </ol>
    </section>
  );
}
