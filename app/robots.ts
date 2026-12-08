import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

// Written once at build time to out/robots.txt.
export const dynamic = "force-static";

// Public pages may be indexed. The staff dashboard, the API and the internal
// style guide are not for search engines.
export default function robots(): MetadataRoute.Robots {
  // A workers.dev address is a test deployment: keep all of it out of search engines.
  if (new URL(siteUrl).hostname.endsWith(".workers.dev")) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      disallow: ["/api/", ...locales.flatMap((lang) => [`/${lang}/admin/`, `/${lang}/design-system/`])],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
