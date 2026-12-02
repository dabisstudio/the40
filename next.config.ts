import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "*.convex.cloud",
      },
    ],
  },
  webpack: (config) => {
    // Force the fetch-based Convex browser client everywhere. Without this,
    // server bundles resolve convex/browser to its Node flavor, which imports
    // node:https — unavailable in Cloudflare Workers (API routes 500).
    // Pinned to convex's dist layout; re-check on major convex upgrades.
    config.resolve.alias = {
      ...config.resolve.alias,
      "convex/browser": path.join(
        process.cwd(),
        "node_modules/convex/dist/esm/browser/index.js",
      ),
    };
    return config;
  },
};

export default nextConfig;
