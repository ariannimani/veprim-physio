import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { publicPaths, siteUrl } from "@/lib/site";

// Written once at build time to out/sitemap.xml.
export const dynamic = "force-static";

function entry(path: string, lang: string): MetadataRoute.Sitemap[number] {
  return {
    url: `${siteUrl}/${lang}${path}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])) },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap((path) => locales.map((lang) => entry(path, lang)));
}
