"use client";

import { useState } from "react";
import Link from "next/link";
import { sections, type QuizQuestion } from "@/data/products";
import { extraQuestions } from "@/data/quiz-extra";
import { saveTestResult } from "@/lib/progress";
import { useProgress } from "@/components/Progress";

type Question = QuizQuestion & { sectionSlug: string; sectionTitle: string };

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const PER_SECTION = 4;

function buildAttempt(): Question[] {
  const pool: Question[] = [];
  for (const section of sections) {
    const fromBlocks = section.blocks.flatMap((b) => b.quiz.map((q) => ({ ...q, sectionSlug: section.slug, sectionTitle: section.title })));
    const fromExtra = extraQuestions
      .filter((q) => q.section === section.slug)
      .map((q) => ({ ...q, sectionSlug: section.slug, sectionTitle: section.title }));
    pool.push(...shuffle([...fromBlocks, ...fromExtra]).slice(0, PER_SECTION).map((q) => ({ ...q, options: shuffle(q.options) })));
  }
  return shuffle(pool);
}

/**
 * Итоговое тестирование: по 4 вопроса на раздел обучения, выборка новая при каждом прохождении.
 * Проверка — только в конце, с разбором ошибок и ссылками на блоки.
 */
export function FinalTest() {
  const progress = useProgress();
  const [attempt, setAttempt] = useState<Question[] | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const total = attempt?.length ?? sections.length * PER_SECTION;
  const passMark = Math.ceil(total * 0.8);

  function start() {
    setAttempt(buildAttempt());
    setStep(0);
    setAnswers({});
    setFinished(false);
  }

  function answer(index: number) {
    if (!attempt) return;
    const q = attempt[step];
    setAnswers((a) => ({ ...a, [q.id]: index }));
  }

  function move(delta: 1 | -1) {
    if (!attempt) return;
    if (step + delta >= attempt.length) {
      const score = attempt.filter((q) => q.options[answers[q.id]]?.correct).length;
      saveTestResult(score, attempt.length);
      setFinished(true);
    } else {
      setStep((s) => Math.max(0, s + delta));
    }
  }

  const answeredCount = attempt ? attempt.filter((q) => answers[q.id] !== undefined).length : 0;
  const canNext = attempt ? answers[attempt[step]?.id] !== undefined : false;

  // Экран результата
  if (attempt && finished) {
    const mistakes = attempt.filter((q) => !q.options[answers[q.id]]?.correct);
    const score = total - mistakes.length;
    const passed = score >= passMark;
    return (
      <div className="fade-in flex flex-col gap-6">
        <div className="rounded-2xl border border-line bg-card p-6 text-center sm:p-10">
          <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl font-semibold ${passed ? "bg-ok-soft text-ok" : "bg-warn-soft text-ink-soft"}`}>
            {passed ? "✓" : "↻"}
          </div>
          <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
            {score} из {total} · {Math.round((score / total) * 100)}%
          </h2>
          <p className={`mt-2 text-sm font-semibold ${passed ? "text-ok" : "text-err"}`}>
            {passed ? `Тест пройден — порог ${passMark} из ${total}` : `Порог не пройден: нужно ${passMark} из ${total}`}
          </p>
          <p className="mt-1 text-sm text-muted">
            {passed
              ? "Знания продуктов подтверждаются. Загляните в кейсы, чтобы потренировать подбор инструментов под клиента."
              : "Разберите ошибки ниже, повторите нужные блоки и попробуйте снова — каждый раз будут новые вопросы."}
          </p>
          <button
            type="button"
            onClick={start}
            className="mt-6 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-strong"
          >
            Пройти ещё раз (новые вопросы)
          </button>
        </div>

        {mistakes.length > 0 && (
          <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
            <h3 className="text-lg font-semibold">Разбор ошибок ({mistakes.length})</h3>
            <div className="mt-4 flex flex-col gap-5">
              {mistakes.map((q) => {
                const correctOpt = q.options.find((o) => o.correct)!;
                const wrong = q.options[answers[q.id]];
                const block = sections
                  .flatMap((s) => s.blocks.map((b) => ({ s, b })))
                  .find(({ b }) => b.quiz.some((x) => x.id === q.id));
                return (
                  <div key={q.id} className="rounded-xl border border-err/30 bg-err-soft p-4">
                    <p className="text-sm font-semibold">{q.prompt}</p>
                    <p className="mt-2 text-sm text-err">
                      Ваш ответ: {wrong ? wrong.text : "—"}
                    </p>
                    <p className="mt-1 text-sm text-ok">Правильно: {correctOpt.text}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{correctOpt.explanation}</p>
                    {block && (
                      <Link
                        href={`/learn/${block.b.slug}`}
                        className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-strong"
                      >
                        Повторить блок «{block.b.title}» →
                      </Link>
                    )}
                    {!block && (
                      <Link
                        href={`/learn#sec-${q.sectionSlug}`}
                        className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-strong"
                      >
                        Повторить раздел «{q.sectionTitle}» →
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Тест по вопросам
  if (attempt) {
    const q = attempt[step];
    const picked = answers[q.id];
    return (
      <div className="rounded-2xl border border-line bg-card p-5 sm:p-7">
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
          <span>
            Вопрос {step + 1} из {total}
          </span>
          <span>{q.sectionTitle}</span>
        </div>
        <h2 className="mt-3 text-lg font-semibold sm:text-xl">{q.prompt}</h2>
        <div className="mt-5 flex flex-col gap-2.5">
          {q.options.map((opt, i) => {
            const isPicked = picked === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => answer(i)}
                aria-pressed={isPicked}
                className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left text-[15px] font-medium transition-all ${
                  isPicked ? "border-accent bg-accent-soft" : "border-line hover:border-accent/60 hover:bg-accent-soft/50"
                }`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                    isPicked ? "border-accent bg-accent text-on-accent" : "border-line-strong text-muted"
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{opt.text}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={step === 0}
            className="rounded-full border border-line-strong px-5 py-2 text-sm font-semibold text-ink-soft transition-colors enabled:hover:border-accent enabled:hover:text-accent-strong disabled:opacity-40"
          >
            ← Назад
          </button>
          <span className="text-xs text-muted">Отвечено {answeredCount} из {total}</span>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={!canNext}
            className="rounded-full bg-accent px-6 py-2 text-sm font-semibold text-on-accent transition-colors enabled:hover:bg-accent-strong disabled:opacity-40"
          >
            {step + 1 === total ? "Завершить тест" : "Далее →"}
          </button>
        </div>
      </div>
    );
  }

  // Стартовый экран
  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-10">
      <h2 className="text-2xl font-bold">Как устроен тест</h2>
      <ul className="mt-4 flex flex-col gap-3 text-[15px] text-ink-soft">
        <li className="flex gap-3">
          <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">1</span>
          {total} вопросов — по {PER_SECTION} из каждого раздела обучения. Каждый раз выборка новая.
        </li>
        <li className="flex gap-3">
          <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">2</span>
          Проверка в конце: разберём каждую ошибку и подскажем, какой блок повторить.
        </li>
        <li className="flex gap-3">
          <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">3</span>
          Порог прохождения — 80% ({passMark} из {total}). Попытки не ограничены, сохраняется лучший результат.
        </li>
      </ul>
      {progress.test.attempts > 0 && (
        <p className="mt-5 inline-flex rounded-full bg-accent-soft px-4 py-1.5 text-sm font-semibold text-accent-strong">
          Лучший результат: {progress.test.best} из {progress.test.total} · попыток: {progress.test.attempts}
        </p>
      )}
      <button
        type="button"
        onClick={start}
        className="mt-6 w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-strong sm:w-auto"
      >
        Начать тест →
      </button>
    </div>
  );
}
