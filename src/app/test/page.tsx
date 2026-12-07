import type { Metadata } from "next";
import { FinalTest } from "@/components/FinalTest";

export const metadata: Metadata = {
  title: "Итоговое тестирование",
  description: "24 вопроса по всем продуктам торгового финансирования. Каждая попытка — новая выборка вопросов, в конце разбор ошибок.",
};

export default function TestPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Блок 3 · Тестирование</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">Итоговый тест по продуктам</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Проверка знаний по всем шести разделам. Тест независим: его можно проходить до, вместо или после
          обучения и кейсов.
        </p>
      </header>
      <div className="mt-8">
        <FinalTest />
      </div>
    </div>
  );
}
