/**
 * The public address of the site, without a trailing slash. Set
 * NEXT_PUBLIC_SITE_URL when building for production (next.config.ts refuses a
 * live build without it); links in the sitemap and share previews need it.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/** Public pages, as the part after the language. Used by the sitemap. */
export const publicPaths = ["/", "/about/", "/services/", "/book/", "/contact/"];
