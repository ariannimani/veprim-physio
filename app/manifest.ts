import type { MetadataRoute } from "next";

// Written once at build time to out/manifest.webmanifest.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Veprim Tigani Physiotherapy",
    short_name: "Veprim Tigani",
    start_url: "/sq/",
    display: "browser",
    background_color: "#f3f0ea",
    theme_color: "#f3f0ea",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
