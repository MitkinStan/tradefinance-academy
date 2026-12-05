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
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Блок 2 · Практика</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">Бизнес-кейсы</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Собственники рассказывают о своём бизнесе: отсрочки поставщиков, нехватка оборотных средств,
          безопасные расчёты. Ваша задача — в каждой ситуации предложить продукт, который закроет потребность.
          После выбора разберём, почему решение верное или нет.
        </p>
      </header>

      <div className="mt-6">
        <CasesSummary />
      </div>

      <ol className="mt-8 grid gap-x-10 sm:grid-cols-2">
        {businessCases.map((c, i) => (
          <li key={c.slug}>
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
        ))}
      </ol>
    </div>
  );
}
