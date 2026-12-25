import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    root: __dirname,
  },
  async headers() {
    // These URLs change with their content: geometry carries a hash, and the
    // film carries FILM_VERSION, which must be bumped whenever a film file changes.
    return ["/film/:file*", "/geometry/:file*"].map(source => ({
      source,
      has: [{ type: "query" as const, key: "v" }],
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }));
  },
  async redirects() {
    return [
      { source: "/short", destination: "/", permanent: true },
      { source: "/terminal", destination: "/airport", permanent: false },
      { source: "/arrivals/:path*", destination: "/airport#experience", permanent: false },
      { source: "/projects", destination: "/airport#projects", permanent: false },
      { source: "/departures/:path*", destination: "/airport#projects", permanent: false },
      { source: "/about", destination: "/", permanent: false },
      { source: "/lounge", destination: "/airport#people", permanent: false },
      { source: "/resume", destination: "/Ammar_Adam.pdf", permanent: false },
      { source: "/boarding-pass", destination: "/airport#contact", permanent: false },
    ];
  },
};

export default nextConfig;
