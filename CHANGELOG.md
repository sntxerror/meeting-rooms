# Changelog

Notable changes to the project, newest first.

## 2026-12-07: English and Russian

### Added

- English and Russian versions at `/en/` and `/ru/`, with an EN/RU switch in the
  header. The choice is remembered, and `/` redirects to it. A first visit gets
  Russian if that is the browser's primary language, and English otherwise.
- Text in `en.json` and `ru.json` next to the components and modules that use it,
  including rule and API messages.
- A language selector in the Storybook toolbar.

### Changed

- English is the default language; before, the interface was Russian only.

### Fixed

- The loading spinner is centred on the screen.

## 2026-12-07: Timeline interface

### Added

- Horizontal timeline with compressed and hatched non-working hours, shaded past
  time, a current-time line and the room's live status. It scrolls a week back
  and a week ahead, with buttons for more days.
- Bookings drawn as blocks with title, time, a shortened description and
  duration; text that does not fit fades out. A hover card shows the full
  details, with edit and delete buttons until the meeting starts.
- Mouse drag and drop, and resizing by the side edges, in 15-minute steps with a
  preview that says why a spot is not allowed. Both are off on touch screens.
- Create and edit form with field errors, start and end picked from 15-minute
  lists, and deletion with a confirmation. Input is kept after a rejected
  request, including a conflict. A click outside the form closes it.
- A meeting in progress can be cancelled: it stays and ends at that moment
  (`POST /api/bookings/:id/end`).
- On narrow screens: a booking opens over the timeline, with arrows to step
  through the meetings; a floating "+" button; full-width date controls.
- A legend of the colours, shown on request.
- Optional booking `description` in the type, API and sample data.
- Sample bookings from three days back to five days ahead.
- `useBookingDays` for loading a run of dates.
- Storybook stories for every new component, and tests for the main flows.

### Changed

- An "mrooms" logo replaces the page heading.
- The room is named "Переговорная #001".
- Larger type, through a theme that extends `theme-neutral`.

### Removed

- The read-only prototype (`BookingList`, `BookingsPreview`).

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
