# Meeting room booking

Test assignment: booking a meeting room during a 09:00–18:00 workday. A static
Next.js app with a mocked API.

**Demo:** <https://sntxerror.github.io/meeting-rooms/>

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

- **Replaceable backend.** UI code only calls `src/api/`. To use a real server,
  set `NEXT_PUBLIC_API_MOCKING=disabled` and `NEXT_PUBLIC_API_URL`.
- **One set of rules.** `domain/booking/booking.rules.ts` is a declarative array
  used by the mock server now and by the booking form later.
- **API contract.** `GET /api/bookings?date=`, `POST /api/bookings`,
  `PATCH /api/bookings/:id`, `DELETE /api/bookings/:id`. A pure overlap returns
  `409`, other rule violations `422`.
- **Component files.** `Name.tsx`, `Name.module.css`, `Name.stories.tsx`,
  `Name.types.ts`, `Name.enums.ts` (the last two when needed; ESLint enforces it).
- **Seed data** is relative to today: touching bookings, minimum and maximum
  durations, an untitled booking at the end of the day, and one yesterday.
  Data lives in memory and resets on reload.

## Configuration

| Variable                  | Default           | Purpose                      |
| ------------------------- | ----------------- | ---------------------------- |
| `NEXT_PUBLIC_BASE_PATH`   | empty             | sub-folder the site is under |
| `NEXT_PUBLIC_API_MOCKING` | `enabled`         | `disabled` turns MSW off     |
| `NEXT_PUBLIC_API_URL`     | `<base path>/api` | API base URL                 |

See `.env.example`. After upgrading MSW, run `npx msw init public`.

## Deployment

`.github/workflows/ci.yml` checks every pull request. A push to `main` also
builds with the Pages base path and deploys to GitHub Pages.

## Status

Done: project setup, CI/CD, mock API with all four endpoints, validation rules,
and a read-only prototype (date picker, list, loading, empty and error states).

Not done yet: create, edit and delete UI; time selection and form validation;
conflict handling in the UI; full business-logic tests.

Time spent: _to be filled in._
