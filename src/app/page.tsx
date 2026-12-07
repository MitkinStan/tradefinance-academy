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
      <section className="relative overflow-hidden bg-brand-gradient text-on-hero">
        {/* Frosted glass shapes, static, as on the deck slides */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
          <div className="glass absolute -right-16 top-12 h-28 w-72 rotate-[-14deg] rounded-full">
            <span className="bg-accent-gradient absolute left-6 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full opacity-90 blur-[1px]" />
          </div>
          <div className="glass absolute right-48 top-56 h-24 w-24 rounded-full">
            <span className="bg-accent-gradient absolute inset-5 rounded-full opacity-70" />
          </div>
          <div className="glass absolute -bottom-10 right-24 h-32 w-80 rotate-[8deg] rounded-full" />
        </div>
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-on-hero-muted">
                Торговое финансирование · факторинг
              </p>
              <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Знайте продукты — <em className="not-italic underline decoration-highlight decoration-4 underline-offset-[10px]">подбирайте решения</em> для клиентов
              </h1>
            </div>
            <div className="glass max-w-[260px] rounded-2xl p-4 text-sm leading-relaxed text-on-hero-muted lg:mt-2">
              <strong className="mb-2 block text-base font-medium text-on-hero">Три блока обучения</strong>
              Материалы по продуктам, бизнес-кейсы собственников и итоговый тест. Прогресс хранится в браузере, без входа.
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/learn/${nextBlock.slug}`}
              className="rounded-full bg-on-hero px-7 py-3 text-sm font-semibold text-hero-ink shadow-lg shadow-black/10 transition-colors hover:bg-on-hero/90"
            >
              {learnDone > 0 ? `Продолжить: ${nextBlock.no} ${nextBlock.title}` : "Начать обучение"} →
            </Link>
          </div>

          {/* Entry points, numbered like in the reference */}
          <ol className="mt-14 grid gap-x-10 gap-y-2 sm:grid-cols-3">
            {[
              { no: "01", title: "Обучение", hint: `${blocks.length} блоков с мини-тестами`, href: "/learn" },
              { no: "02", title: "Бизнес-кейсы", hint: `${businessCases.length} историй собственников`, href: "/cases" },
              { no: "03", title: "Итоговый тест", hint: "24 вопроса, порог 80%", href: "/test" },
            ].map((item) => (
              <li key={item.no}>
                <Link
                  href={item.href}
                  className="group grid grid-cols-[34px_1fr_28px] items-start gap-2 border-t border-hero-line py-4 transition-colors hover:border-on-hero"
                >
                  <span className="pt-1 text-xs text-on-hero-muted">{item.no}</span>
                  <span>
                    <span className="block text-lg font-medium leading-snug">{item.title}</span>
                    <span className="mt-1 block text-xs text-on-hero-muted">{item.hint}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-7 w-7 place-items-center rounded-full border border-hero-line text-lg leading-none transition-colors group-hover:border-on-hero group-hover:bg-on-hero group-hover:text-hero-ink"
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
