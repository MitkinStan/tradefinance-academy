import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allBlocks, findBlock } from "@/data/products";
import { QuizCard } from "@/components/QuizCard";
import { DealScheme } from "@/components/DealScheme";
import { schemes } from "@/data/schemes";

export function generateStaticParams() {
  return allBlocks.map(({ block }) => ({ slug: block.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const found = findBlock(slug);
  if (!found) return { title: "Блок не найден" };
  return { title: found.block.title, description: found.block.tagline };
}

/** Схема работы: нумерованные шаги с соединительной линией. */
function StepTimeline({ steps }: { steps: { title: string; detail?: string }[] }) {
  return (
    <ol className="relative ml-3 flex flex-col gap-5 border-l-2 border-line pl-7">
      {steps.map((step, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[41px] grid h-8 w-8 place-items-center rounded-full border-2 border-accent bg-card text-sm font-bold text-accent">
            {i + 1}
          </span>
          <h4 className="pt-1 font-semibold leading-snug">{step.title}</h4>
          {step.detail && <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>}
        </li>
      ))}
    </ol>
  );
}

export default async function BlockPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = findBlock(slug);
  if (!found) notFound();
  const { section, block } = found;

  const idx = allBlocks.findIndex((b) => b.block.slug === slug);
  const prev = idx > 0 ? allBlocks[idx - 1] : null;
  const next = idx < allBlocks.length - 1 ? allBlocks[idx + 1] : null;

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Хлебные крошки */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted" aria-label="Хлебные крошки">
        <Link href="/learn" className="hover:text-accent">
          Обучение
        </Link>
        <span aria-hidden="true">/</span>
        <span>
          Раздел {section.no} · {section.title}
        </span>
      </nav>

      <header className="mt-4">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-on-accent">{block.no}</span>
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            {section.title}
            {block.group ? ` · ${block.group}` : ""}
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">{block.title}</h1>
        <p className="mt-2 text-[15px] font-medium text-accent-strong">{block.tagline}</p>
      </header>

      <div className="mt-8 flex flex-col gap-8">
        {/* Проблема клиента */}
        {block.pain && (
          <section className="rounded-2xl border border-line bg-warn-soft p-5 sm:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-soft">Узнаёте клиента?</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {block.pain.map((p, i) => (
                <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed">
                  <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-card text-xs font-bold text-ink-soft shadow-sm">
                    ?
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* О продукте */}
        <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-accent">О продукте</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
            {block.whatItIs ?? block.intro}
          </p>
          {block.whatItIs && (
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{block.intro}</p>
          )}
        </section>

        {/* Кому подходит / выгоды */}
        {block.forWhom && (
          <section className="grid gap-4 sm:grid-cols-2">
            {block.forWhom.map((group) => (
              <div key={group.label} className="rounded-2xl border border-line bg-card p-5 sm:p-6">
                <h2 className="text-sm font-bold text-accent-strong">{group.label}</h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {group.points.map((point, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                      <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-ok" aria-hidden="true">
                        <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {/* Словарь терминов */}
        {block.glossary && block.glossary.length > 0 && (
          <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-accent">Словарь терминов</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {block.glossary.map((entry) => (
                <div key={entry.term} className="text-sm leading-relaxed">
                  <dt className="font-semibold text-ink-soft">{entry.term}</dt>
                  <dd className="mt-0.5 text-muted">{entry.definition}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Матрица сравнения */}
        {block.comparison && (
          <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-accent">{block.comparison.title}</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="border-b border-line px-3 py-2.5 text-left align-bottom font-semibold text-muted">
                      Параметр
                    </th>
                    {block.comparison.columns.map((col) => (
                      <th
                        key={col}
                        scope="col"
                        className="border-b border-line px-3 py-2.5 text-left align-bottom font-bold text-accent-strong"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.comparison.rows.map((row) => (
                    <tr key={row.label} className="align-top">
                      <th scope="row" className="border-b border-line px-3 py-3 text-left font-semibold text-ink-soft">
                        {row.label}
                      </th>
                      {row.values.map((value, i) => (
                        <td key={i} className="border-b border-line px-3 py-3 leading-relaxed text-ink-soft">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {block.comparison.note && (
              <p className="mt-3 text-xs leading-relaxed text-muted">{block.comparison.note}</p>
            )}
          </section>
        )}

        {/* Условия */}
        {block.conditions && (
          <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-accent">Условия и параметры</h2>
            <dl className="mt-4 divide-y divide-line">
              {block.conditions.map((row) => (
                <div key={row.label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
                  <dt className="w-56 shrink-0 text-sm font-semibold text-ink-soft">{row.label}</dt>
                  <dd className="text-sm leading-relaxed">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Комиссии */}
        {block.fees && (
          <section className="rounded-2xl border border-accent/25 bg-accent-soft p-5 sm:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-accent-strong">Плата и комиссии</h2>
            <p className="mt-2.5 text-[15px] leading-relaxed">{block.fees}</p>
          </section>
        )}

        {/* Схема работы */}
        {block.steps.length > 0 && (
          <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-accent">Схема работы</h2>
            {schemes[block.slug] && (
              <div className="mt-5 rounded-xl border border-line bg-canvas p-3">
                <DealScheme scheme={schemes[block.slug]} />
              </div>
            )}
            <div className="mt-5">
              <StepTimeline steps={block.steps} />
            </div>
          </section>
        )}

        {/* Важные нюансы */}
        {block.notes && block.notes.length > 0 && (
          <section className="rounded-2xl border border-line bg-canvas p-5 sm:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">Важно знать</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {block.notes.map((note, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {note}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Мини-тест */}
        <section>
          <h2 className="mb-4 text-lg font-bold">Проверьте себя</h2>
          <QuizCard kind="learn" slug={block.slug} questions={block.quiz} />
        </section>

        {/* Навигация по блокам */}
        <nav className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between" aria-label="Навигация по блокам">
          {prev ? (
            <Link href={`/learn/${prev.block.slug}`} className="group flex-1 rounded-xl border border-line bg-card p-4 transition-colors hover:border-accent/40">
              <span className="text-xs font-semibold text-muted">← Предыдущий блок</span>
              <span className="mt-1 block text-sm font-semibold group-hover:text-accent-strong">{prev.block.title}</span>
            </Link>
          ) : (
            <span className="flex-1" />
          )}
          {next ? (
            <Link href={`/learn/${next.block.slug}`} className="group flex-1 rounded-xl border border-line bg-card p-4 text-right transition-colors hover:border-accent/40">
              <span className="text-xs font-semibold text-muted">Следующий блок →</span>
              <span className="mt-1 block text-sm font-semibold group-hover:text-accent-strong">{next.block.title}</span>
            </Link>
          ) : (
            <Link href="/cases" className="group flex-1 rounded-xl border border-accent/40 bg-accent-soft p-4 text-right">
              <span className="text-xs font-semibold text-accent-strong">Блоки закончились →</span>
              <span className="mt-1 block text-sm font-bold text-accent-strong">Перейти к кейсам</span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
