# Meeting room booking

Test assignment: booking a meeting room during a 09:00–18:00 workday. A static
Next.js app with a mocked API.

**Demo:** <https://sntxerror.github.io/meeting-rooms/>

**Storybook:** <https://sntxerror.github.io/meeting-rooms/storybook/>

**Repository:** <https://github.com/sntxerror/meeting-rooms>

**Кратко по-русски** (подробности ниже на английском)

Запуск (Node.js ≥ 22.12):

```bash
npm install
npm run dev      # http://localhost:3000
npm run verify   # формат, линтер, типы, тесты, сборка
```

- **Сделано:** таймлайн с выбором даты; создание, редактирование и удаление
  броней; все бизнес-правила из задания в одном модуле, общем для UI и mock API
  (MSW); состояния загрузки, пустое, ошибки и отправки формы; обработка `409` с
  сохранением ввода и обновлением списка; адаптивность и базовая доступность;
  Storybook.
- **Сверх задания:** интернационализация (английская и русская версии, `/en/` и
  `/ru/`, переключатель в шапке), перетаскивание и растягивание броней, остановка
  идущей встречи. Добавлено поле оисания встречи и сделана 15-минутная сетка в таймлайне.
- **CI/CD:** GitHub Actions на каждый pull request и push в `main` запускает
  Prettier, ESLint, проверку типов, тесты Vitest и сборку приложения и
  Storybook. Деплой на GitHub Pages идёт только из `main` и только после
  успешных проверок.
- **Не сделано:** перемещение и изменение длительности с клавиатуры прямо на
  таймлайне (время меняется в форме), не добавлено несколько переговорных. Данные хранятся только в памяти и сбрасываются при перезагрузке.
