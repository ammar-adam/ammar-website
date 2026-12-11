import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      { source: "/", destination: "/short", permanent: false },
      { source: "/terminal", destination: "/airport", permanent: false },
      { source: "/arrivals/:path*", destination: "/airport#experience", permanent: false },
      { source: "/projects", destination: "/airport#projects", permanent: false },
      { source: "/departures/:path*", destination: "/airport#projects", permanent: false },
      { source: "/about", destination: "/short", permanent: false },
      { source: "/lounge", destination: "/airport#people", permanent: false },
      { source: "/resume", destination: "/Ammar_Adam.pdf", permanent: false },
      { source: "/boarding-pass", destination: "/airport#contact", permanent: false },
    ];
  },
};

export default nextConfig;
