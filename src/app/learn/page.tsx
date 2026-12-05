import type { Metadata } from "next";
import Link from "next/link";
import { sections } from "@/data/products";
import { LearnDoneChip, LearnSummary } from "@/components/Progress";

export const metadata: Metadata = {
  title: "Обучение по продуктам",
  description:
    "Пять разделов и 16 блоков по продуктам торгового финансирования: аккредитивы, эскроу, факторинг для поставщиков и покупателей.",
};

export default function LearnPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Блок 1 · Обучение</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Продукты торгового финансирования</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Шестнадцать блоков по пяти разделам, собранных из рабочих презентаций. В каждом — суть продукта,
          выгоды сторон, условия и схема работы, в конце — мини-тест из трёх вопросов.
        </p>
      </header>

      <div className="mt-6">
        <LearnSummary />
      </div>

      <div className="mt-8 flex flex-col gap-10">
        {sections.map((section) => (
          <section key={section.slug} aria-labelledby={`sec-${section.slug}`}>
            <div className="flex items-baseline gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-sm font-bold text-white">
                {section.no}
              </span>
              <h2 id={`sec-${section.slug}`} className="text-xl font-bold tracking-tight sm:text-2xl">
                {section.title}
              </h2>
            </div>
            <p className="mt-2 ml-11 text-sm leading-relaxed text-muted">{section.summary}</p>

            <div className="mt-4 ml-0 grid gap-3 sm:ml-11 sm:grid-cols-2">
              {section.blocks.map((block) => (
                <Link
                  key={block.slug}
                  href={`/learn/${block.slug}`}
                  className="group flex flex-col rounded-2xl border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-bold text-muted">{block.no}</span>
                    <LearnDoneChip slug={block.slug} />
                  </div>
                  <h3 className="mt-3 font-semibold leading-snug group-hover:text-accent-strong">{block.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{block.tagline}</p>
                  <span className="mt-3 text-sm font-semibold text-accent">
                    Открыть блок <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-accent/30 bg-accent-soft p-6 text-center sm:p-8">
        <p className="text-sm font-medium text-ink">
          Разобрались с продуктами? Перейдите к{" "}
          <Link href="/cases" className="font-semibold text-accent underline-offset-2 hover:underline">
            бизнес-кейсам
          </Link>{" "}
          — там эти знания нужно применить к рассказам собственников, или сразу{" "}
          <Link href="/test" className="font-semibold text-accent underline-offset-2 hover:underline">
            пройдите итоговый тест
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
