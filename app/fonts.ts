import { Gilda_Display, Manrope } from "next/font/google";

// Fonts are downloaded at build time and served from this site: no request
// goes to Google from the visitor's browser. They live here because the
// layouts, the 404 page and the last-resort error page each render their own
// <html> element and all need the same two families.
export const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

export const gilda = Gilda_Display({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-gilda",
  display: "swap",
});

export const fontClasses = `${manrope.variable} ${gilda.variable}`;
