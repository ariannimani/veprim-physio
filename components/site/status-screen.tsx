import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/cn";

export type StatusMessage = {
  /** BCP 47 code of the language the message is written in. */
  lang: string;
  title: string;
  body: string;
  actions: ReactNode;
};

/**
 * A full-height screen for "page not found" and "something went wrong".
 * It stands on its own, without the site header and footer, because it is
 * also used where no layout is available (the 404 page and the last-resort
 * error page). Pass one message per language to show.
 */
export function StatusScreen({ code, messages, oneLanguage }: { code?: string; messages: StatusMessage[]; /** Every message is a full alternative; the page shows only one (see global-not-found). */ oneLanguage?: boolean }) {
  // With one message on screen the whole block sits in the middle of the page.
  const centered = oneLanguage || messages.length === 1;
  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <header className="mx-auto w-full max-w-[1200px] px-6 py-6">
        <Link href="/sq/" aria-label="Veprim Tigani Physiotherapy" className="inline-flex no-underline">
          <Logo />
        </Link>
      </header>
      <main className={cn("mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center gap-10 px-6 pt-6 pb-20", centered && "items-center text-center")}>
        {code ? (
          <p aria-hidden="true" className="font-display text-[clamp(5rem,16vw,10rem)] leading-none text-teal-200">
            {code}
          </p>
        ) : null}
        <div className={centered ? "flex flex-col items-center" : "grid gap-x-16 gap-y-12 md:grid-cols-2"}>
          {messages.map((message) => (
            <StatusBlock key={message.lang} message={message} centered={centered} headingLevel={oneLanguage || message === messages[0] ? "h1" : "h2"} />
          ))}
        </div>
      </main>
    </div>
  );
}

/** One language's message. Also used inside the site and dashboard layouts. */
export function StatusBlock({ message, headingLevel: Heading = "h1", centered }: { message: StatusMessage; headingLevel?: "h1" | "h2"; centered?: boolean }) {
  return (
    <section lang={message.lang} data-status-lang={message.lang} className={cn("flex max-w-130 flex-col gap-5", centered ? "items-center" : "items-start")}>
      <Heading className="type-display-lg text-balance">{message.title}</Heading>
      <p className="type-body-lg text-ink-muted">{message.body}</p>
      <div className={cn("mt-2 flex flex-wrap gap-3", centered && "justify-center")}>{message.actions}</div>
    </section>
  );
}
