import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      // The portfolio now lives at the root; keep the old address working.
      { source: "/portfolio", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // The service worker script must always be revalidated so a new
        // deployment can replace it, and it controls the whole site.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
