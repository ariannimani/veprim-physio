import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/booking-flow";
import { bookingCopy } from "@/data/booking";
import { Eyebrow } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { localeFrom } from "@/lib/params";
import { BookingSkeleton } from "@/components/booking/booking-skeleton";

export async function generateMetadata({ params }: PageProps<"/[lang]/book">): Promise<Metadata> {
  const lang = await localeFrom(params);
  return pageMetadata(lang, "/book/", bookingCopy[lang].h1, bookingCopy[lang].sumNote);
}

/*
 * The page shell is static HTML. The booking flow itself runs in the browser
 * and talks to the booking API, so no page render ever runs on a server.
 */
export default async function BookPage({ params }: PageProps<"/[lang]/book">) {
  const lang = await localeFrom(params);
  const t = bookingCopy[lang];

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 pt-[clamp(2rem,5vw,4.5rem)] sm:px-6">
      <header className="flex flex-col gap-4">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="type-display-lg">{t.h1}</h1>
      </header>
      {/* The flow reads ?service= from the address, which exists only in the browser. */}
      <Suspense fallback={<BookingSkeleton label={t.loading} />}>
        <BookingFlow lang={lang} />
      </Suspense>
    </div>
  );
}
