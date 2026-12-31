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
};

export default nextConfig;
