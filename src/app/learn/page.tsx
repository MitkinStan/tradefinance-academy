import type { Metadata } from "next";
import Link from "next/link";
import { sections, type Block } from "@/data/products";
import { LearnDoneChip, LearnSummary } from "@/components/Progress";

export const metadata: Metadata = {
  title: "Обучение по продуктам",
  description:
    "Шесть разделов и 25 блоков по продуктам торгового финансирования: аккредитивы, эскроу, факторинг для поставщиков и покупателей, международный бизнес.",
};

/** Splits blocks into consecutive segments sharing the same optional group label. */
function groupBlocks(blocks: Block[]): { group?: string; blocks: Block[] }[] {
  const segments: { group?: string; blocks: Block[] }[] = [];
  for (const block of blocks) {
    const last = segments[segments.length - 1];
    if (last && last.group === block.group) last.blocks.push(block);
    else segments.push({ group: block.group, blocks: [block] });
  }
  return segments;
}

export default function LearnPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Блок 1 · Обучение</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">Продукты торгового финансирования</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Двадцать пять блоков по шести разделам, собранных из рабочих презентаций. В каждом — суть продукта,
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
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-on-accent">
                {section.no}
              </span>
              <h2 id={`sec-${section.slug}`} className="text-xl font-bold tracking-tight sm:text-2xl">
                {section.title}
              </h2>
            </div>
            <p className="mt-2 ml-11 text-sm leading-relaxed text-muted">{section.summary}</p>

            <div className="mt-4 flex flex-col gap-6">
              {groupBlocks(section.blocks).map((segment, i) => (
                <div key={segment.group ?? `segment-${i}`}>
                  {segment.group && (
                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent-strong sm:ml-11">{segment.group}</h3>
                  )}
                  <div
                    className={`grid gap-x-10 sm:ml-11 sm:grid-cols-2 ${segment.group ? "mt-2" : ""}`}
                  >
                    {segment.blocks.map((block) => (
                      <Link
                        key={block.slug}
                        href={`/learn/${block.slug}`}
                        className="group grid grid-cols-[44px_1fr_28px] items-start gap-2 border-t border-line py-4 transition-colors hover:border-accent"
                      >
                        <span className="pt-1 text-xs text-muted">{block.no}</span>
                        <span>
                          <span className="block text-[17px] font-medium leading-snug group-hover:text-accent">{block.title}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted">{block.tagline}</span>
                          <span className="mt-2 block">
                            <LearnDoneChip slug={block.slug} />
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="grid h-7 w-7 place-items-center rounded-full border border-line text-lg leading-none transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent"
                        >
                          +
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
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
