import type { Booking } from "@/domain/booking/booking.types";
import { addDays, toISODate } from "@/domain/booking/time";

export function createSeedBookings(now: Date = new Date()): Booking[] {
  const day = (offset: number) => toISODate(addDays(now, offset));
  const yesterday = day(-1);
  const today = day(0);
  const tomorrow = day(1);

  const extra: [number, string, string, string?, string?][] = [
    [
      -3,
      "09:30",
      "10:30",
      "Quarterly roadmap",
      "Draft priorities for the next quarter and list the dependencies on other teams.",
    ],
    [
      -3,
      "13:00",
      "15:00",
      "Architecture workshop",
      "Data layer boundaries, error handling and what a real backend would change.",
    ],
    [-2, "11:00", "11:30", "1:1", "Career goals and feedback."],
    [
      -2,
      "16:00",
      "17:15",
      "Bug triage",
      "Sort new reports by severity and assign owners for anything blocking the release.",
    ],
    [
      -1,
      "09:00",
      "10:00",
      "Onboarding",
      "Repository tour, local setup and the first task for the new colleague.",
    ],
    [-1, "11:15", "12:00", "Vendor call"],
    [
      1,
      "10:30",
      "11:15",
      "Interview: frontend",
      "Technical interview: React, TypeScript and a short discussion of the take-home assignment.",
    ],
    [
      1,
      "16:00",
      "18:00",
      "Release readiness",
      "Go through the checklist, open defects and the rollback plan before shipping.",
    ],
    [
      3,
      "09:45",
      "11:00",
      "Accessibility audit",
      "Keyboard paths, focus order and screen reader labels across the booking flows.",
    ],
    [3, "11:00", "11:30", "Coffee tasting"],
    [
      3,
      "15:00",
      "17:00",
      "Team offsite planning",
      "Venue, agenda and budget. Bring one idea for the afternoon session.",
    ],
    [
      4,
      "12:00",
      "13:30",
      "Lunch and learn",
      "Short talks on testing strategies, followed by questions.",
    ],
    [4, "15:00", "15:30"],
    [5, "10:00", "12:00", "Hack session", "Prototype the multi-room view."],
  ];

  return [
    {
      id: "seed-past",
      date: yesterday,
      start: "15:00",
      end: "16:00",
      title: "Retrospective",
      description:
        "What went well, what slowed us down, and which two actions we commit to for the next sprint.",
    },
    {
      id: "seed-planning",
      date: today,
      start: "10:00",
      end: "11:00",
      title: "Sprint planning",
      description:
        "Pick the sprint goal, estimate the top of the backlog and agree on who takes what first.",
    },
    {
      id: "seed-review",
      date: today,
      start: "11:00",
      end: "13:00",
      title: "Design review",
      description:
        "Walk through the new booking timeline: drag and drop, quick actions, empty and error states, and open accessibility questions.",
    },
    {
      id: "seed-wrapup",
      date: today,
      start: "17:30",
      end: "18:00",
      title: "Wrap-up",
    },
    {
      id: "seed-standup",
      date: tomorrow,
      start: "09:00",
      end: "09:30",
      title: "Stand-up",
      description: "Blockers only.",
    },
    {
      id: "seed-demo",
      date: tomorrow,
      start: "14:00",
      end: "15:30",
      title: "Client demo",
      description:
        "Show the current build, collect feedback and confirm the scope of the next milestone.",
    },
    ...extra.map(([offset, start, end, title, description], index) => ({
      id: `seed-extra-${index}`,
      date: day(offset),
      start,
      end,
      title,
      description,
    })),
  ];
}
