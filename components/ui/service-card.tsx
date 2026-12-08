import Link from "next/link";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { LazyImage } from "./photo";
import { Skeleton } from "./skeleton";

type ServiceCardProps = {
  href: string;
  name: string;
  description: string;
  /** Leave out while it is not known yet (a placeholder takes its place); null when the service has none (nothing is shown). */
  duration?: string | null;
  /** Leave out while it is not known yet; a placeholder takes its place. */
  price?: string;
  photoAlt: string;
  photoSrc?: string;
  tone?: "sand" | "teal";
  className?: string;
};

/** A service as a portrait card: photo with duration and price, then name and summary. */
export function ServiceCard({ href, name, description, duration, price, photoAlt, photoSrc, tone = "sand", className }: ServiceCardProps) {
  return (
    <Link href={href} className={cn("group flex flex-col gap-4 text-ink no-underline", className)}>
      <span className={cn("relative flex aspect-[4/3] items-start justify-between overflow-hidden rounded-lg p-4 transition-transform duration-300 group-hover:-translate-y-1.5 sm:aspect-[3/4]", tone === "sand" ? "bg-sand" : "bg-teal-200")}>
        {photoSrc ? <LazyImage src={photoSrc} alt={photoAlt} /> : null}
        {duration === null ? (
          // Keeps the price on the right when there is no duration badge.
          <span />
        ) : duration ? (
          <Badge tone="plain" className="relative">{duration}</Badge>
        ) : (
          <Skeleton className="relative h-[26px] w-16 rounded-pill bg-surface/80" />
        )}
        {price ? <Badge tone="brand" className="relative">{price}</Badge> : <Skeleton className="relative h-[26px] w-12 rounded-pill bg-surface/80" />}
      </span>
      <span className="type-display-sm">{name}</span>
      <span className="text-sm leading-[1.7] text-ink-muted">{description}</span>
    </Link>
  );
}
