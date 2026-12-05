"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { BusinessCase } from "@/data/cases";
import { isPassed, saveBlockResult } from "@/lib/progress";
import { withShuffledOptions } from "@/lib/shuffle";

/**
 * Плеер кейса: рассказ собственника → ситуации с выбором решения → итог.
 * После каждого выбора — объяснение, почему вариант верный или нет.
 */
export function CasePlayer({ businessCase }: { businessCase: BusinessCase }) {
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  const { story, outcome } = businessCase;
  const questions = useMemo(
    () => businessCase.questions.map((x) => withShuffledOptions(x, round)),
    [businessCase.questions, round],
  );
  const q = questions[step];
  const option = picked !== null ? q.options[picked] : null;

  function pick(index: number) {
    if (picked !== null) return;
    setPicked(index);
    if (q.options[index].correct) setCorrect((c) => c + 1);
  }

  function next() {
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setPicked(null);
      requestAnimationFrame(() => headingRef.current?.focus());
    } else {
      saveBlockResult("cases", businessCase.slug, correct, questions.length);
      setFinished(true);
    }
  }

  function restart() {
    setRound((r) => r + 1);
    setStep(0);
    setPicked(null);
    setCorrect(0);
    setFinished(false);
    setStarted(true);
  }

  if (!started) {
    return (
      <div className="fade-in flex flex-col gap-6">
        <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-2xl" aria-hidden="true">
              {businessCase.emoji}
            </span>
            <div>
              <p className="text-sm font-semibold text-accent-strong">{story.owner}</p>
              <p className="text-sm text-muted">{story.company}</p>
            </div>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{story.about}</p>
          <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {story.facts.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-canvas px-3.5 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-0.5 text-sm font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Рассказ собственника</p>
          <div className="mt-4 flex flex-col gap-4">
            {story.paragraphs.map((p, i) => (
              <p key={i} className="text-[15px] leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setStarted(true)}
          className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-strong sm:w-auto sm:self-start sm:px-10"
        >
          К ситуациям ({questions.length}) →
        </button>
      </div>
    );
  }

  if (finished) {
    const passed = isPassed({ score: correct, total: questions.length, at: "" });
    return (
      <div className="fade-in flex flex-col gap-6">
        <div className="rounded-2xl border border-line bg-card p-6 text-center sm:p-10">
          <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl ${passed ? "bg-ok-soft" : "bg-warn-soft"}`}>
            {passed ? "🎯" : "🧭"}
          </div>
          <h2 className="mt-4 text-2xl font-bold">
            {correct} из {questions.length} ситуаций решено верно
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">{outcome}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={restart}
              className="rounded-full border border-line px-6 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent-strong"
            >
              Пройти кейс ещё раз
            </button>
            <Link
              href="/cases"
              className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Другие кейсы →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in flex flex-col gap-5">
      <div className="flex items-center gap-2" aria-hidden="true">
        {questions.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? "bg-accent" : i === step ? "bg-accent/50" : "bg-line"}`} />
        ))}
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">
        Ситуация {step + 1} из {questions.length}
      </p>

      <div className="rounded-2xl border border-line bg-warn-soft p-5 sm:p-6">
        <p className="text-[15px] leading-relaxed">{q.situation}</p>
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="outline-none text-lg font-semibold sm:text-xl">{q.question}</h2>

      <div className="flex flex-col gap-2.5">
        {q.options.map((opt, i) => {
          const isPicked = picked === i;
          const revealed = picked !== null;
          const state = revealed
            ? opt.correct
              ? "border-ok bg-ok-soft"
              : isPicked
                ? "border-err bg-err-soft"
                : "border-line opacity-60"
            : "border-line hover:border-accent hover:bg-accent-soft/50";
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              aria-disabled={revealed}
              className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left text-[15px] font-medium transition-all ${state}`}
            >
              <span
                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                  revealed && opt.correct
                    ? "border-ok bg-ok text-white"
                    : revealed && isPicked
                      ? "border-err bg-err text-white"
                      : "border-line text-muted"
                }`}
              >
                {revealed && opt.correct ? "✓" : revealed && isPicked ? "✕" : String.fromCharCode(65 + i)}
              </span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      {option && (
        <div
          className={`fade-in rounded-xl border-l-4 p-4 text-sm leading-relaxed ${
            option.correct ? "border-ok bg-ok-soft" : "border-err bg-err-soft"
          }`}
          role="status"
        >
          <strong className="mr-1">{option.correct ? "Верное решение." : "Не оптимально."}</strong>
          {option.explanation}
          <div className="mt-3 flex flex-wrap gap-2">
            {q.learnLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex rounded-full bg-card px-3 py-1 text-xs font-semibold text-accent shadow-sm transition-colors hover:text-accent-strong"
              >
                {l.label} ↗
              </Link>
            ))}
          </div>
        </div>
      )}

      {picked !== null && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={next}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            {step + 1 < questions.length ? "Следующая ситуация →" : "Итог кейса"}
          </button>
        </div>
      )}
    </div>
  );
}
