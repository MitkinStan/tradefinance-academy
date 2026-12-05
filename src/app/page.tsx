"use client";

import Link from "next/link";
import { sections } from "@/data/products";
import { businessCases } from "@/data/cases";
import { isPassed, resetProgress } from "@/lib/progress";
import { ProgressBar, useProgress } from "@/components/Progress";

const blocks = sections.flatMap((s) => s.blocks);

/** Главная: сводка прогресса, вход в три блока обучения. */
export default function Home() {
  const progress = useProgress();

  const learnDone = blocks.filter((b) => isPassed(progress.learn[b.slug])).length;
  const casesDone = businessCases.filter((c) => isPassed(progress.cases[c.slug])).length;
  const testDone = progress.test.attempts > 0;
  const nextBlock = blocks.find((b) => !isPassed(progress.learn[b.slug])) ?? blocks[0];
  const overall = ((learnDone / blocks.length) * 0.4 + (casesDone / businessCases.length) * 0.4 + (testDone ? 0.2 : 0)) as number;

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        {/* Decorative rings, static */}
        <div
          className="pointer-events-none absolute -right-40 top-10 hidden h-[520px] w-[520px] rounded-full border border-[var(--c-ring)] lg:block"
          aria-hidden="true"
        >
          <div className="absolute -inset-10 rounded-full border border-dashed border-[var(--c-ring)] opacity-60" />
        </div>
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Торговое финансирование · факторинг
              </p>
              <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Знайте продукты — <em className="not-italic text-accent">подбирайте решения</em> для клиентов
              </h1>
            </div>
            <div className="max-w-[240px] text-sm leading-relaxed text-muted lg:pt-2">
              <strong className="mb-2 block text-base font-medium text-ink">Три блока обучения</strong>
              Материалы по продуктам, бизнес-кейсы собственников и итоговый тест. Прогресс хранится в браузере, без входа.
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/learn/${nextBlock.slug}`}
              className="rounded-full bg-accent px-7 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-strong"
            >
              {learnDone > 0 ? `Продолжить: ${nextBlock.no} ${nextBlock.title}` : "Начать обучение"} →
            </Link>
          </div>

          {/* Entry points, numbered like in the reference */}
          <ol className="mt-14 grid gap-x-10 gap-y-2 sm:grid-cols-3">
            {[
              { no: "01", title: "Обучение", hint: `${blocks.length} блоков с мини-тестами`, href: "/learn" },
              { no: "02", title: "Бизнес-кейсы", hint: `${businessCases.length} историй собственников`, href: "/cases" },
              { no: "03", title: "Итоговый тест", hint: "20 вопросов, порог 80%", href: "/test" },
            ].map((item) => (
              <li key={item.no}>
                <Link
                  href={item.href}
                  className="group grid grid-cols-[34px_1fr_28px] items-start gap-2 border-t border-line py-4 transition-colors hover:border-accent hover:text-accent"
                >
                  <span className="pt-1 text-xs text-muted">{item.no}</span>
                  <span>
                    <span className="block text-lg font-medium leading-snug">{item.title}</span>
                    <span className="mt-1 block text-xs text-muted">{item.hint}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-7 w-7 place-items-center rounded-full border border-line text-lg leading-none transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent"
                  >
                    +
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Overall progress + reset */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          <span>Общий прогресс</span>
          <span className="text-muted">
            обучение {learnDone}/{blocks.length} · кейсы {casesDone}/{businessCases.length} · тест{" "}
            {testDone ? `${progress.test.best}/${progress.test.total}` : "—"}
          </span>
        </div>
        <ProgressBar value={Math.min(1, Math.max(0, overall))} className="mt-3" />
        <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted">
          <span>{Math.round(Math.min(1, Math.max(0, overall)) * 100)}%</span>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Сбросить весь прогресс обучения? Действие необратимо.")) resetProgress();
            }}
            className="underline-offset-2 transition-colors hover:text-err hover:underline"
          >
            Сбросить прогресс
          </button>
        </div>
      </section>
    </div>
  );
}