- **Как увидеть конфликт:** открыть
  [демо с `?mock=conflict`](https://sntxerror.github.io/meeting-rooms/?mock=conflict)
  и создать бронь.
- **Потраченное время:** около 4 часов (7 декабря 2026, с 17:37 до 21:30).

**Переписка с AI** (Claude Code):

1. [Каркас проекта, mock API и правила](.chat/session-1.md)
2. [Деплой Storybook вместе с сайтом](.chat/session-2-storybook.md)
3. [Интерфейс и его отладка](.chat/session-3-ui.md)
4. [Английская и русская версии](.chat/session-4-i18n.md)

Часть переписки велась на английском, а во время работы над интерфейсом мы
перешли на русский. На результат это не повлияло.

## Run

Requires Node.js ≥ 22.12 (`.nvmrc` pins 24).

```bash
npm install
npm run dev          # http://localhost:3000
npm run storybook    # http://localhost:6006
```

| Script                    | What it does                                |
| ------------------------- | ------------------------------------------- |
| `npm run verify`          | format check, lint, typecheck, tests, build |
| `npm test`                | Vitest (`test:watch` for watch mode)        |
| `npm run build`           | static export to `out/`                     |
| `npm run preview`         | serve `out/`                                |
| `npm run format`          | Prettier                                    |
| `npm run build-storybook` | static Storybook to `storybook-static/`     |

## Stack

- **Next.js 16** (App Router, static export), **React 19**, **TypeScript 6**
- **Astryx** UI with `theme-neutral`; **CSS Modules**, `clsx`, `lucide-react`
- **MSW 3** as the mock backend, in the browser, tests and Storybook
- **Vitest** + Testing Library, **Storybook 11**, ESLint 9, Prettier
- State and forms: React built-ins, no extra library

TypeScript stays on 6.0 and ESLint on 9 because `typescript-eslint` and the
plugins in `eslint-config-next` do not support the newer majors yet.

## Architecture

```
src/
  app/          routes per language, root layouts, global CSS
  components/   UI, one folder per component
  hooks/        data hooks (UI ↔ API), drag and clock
  lib/          timeline geometry and display formatting (pure TypeScript)
  i18n/         locales, dictionary helpers, error translation
  api/          HTTP client and bookings endpoints
  domain/       booking types, time helpers, validation rules (pure TypeScript)
  mocks/        MSW handlers, in-memory store, seed data
  providers/    theme, locale and mock-API bootstrapping
  test/         Vitest setup
```

```
components → hooks → api → fetch ──► MSW handlers → in-memory store
      └──────────► domain rules ◄──────────┘
```

- **Replaceable backend.** UI code reaches the server only through `src/api/`
  (via the hooks). To use a real one, set `NEXT_PUBLIC_API_MOCKING=disabled`
  and `NEXT_PUBLIC_API_URL`.
- **One set of rules.** `domain/booking/booking.rules.ts` holds a declarative
  array used by the mock server, the booking form and drag and drop.
- **Component files.** `Name.tsx`, `Name.module.css`, `Name.stories.tsx`,
  `Name.types.ts`, `Name.enums.ts` (the last two when needed; ESLint enforces it),
  and `en.json` / `ru.json` for its text.
- **Seed data** is relative to today and spans from three days back to five days
  ahead, with the day after tomorrow left free. It includes touching bookings,
  minimum and maximum durations, both ends of the workday and an untitled
  booking. Data lives in memory and resets on reload.

## Languages

The app is in English (`/en/`) and Russian (`/ru/`), switched in the header. It
follows the Next.js [internationalization
guide](https://nextjs.org/docs/app/guides/internationalization): an `app/[lang]`
segment prerendered with `generateStaticParams`. The `i18n` option of
`next.config` does not work with a static export.

- `/` redirects in the browser to the language chosen before. Without one, a
  browser whose primary language is Russian gets Russian, and any other English.
- Text lives next to the code that uses it, in `en.json` and `ru.json`. A test
  checks that both have the same keys and placeholders.
- Switching does not reload the page, so bookings are kept, but the timeline
  goes back to today.
- Booking titles and descriptions, including the sample ones, are data and are
  not translated.

## Using the timeline

The room is one horizontal track, like in an audio editor. Hours outside the
workday are compressed and hatched, past time is shaded, and a red line marks
the current time. "Today" (and opening the page) puts that line 30% from the
left edge, so most of the view shows what is still ahead. Labels below are the
English ones.

| Action     | How                                                                           |
| ---------- | ----------------------------------------------------------------------------- |
| Other days | scroll (wheel, trackpad, swipe, arrow keys), arrow buttons, "Today", calendar |
| Create     | "New booking", or click free time on the track                                |
| Details    | hover, focus or tap a booking; on narrow screens it covers the timeline       |
| Edit       | pencil icon, double-click, or Enter                                           |
| Close form | "Cancel", Escape, or a click outside it; unsaved input is dropped             |
| Delete     | trash icon, Delete key, or the edit form; always asks first                   |
| Cancel     | for a meeting in progress: its card, or the Delete key; asks first            |
| Move       | mouse drag, snapped to 15 minutes, also across days; Escape cancels           |
| Resize     | mouse drag of a side edge: 15-minute steps, 30 minutes to 2 hours             |

Start and end are picked from lists in 15-minute steps, with taken and past
times disabled. On narrow screens "New booking" becomes a floating "+" button.
It always works: from a past day or today it offers today, or tomorrow once today
is full or over. The legend is hidden until asked for.

Scrolling covers a week back and a week ahead. "Past days" and "Show more" at
the ends add more, until "Today" restores the limits. The calendar
jumps to any date.

Dragging and resizing are off on touch screens, so that they never compete with
scrolling. There, and from the keyboard, the time is changed in the edit form.

## API contract and rules

| Request                      | Success | Errors                     |
| ---------------------------- | ------- | -------------------------- |
| `GET /api/bookings?date=`    | `200`   | `400`                      |
| `POST /api/bookings`         | `201`   | `400`, `409`, `422`        |
| `PATCH /api/bookings/:id`    | `200`   | `400`, `404`, `409`, `422` |
| `DELETE /api/bookings/:id`   | `204`   | `404`, `422`               |
| `POST /api/bookings/:id/end` | `200`   | `404`, `422`               |

Errors are `{ message, violations? }` in English; each violation has a `code`,
a `field` and a `message`. `409` means the only problem is an overlap.

Interpretations of the assignment:

- Bookings have an optional `description` on top of the suggested type. The
  track shows a shortened preview; the full text is in the hover card, or in the
  panel on narrow screens.
- The form and drag and drop use a 15-minute grid. The API itself accepts any
  minute.
- Bookings are within 09:00–18:00, last 30 minutes to 2 hours, and may touch
  but not overlap. There is no fixed slot grid.
- A slot is past once its start time has gone by.
- A booking that has started, including one in progress, cannot be edited or
  deleted (`422`, `BOOKING_LOCKED`). Upcoming ones can.
- A meeting in progress can be cancelled. It stays on record and ends at the
  server's current time (`422`, `NOT_ONGOING` otherwise), which may make it
  shorter than the 30-minute minimum.
- API messages are English. The UI translates errors by violation `code` (by
  HTTP status when there is none).

**Simulating a surprise conflict:** open the app with `?mock=conflict`. The first
create (or move to another time) then returns `409`, and "another user's"
booking appears in that slot.

## Theme

`src/theme/mroomsTheme.ts` is Astryx `theme-neutral` with a 16px base size. After
editing it, run `npm run theme:build` and commit the generated files.

## Configuration

| Variable                  | Default           | Purpose                      |
| ------------------------- | ----------------- | ---------------------------- |
| `NEXT_PUBLIC_BASE_PATH`   | empty             | sub-folder the site is under |
| `NEXT_PUBLIC_API_MOCKING` | `enabled`         | `disabled` turns MSW off     |
| `NEXT_PUBLIC_API_URL`     | `<base path>/api` | API base URL                 |

See `.env.example`. After upgrading MSW, run `npx msw init public`.

## Deployment

`.github/workflows/ci.yml` checks every pull request. A push to `main` also
builds with the Pages base path and deploys to GitHub Pages: the app at the root
and Storybook under `/storybook/`.

## Status

Done: project setup, CI/CD, mock API, validation rules, and the timeline UI with
create, edit, delete, cancel, drag and drop and resizing; loading, empty, error
and submitting states; conflict handling; disabled states for past time and
started bookings; English and Russian; tests and Storybook stories.

Not done: keyboard-only moving and resizing on the track, and more than one room.

Time spent: about 4 hours (15:37–19:30 Israel time, 7 December 2026).
