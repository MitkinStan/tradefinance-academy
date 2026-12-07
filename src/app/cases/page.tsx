import type { Metadata } from "next";
import { businessCases } from "@/data/cases";
import { CasesSummary } from "@/components/Progress";
import { CaseList } from "@/components/CaseList";
import { CASE_SET_SIZE } from "@/lib/case-set";

export const metadata: Metadata = {
  title: "Бизнес-кейсы",
  description: `${businessCases.length} историй собственников бизнеса: определите, какие продукты торгового финансирования закроют их задачи.`,
};

export default function CasesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Блок 2 · Практика</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">Бизнес-кейсы</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Собственники рассказывают о своём бизнесе: отсрочки поставщиков, нехватка оборотных средств,
          безопасные расчёты. Ваша задача — в каждой ситуации отметить все продукты, которые закроют потребность:
          иногда подходит сразу несколько. После ответа разберём, почему решение верное или нет.
        </p>
        <p className="mt-2 text-sm text-muted">
          Каждому сотруднику выпадает своя подборка из {CASE_SET_SIZE} кейсов; если хотите другие, обновите подборку.
        </p>
      </header>

      <div className="mt-6">
        <CasesSummary />
      </div>

      <CaseList />
    </div>
  );
}
