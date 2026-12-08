import type { ReactNode } from "react";

// A second root layout, used only by the bare "/" address. Every real page
// lives under /sq/ or /en/ and uses app/[lang]/layout.tsx.
export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
