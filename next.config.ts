import type { NextConfig } from "next";

// Set by the GitHub Pages workflow (e.g. "/sodapopeng3"); unset for local dev and Vercel.
const basePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  ...(basePath !== undefined && { output: "export", basePath, trailingSlash: true }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
