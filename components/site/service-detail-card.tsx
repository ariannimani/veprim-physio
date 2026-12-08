import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import type { Service } from "@/data/services";
import { formatEur, formatMinutes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** `value` is left out while it is not known yet; a placeholder of the same height stands in. */
function ServiceFact({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="type-label text-ink-label">{label}</dt>
      <dd className="text-[17px] font-bold">{value ?? <Skeleton className="h-[1.5em] w-14" />}</dd>
    </div>
  );
}

type ServiceDetailCardProps = {
  service: Service;
  lang: Locale;
  labels: { duration: string; price: string; book: string };
  /** True until the current price and duration have arrived from the booking API. */
  pricePending?: boolean;
};

/** A service in full on the services page: photo, description, duration, price and a booking button. */
export function ServiceDetailCard({ service, lang, labels, pricePending = false }: ServiceDetailCardProps) {
  return (
    <article id={service.id} className="flex scroll-mt-28 flex-col overflow-hidden rounded-lg bg-surface">
      {service.photo ? (
        <Photo alt={service.photoAlt[lang]} src={service.photo} tone={service.tone} className="aspect-[16/10] min-h-0 rounded-none" />
      ) : (
        // No photo yet: the card's colour alone, with nothing for screen readers to announce.
        <div aria-hidden="true" className={cn("aspect-[16/10]", service.tone === "sand" ? "bg-sand" : "bg-teal-200")} />
      )}
      <div className="flex grow flex-col items-start gap-4 p-5 sm:p-7">
        <h2 className="type-display-sm text-[26px]">{service.name[lang]}</h2>
        <p className="text-[15px] leading-[1.75] text-ink-muted">{service.description[lang] || service.summary[lang]}</p>
        <dl className="mt-auto flex gap-8 self-stretch border-t border-line pt-4">
          {service.minutes !== null ? <ServiceFact label={labels.duration} value={pricePending ? undefined : formatMinutes(service.minutes)} /> : null}
          <ServiceFact label={labels.price} value={pricePending ? undefined : formatEur(service.priceEur, lang)} />
        </dl>
        <ButtonLink href={`/${lang}/book/?service=${service.id}`} size="sm" aria-label={`${labels.book}: ${service.name[lang]}`}>
          {labels.book}
        </ButtonLink>
      </div>
    </article>
  );
}
