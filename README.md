# Meeting room booking

Test assignment: booking a meeting room during a 09:00–18:00 workday. A static
Next.js app with a mocked API.

**Demo:** <https://sntxerror.github.io/meeting-rooms/>

**Storybook:** <https://sntxerror.github.io/meeting-rooms/storybook/>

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
  app/          routes, root layout, global CSS
  components/   UI, one folder per component
  hooks/        data hooks (UI ↔ API)
  i18n/         Russian text for error codes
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
  array used by the mock server and, next, by the booking form.
- **Component files.** `Name.tsx`, `Name.module.css`, `Name.stories.tsx`,
  `Name.types.ts`, `Name.enums.ts` (the last two when needed; ESLint enforces it).
- **Seed data** is relative to today: touching bookings, minimum and maximum
  durations, both ends of the workday, an untitled booking, one yesterday, and
  two tomorrow so something stays editable late in the day.
  Data lives in memory and resets on reload.

## API contract and rules

| Request                    | Success | Errors                     |
| -------------------------- | ------- | -------------------------- |
| `GET /api/bookings?date=`  | `200`   | `400`                      |
| `POST /api/bookings`       | `201`   | `400`, `409`, `422`        |
| `PATCH /api/bookings/:id`  | `200`   | `400`, `404`, `409`, `422` |
| `DELETE /api/bookings/:id` | `204`   | `404`, `422`               |

Errors are `{ message, violations? }` in English; each violation has a `code`,
a `field` and a `message`. `409` means the only problem is an overlap.

Interpretations of the assignment:

- Bookings are within 09:00–18:00, last 30 minutes to 2 hours, and may touch
  but not overlap. There is no fixed slot grid.
- A slot is past once its start time has gone by.
- A booking that has started, including one in progress, cannot be edited or
  deleted (`422`, `BOOKING_LOCKED`). Upcoming ones can.
- API and error messages are English. The UI is Russian for now and translates
  errors by violation `code` (by HTTP status when there is none).

**Simulating a surprise conflict:** open the app with `?mock=conflict`. The first
create (or move to another time) then returns `409`, and "another user's"
booking appears in that slot.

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

Done: project setup, CI/CD, mock API, validation rules, data hooks for reading
and writing (including conflict handling), their tests, and a read-only
prototype (date picker, list, loading, empty and error states).

Not done yet: the create, edit and delete UI (time selection, form validation
messages, disabled states for past time and locked bookings, conflict message).

Time spent: _to be filled in._
