import type { Metadata } from "next";
import Link from "next/link";
import { businessCases } from "@/data/cases";
import { CaseChip, CasesSummary } from "@/components/Progress";

export const metadata: Metadata = {
  title: "Бизнес-кейсы",
  description: "Шесть историй собственников бизнеса: определите, какие продукты торгового финансирования закроют их задачи.",
};

export default function CasesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Блок 2 · Практика</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Бизнес-кейсы</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Собственники рассказывают о своём бизнесе: отсрочки поставщиков, нехватка оборотных средств,
          безопасные расчёты. Ваша задача — в каждой ситуации предложить продукт, который закроет потребность.
          После выбора разберём, почему решение верное или нет.
        </p>
      </header>

      <div className="mt-6">
        <CasesSummary />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {businessCases.map((c) => (
          <Link
            key={c.slug}
            href={`/cases/${c.slug}`}
            className="group flex flex-col rounded-2xl border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-2xl" aria-hidden="true">
                {c.emoji}
              </span>
              <CaseChip slug={c.slug} />
            </div>
            <h2 className="mt-4 text-lg font-bold leading-snug group-hover:text-accent-strong">{c.title}</h2>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
              {c.story.owner} · {c.story.company}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {c.story.facts.slice(0, 4).map(([label, value]) => (
                <span key={label} className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted">
                  {label}: {value}
                </span>
              ))}
            </div>
            <span className="mt-4 text-sm font-semibold text-accent">
              Открыть кейс{" "}
              <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
