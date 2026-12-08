"use client";

import { errorMessage, type ErrorProps } from "@/components/site/error-content";
import { useLogError } from "@/hooks/use-log-error";
import { StatusScreen } from "@/components/site/status-screen";
import { fontClasses } from "./fonts";
import "./globals.css";

/*
 * The last resort: shown only when a root layout itself fails. It replaces
 * the layout, so it brings its own <html>, styles and fonts. The language is
 * not known at this point, so the message is shown in both.
 */
export default function GlobalError({ error, retry }: ErrorProps) {
  useLogError(error);
  return (
    <html lang="sq" className={`${fontClasses} h-full antialiased`}>
      <body>
        <title>Diçka shkoi keq · Something went wrong</title>
        <StatusScreen messages={[errorMessage("sq", retry), errorMessage("en", retry)]} />
      </body>
    </html>
  );
}
