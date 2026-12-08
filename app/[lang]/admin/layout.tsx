import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { localeFrom } from "@/lib/params";

// The dashboard is for staff only and must never appear in search results.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/*
 * Every admin page is a static shell. Sign-in, data and every change go
 * through the booking API from the browser; the pages themselves hold no
 * patient data and need no server to render.
 */
export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const lang = await localeFrom(params);
  return <AdminShell lang={lang}>{children}</AdminShell>;
}
