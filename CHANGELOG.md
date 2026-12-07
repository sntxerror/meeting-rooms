# Changelog

Notable changes to the project, newest first.

## 2026-12-07: Storybook on GitHub Pages

### Added

- Storybook is deployed together with the app, under `/storybook/`.

## 2026-12-07: Booking rules and data layer

### Added

- Bookings that have already started, including those in progress, can no longer
  be edited or deleted (`422`, `BOOKING_LOCKED`).
- `useBookingMutations` for create, update and delete, with submitting and error
  states. The list reloads after every attempt, including a conflict.
- Helpers for the booking form: `toFieldErrors`, `isDateBookable` and
  `isBookingLocked`.
- `?mock=conflict` simulates another user taking the slot first (`409`).
- Russian error text in the UI, chosen by violation code, or by HTTP status when
  there is no code.
- Two sample bookings for tomorrow, so some stay editable late in the day.
- Tests for the business rules, mock server, API client, hooks and error
  translation.

### Changed

- API responses, error messages and sample booking titles are in English.
- `useBookings` keeps the list on screen while reloading the same date, and
  returns the error object instead of a message string.

### Fixed

- A past booking could be deleted, or edited and moved into the future.
- Clearing a booking's title kept the old one.
- An empty or reversed time range also reported an overlap.
- `GET /api/bookings` accepted an invalid date.
- A non-JSON success response surfaced as a raw `SyntaxError` instead of an
  `ApiError`.

## 2026-12-07: Initial boilerplate

### Added

- Static Next.js app with TypeScript, Astryx (`theme-neutral`), CSS Modules,
  `clsx` and `lucide-react`.
- MSW mock API for listing, creating, updating and deleting bookings, with sample
  data relative to today.
- Declarative validation rules shared by the UI code and the mock server.
- Read-only prototype: date picker and booking list with loading, empty and error
  states.
- Vitest, Storybook, ESLint and Prettier.
- GitHub Actions: checks on pull requests, deploy to GitHub Pages from `main`.
