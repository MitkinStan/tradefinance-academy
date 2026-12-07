# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- Package manager is pnpm (`pnpm dev`, `pnpm build`, `pnpm lint`).
- There is no typecheck script and no test runner: verify with `node_modules/.bin/eslint` and `node_modules/.bin/tsc --noEmit`. Calling `pnpm lint` / `pnpm exec` can crash in corepack on Node 20.19, so call the binaries directly.

## Project

Training portal on trade finance (letters of credit, escrow, factoring), UI and content in Russian. Path alias `@/*` → `src/*`.

This is a static MVP for employee training. There is no AI/LLM generation, no backend and no API routes: the AI paragraphs in `tz/ТЗ.docx` only describe how GigaChat produced the example case and are not requirements. All cases and quiz questions are hand-written static data.

- `next.config.ts` enables `cacheComponents` and `partialPrefetching`; caching and data-fetching rules differ from classic Next.js, so read the relevant guide in `node_modules/next/dist/docs/` before changing pages or data access.
- Learning content lives in `src/data/*.ts` (`products.ts`, `cases.ts`, `quiz-extra.ts`) and is derived from the decks in `tz/` (pptx/docx). Keep user-facing text in Russian.
- User progress is stored only in `localStorage` (`src/lib/progress.ts`) under the versioned key `tf-progress-v1`. If the `Progress` shape changes, bump the key version.

- Deal schemes live in `src/data/schemes.ts` keyed by block slug and are rendered by `DealScheme` as sequence diagrams (actors = columns, flows = rows). Blocks 3.3 and 5.1 have no scheme. No Sber logos for now (explicit decision).
- Cases: pool of 30 (`cases.ts` core + `cases-pool-a.ts` + `cases-pool-b.ts`). `/cases` shows a per-session set of 6 (`src/lib/case-set.ts`, `sessionStorage` key `tf-case-set-v1`, unpassed cases first, "Другие кейсы" redraws). Case situations are multi-select: any number of options may be `correct`, and a situation counts only on an exact match.
- Quiz/case options are shuffled deterministically (`src/lib/shuffle.ts`, hydration-safe); the final test (`FinalTest.tsx`) uses true random draws. A block counts as passed when `isPassed` is true (score/total ≥ 2/3). External-store snapshots must be cached (`getProgressSnapshot`), otherwise `useSyncExternalStore` loops.
- `src/proxy.ts` (Next 16 replacement for middleware) gates the site with HTTP Basic auth when `SITE_PASSWORD` is set. Deploys: Vercel, auto-deploy from `main` of `MitkinStan/tradefinance-academy`. All commits must be authored as MitkinStan. `tz/` and `.omc/` are gitignored.

- Two color schemes (light default, dark) are CSS variables `--c-*` in `src/app/globals.css`, switched by `data-theme` on `<html>` (`ThemeToggle`, saved in `tf-theme`). Palette comes from `colors.pptx` (deep teal-blue to teal slides, cyan-to-green accent, frosted glass shapes); primary is `#0F7F84`, deepened from the deck's teal so white text keeps 4.5:1. Use semantic tokens (`bg-card`, `text-accent`, `text-on-accent`, `border-line-strong`, `text-on-hero`), never raw colors. Utilities: `bg-brand-gradient` (slide background: home hero, logo), `bg-accent-gradient` (cyan-to-green, decorative only, never under text), `glass` (frosted shapes in the hero). Layout follows fot-manager-training.ru (Manrope, numbered rows with a "+" circle); no heavy animation.

## Conventions

- Code comments, identifiers and commit messages are in English, even though UI text and content are Russian.
