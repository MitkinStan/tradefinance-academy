import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { ThemeToggle } from "@/components/ThemeToggle";

// Applies the saved theme before first paint to avoid a flash
const themeScript = `try{var t=localStorage.getItem("tf-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Торговое финансирование · Обучение специалистов",
    template: "%s · Торговое финансирование",
  },
  description:
    "Обучение по продуктам торгового финансирования и факторинга: аккредитивы, эскроу, факторинг. Материалы, бизнес-кейсы и тестирование.",
};

const nav = [
  { href: "/learn", label: "Обучение" },
  { href: "/cases", label: "Кейсы" },
  { href: "/test", label: "Тестирование" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${manrope.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:left-4 focus:top-4 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          К содержимому
        </a>
        <header className="sticky top-0 z-40 border-b border-line bg-card/85 backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-on-hero">
                ТФ
              </span>
              <span className="hidden sm:inline">
                Торговое финансирование
                <span className="block text-[10px] font-medium uppercase tracking-widest text-muted">
                  обучение специалистов
                </span>
              </span>
            </Link>
            <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Основная навигация">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-accent-soft hover:text-accent-strong"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-line bg-card">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>Учебный тренажёр по продуктам торгового финансирования.</p>
            <p className="text-xs">
              Прогресс сохраняется в этом браузере. Учебный материал — не публичная оферта.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
