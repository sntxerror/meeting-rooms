import type { NextConfig } from "next";

/**
 * GitHub Pages serves the site from `/<repo>`; CI passes that prefix in.
 * Locally it is empty and the app lives at `/`.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // Stops `next dev` from writing upgrade reminders into AGENTS.md.
  experimental: { agentUpgrade: false },
};

export default nextConfig;
