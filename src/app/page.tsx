"use client";

import Link from "next/link";
import { sections } from "@/data/products";
import { businessCases } from "@/data/cases";
import { isPassed, resetProgress } from "@/lib/progress";
import { useProgress } from "@/components/Progress";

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
      <section className="relative overflow-hidden border-b border-line bg-card">
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Обучающий сайт · торговое финансирование и факторинг
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Знайте продукты —{" "}
            <span className="text-accent">подбирайте решения</span> для клиентов
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            Три независимых блока: изучите 11 продуктов по материалам презентаций, потренируйтесь на
            бизнес-кейсах собственников и пройдите итоговый тест. Прогресс сохраняется в вашем браузере —
            без входа и регистрации.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/learn/${nextBlock.slug}`}
              className="rounded-full bg-accent px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              {learnDone > 0 ? `Продолжить: ${nextBlock.no} ${nextBlock.title}` : "Начать обучение"} →
            </Link>
            <Link
              href="/cases"
              className="rounded-full border border-line bg-card px-7 py-3 text-sm font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent-strong"
            >
              Сразу к кейсам
            </Link>
            <Link
              href="/test"
              className="rounded-full border border-line bg-card px-7 py-3 text-sm font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent-strong"
            >
              Итоговый тест
            </Link>
          </div>
        </div>
      </section>

      {/* Прогресс */}
      <section className="mx-auto w-full max-w-5xl px-4 pt-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <ProgressCard
            label="Обучение"
            value={`${learnDone} / ${blocks.length}`}
            hint="блоков с мини-тестами"
            ratio={learnDone / blocks.length}
            href="/learn"
          />
          <ProgressCard
            label="Кейсы"
            value={`${casesDone} / ${businessCases.length}`}
            hint="историй собственников"
            ratio={casesDone / businessCases.length}
            href="/cases"
          />
          <ProgressCard
            label="Тестирование"
            value={testDone ? `${progress.test.best} / ${progress.test.total}` : "—"}
            hint={testDone ? `лучший результат · попыток: ${progress.test.attempts}` : "20 вопросов, порог 80%"}
            ratio={testDone ? progress.test.best / progress.test.total : 0}
            href="/test"
          />
        </div>
      </section>

      {/* Как это устроено */}
      <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight">Как это устроено</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              no: "01",
              title: "Обучение",
              text: "Пять разделов и 16 блоков: аккредитивы за счёт собственных средств, непокрытые аккредитивы, эскроу, факторинг для поставщиков и покупателей. Схемы работы, условия, комиссии и мини-тест в каждом блоке.",
              href: "/learn",
              cta: "Открыть материалы",
            },
            {
              no: "02",
              title: "Бизнес-кейсы",
              text: "Шесть историй: крафтовые снеки, строительный подряд, производитель оборудования, дистрибьютор, металлотрейдер и агрогруппа. В каждой — три ситуации, где нужно предложить правильный продукт и объяснить выбор.",
              href: "/cases",
              cta: "Открыть кейсы",
            },
            {
              no: "03",
              title: "Тестирование",
              text: "20 вопросов из банка — по 4 из каждого раздела. Каждый раз вопросы новые. В конце — разбор ошибок со ссылками на блоки для повторения. Порог — 80%.",
              href: "/test",
              cta: "Пройти тест",
            },
          ].map((item) => (
            <div key={item.no} className="flex flex-col rounded-2xl border border-line bg-card p-6">
              <span className="text-xs font-bold tracking-widest text-accent">{item.no}</span>
              <h3 className="mt-2 text-lg font-bold">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.text}</p>
              <Link href={item.href} className="mt-4 text-sm font-semibold text-accent hover:text-accent-strong">
                {item.cta} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Итог + сброс */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-lg font-bold">
              Общий прогресс: {Math.round(Math.min(1, Math.max(0, overall)) * 100)}%
            </h2>
            <p className="mt-1 text-sm text-muted">
              {overall >= 0.99
                ? "Всё пройдено! Прогресс можно сбросить и пройти тренажёр заново."
                : "Пройдите все три блока до конца — и знание продуктов станет привычкой."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Сбросить весь прогресс обучения? Действие необратимо.")) resetProgress();
            }}
            className="rounded-full border border-line px-5 py-2 text-sm font-semibold text-muted transition-colors hover:border-err hover:text-err"
          >
            Сбросить прогресс
          </button>
        </div>
      </section>
    </div>
  );
}

function ProgressCard({
  label,
  value,
  hint,
  ratio,
  href,
}: {
  label: string;
  value: string;
  hint: string;
  ratio: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-muted">{label}</span>
        <span className="text-lg font-bold">{value}</span>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted group-hover:text-accent-strong">{hint}</p>
    </Link>
  );
}
