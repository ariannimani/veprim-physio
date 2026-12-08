"use client";

import { usePublicServices } from "@/components/site/use-public-services";
import { ServiceCard } from "@/components/ui/service-card";
import { Skeleton, SkeletonGroup, repeat } from "@/components/ui/skeleton";
import type { Service } from "@/data/services";
import { formatEur, formatMinutes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** How many services the home page previews. */
const SHOWN = 4;

/** The services marked "featured" in the dashboard; if none is, the first few. */
function homeServices(services: Service[]) {
  const featured = services.filter((service) => service.featured);
  return (featured.length > 0 ? featured : services).slice(0, SHOWN);
}

function FeaturedServiceCard({ service, lang, pricePending }: { service: Service; lang: Locale; pricePending: boolean }) {
  return (
    <ServiceCard
      href={`/${lang}/book/?service=${service.id}`}
      name={service.name[lang]}
      description={service.summary[lang]}
      duration={pricePending ? undefined : service.minutes === null ? null : formatMinutes(service.minutes)}
      price={pricePending ? undefined : formatEur(service.priceEur, lang)}
      photoAlt={service.photoAlt[lang]}
      photoSrc={service.photo ?? undefined}
      tone={service.tone}
    />
  );
}

const grid = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-5";

/** Stands in for one card while the services load: photo, title, one line. */
function FeaturedServiceSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="aspect-[4/3] rounded-lg sm:aspect-[3/4]" />
      <Skeleton className="h-7 w-3/5" />
      <Skeleton className="h-4 w-full" />
    </div>
  );
}

/** The first few services as cards on the home page, as saved in the dashboard. */
export function FeaturedServices({ lang, loadingLabel }: { lang: Locale; loadingLabel: string }) {
  const loaded = usePublicServices();
  if (!loaded) {
    return (
      <SkeletonGroup label={loadingLabel} className={grid}>
        {repeat(SHOWN, (i) => (
          <FeaturedServiceSkeleton key={i} />
        ))}
      </SkeletonGroup>
    );
  }
  return (
    <div className={grid}>
      {homeServices(loaded.services).map((service) => (
        <FeaturedServiceCard key={service.id} service={service} lang={lang} pricePending={!loaded.live} />
      ))}
    </div>
  );
}
