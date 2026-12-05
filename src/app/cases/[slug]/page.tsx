import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { businessCases, findCase } from "@/data/cases";
import { CasePlayer } from "@/components/CasePlayer";

export function generateStaticParams() {
  return businessCases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = findCase(slug);
  if (!c) return { title: "Кейс не найден" };
  return { title: c.title, description: `${c.story.owner} · ${c.story.company}` };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = findCase(slug);
  if (!c) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <nav className="flex items-center gap-1.5 text-sm text-muted" aria-label="Хлебные крошки">
        <Link href="/cases" className="hover:text-accent">
          Кейсы
        </Link>
        <span aria-hidden="true">/</span>
        <span>{c.title}</span>
      </nav>

      <header className="mt-4">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">{c.title}</h1>
        <p className="mt-2 text-[15px] text-muted">
          Прочитайте рассказ собственника и решите {c.questions.length} ситуации. Подсказки по продуктам
          откроются после каждого ответа.
        </p>
      </header>

      <div className="mt-8">
        <CasePlayer businessCase={c} />
      </div>
    </article>
  );
}
