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

## Conventions

- Code comments, identifiers and commit messages are in English, even though UI text and content are Russian.
