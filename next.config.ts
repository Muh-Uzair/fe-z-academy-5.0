import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  cacheComponents: true,
  // Shared data (`use cache`) is refreshed after 60s, like the backend's cache.
  // `expire` can't go below 5 minutes, or Next.js stops prerendering the data.
  cacheLife: {
    minutes: { stale: 60, revalidate: 60, expire: 300 },
  },
  experimental: {
    // Private data (`use cache: private`) is never stored on the server. This
    // lets the browser reuse a visited page for 60s without calling the
    // backend. updateTag() in an action clears it early.
    staleTimes: { dynamic: 60 },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
