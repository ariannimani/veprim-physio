import type { NextConfig } from "next";

/**
 * The site is a static export: every page is plain HTML/CSS/JS built ahead of
 * time and served by Cloudflare as static assets, which does not invoke a
 * Worker. Nothing here renders on a server per request, so there is no SSR,
 * no Server Actions and no Proxy to spend Workers CPU on. Dynamic work
 * (availability, bookings, admin) goes through a separate small API Worker.
 *
 * Cache Components and Partial Prefetching are off because static export does
 * not support them yet (see node_modules/next/dist/docs/app/guides/static-exports.md).
 */
// A live build without the real address would publish a sitemap and share
// previews that point at localhost.
if (process.env.NEXT_PUBLIC_API_MODE === "live" && !process.env.NEXT_PUBLIC_SITE_URL) {
  throw new Error("Set NEXT_PUBLIC_SITE_URL (e.g. https://example.com) when building with NEXT_PUBLIC_API_MODE=live.");
}

const nextConfig: NextConfig = {
  output: "export",
  // /sq/about/ -> /sq/about/index.html, which static hosts serve without rewrites.
  trailingSlash: true,
  // The default image optimizer needs a server; images are pre-sized instead.
  images: { unoptimized: true },
  experimental: {
    agentFeedback: true,
    // One branded 404 for every unmatched address (app/global-not-found.tsx).
    // Needed because the app has two root layouts and no single one to build
    // a 404 from. Static export writes it to out/404.html.
    globalNotFound: true,
  },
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
