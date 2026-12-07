/**
 * `theme-neutral` with larger type. After editing, run `npm run theme:build`
 * and commit the regenerated `booking.css`, `booking.js` and `booking.d.ts`.
 */
import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const sans = {
  family: "Figtree",
  fallbacks:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

export const bookingTheme = defineTheme({
  name: "booking",
  extends: neutralTheme,
  // `typography` replaces the parent's whole block, so the fonts are repeated.
  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: sans,
    heading: { ...sans, weights: { 3: "bold", 4: "bold" } },
    code: {
      family: "ui-monospace",
      fallbacks:
        '"SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
  },
});
