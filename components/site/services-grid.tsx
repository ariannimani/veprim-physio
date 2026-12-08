"use client";

import { ServiceDetailCard } from "@/components/site/service-detail-card";
import { Skeleton, SkeletonGroup, repeat } from "@/components/ui/skeleton";
import type { Locale } from "@/lib/i18n";
import { usePublicServices } from "./use-public-services";

type Labels = { duration: string; price: string; book: string; loading: string };

const grid = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-5";

/** Stands in for one service card while the services load: photo, title, two lines, facts. */
function ServiceDetailSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-surface">
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="flex flex-col gap-4 p-5 sm:p-7">
        <Skeleton className="h-8 w-3/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="mt-4 h-12 w-2/5" />
      </div>
    </div>
  );
}

/** Every bookable service on the services page, as saved in the dashboard. */
export function ServicesGrid({ lang, labels }: { lang: Locale; labels: Labels }) {
  const loaded = usePublicServices();
  if (!loaded) {
    return (
      <SkeletonGroup label={labels.loading} className={grid}>
        {repeat(4, (i) => (
          <ServiceDetailSkeleton key={i} />
        ))}
      </SkeletonGroup>
    );
  }
  return (
    <div className={grid}>
      {loaded.services.map((service) => (
        <ServiceDetailCard key={service.id} service={service} lang={lang} labels={labels} pricePending={!loaded.live} />
      ))}
    </div>
  );
}
