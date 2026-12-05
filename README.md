# Trade Finance Academy

Статичный MVP обучающего портала по торговому финансированию для сотрудников банка: аккредитивы, эскроу, факторинг. Интерфейс и контент на русском языке.

Бэкенда, API и ИИ-генерации нет. Весь контент (блоки, мини-тесты, кейсы, финальный тест) написан вручную и хранится как статичные данные на основе исходных презентаций.

## Возможности

- **Учебные блоки** (`/learn`): 5 разделов, 16 блоков. В каждом блоке есть схема сделки, пошаговое описание и короткий мини-тест.
- **Схемы сделок**: SVG-диаграммы последовательности, данные в `src/data/schemes.ts` (13 из 16 блоков).
- **Кейсы** (`/cases`): 6 бизнес-кейсов с выбором варианта и разбором.
- **Финальный тест** (`/test`): 20 случайных вопросов (по 4 на раздел), порог 80%, при каждой попытке новая выборка, разбор ошибок со ссылками на блоки.
- **Прогресс**: хранится только в браузере (`localStorage`, ключ `tf-progress-v1`).

## Стек

Next.js 16 (`cacheComponents`, `partialPrefetching`), React 19, Tailwind CSS 4, TypeScript, pnpm.

## Разработка

```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm build
```

Проверки (тестового раннера нет):

```bash
node_modules/.bin/eslint
node_modules/.bin/tsc --noEmit
```

## Структура

```
src/app/          страницы: /, /learn, /learn/[slug], /cases, /test
src/components/   QuizCard, CasePlayer, FinalTest, DealScheme, Progress
src/data/         products.ts, cases.ts, quiz-extra.ts, schemes.ts
src/lib/          progress.ts (хранилище в localStorage), shuffle.ts (детерминированное перемешивание)
src/proxy.ts      опциональная защита сайта паролем (HTTP Basic)
```

Чтобы изменить контент, правьте файлы в `src/data/`.

## Защита паролем

Если задана переменная окружения `SITE_PASSWORD`, каждый запрос требует HTTP Basic-авторизации (логин любой, пароль должен совпасть). Если переменная не задана, сайт открыт. Нужно, пока сайт не запущен публично.

## Деплой

Сайт размещён на Vercel и связан с репозиторием GitHub `MitkinStan/tradefinance-academy`. Пуш в `main` запускает деплой в production. `SITE_PASSWORD` задан в production-окружении Vercel.
