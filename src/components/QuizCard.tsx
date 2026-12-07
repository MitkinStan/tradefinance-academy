"use client";

import { useMemo, useRef, useState } from "react";
import type { QuizQuestion } from "@/data/products";
import { isPassed, saveBlockResult } from "@/lib/progress";
import { withShuffledOptions } from "@/lib/shuffle";

/**
 * Мини-тест блока: вопросы по одному, мгновенная проверка ответа с пояснением.
 * По завершении результат сохраняется в прогресс.
 */
export function QuizCard({ kind, slug, questions: source }: { kind: "learn" | "cases"; slug: string; questions: QuizQuestion[] }) {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => source.map((q) => withShuffledOptions(q, round)), [source, round]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[step];
  const option = picked !== null ? q.options[picked] : null;

  function pick(index: number) {
    if (picked !== null) return;
    setPicked(index);
    if (q.options[index].correct) setCorrect((c) => c + 1);
  }

  function next() {
    if (step + 1 < questions.length) {
      setStep(step + 1);
      setPicked(null);
      requestAnimationFrame(() => headingRef.current?.focus());
    } else {
      saveBlockResult(kind, slug, correct, questions.length);
      setFinished(true);
    }
  }

  function restart() {
    setRound((r) => r + 1);
    setStep(0);
    setPicked(null);
    setCorrect(0);
    setFinished(false);
  }

  if (finished) {
    const passed = isPassed({ score: correct, total: questions.length, at: "" });
    return (
      <div className="fade-in rounded-2xl border border-line bg-card p-6 text-center sm:p-8">
        <div
          className={`mx-auto grid h-14 w-14 place-items-center rounded-full text-2xl ${
            passed ? "bg-ok-soft text-ok" : "bg-warn-soft text-ink"
          }`}
        >
          {passed ? "🎉" : "📖"}
        </div>
        <h3 className="mt-4 text-xl font-semibold">
          Результат: {correct} из {questions.length}
        </h3>
        <p className="mt-1 text-sm text-muted">
          {passed
            ? "Отлично! Блок пройден — загляните в кейсы, чтобы применить знания."
            : "Перечитайте ключевые разделы блока и попробуйте ещё раз — результат сохранится лучший."}
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-5 rounded-full border border-line-strong px-5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent-strong"
        >
          Пройти ещё раз
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-5 sm:p-7">
      {/* Индикатор прогресса */}
      <div className="mb-4 flex items-center gap-2" aria-hidden="true">
        {questions.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < step ? "bg-accent" : i === step ? "bg-accent/50" : "bg-line"
            }`}
          />
        ))}
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">
        Вопрос {step + 1} из {questions.length}
      </p>
      <h3 ref={headingRef} tabIndex={-1} className="outline-none mt-2 text-lg font-semibold sm:text-xl">{q.prompt}</h3>

      <div className="mt-5 flex flex-col gap-2.5">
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
                    ? "border-ok bg-ok text-on-accent"
                    : revealed && isPicked
                      ? "border-err bg-err text-on-accent"
                      : "border-line-strong text-muted"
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
          className={`fade-in mt-4 rounded-xl border-l-4 p-4 text-sm leading-relaxed ${
            option.correct ? "border-ok bg-ok-soft text-ink" : "border-err bg-err-soft text-ink"
          }`}
          role="status"
        >
          <strong className="mr-1">{option.correct ? "Верно." : "Не совсем."}</strong>
          {option.explanation}
        </div>
      )}

      {picked !== null && (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={next}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-strong"
          >
            {step + 1 < questions.length ? "Следующий вопрос →" : "Показать результат"}
          </button>
        </div>
      )}
    </div>
  );
}
