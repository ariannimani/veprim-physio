import Link from "next/link";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";

type ServiceCardProps = {
  href: string;
  name: string;
  description: string;
  duration: string;
  price: string;
  photoAlt: string;
  photoSrc?: string;
  tone?: "sand" | "teal";
  className?: string;
};

/** A service as a portrait card: photo with duration and price, then name and summary. */
export function ServiceCard({ href, name, description, duration, price, photoAlt, photoSrc, tone = "sand", className }: ServiceCardProps) {
  return (
    <Link href={href} className={cn("group flex flex-col gap-4 text-ink no-underline", className)}>
      <span
        role="img"
        aria-label={photoAlt}
        className={cn(
          "flex aspect-[4/3] items-start justify-between rounded-lg bg-cover bg-center p-4 transition-transform duration-300 group-hover:-translate-y-1.5 sm:aspect-[3/4]",
          tone === "sand" ? "bg-sand" : "bg-teal-200",
        )}
        style={photoSrc ? { backgroundImage: `url(${photoSrc})` } : undefined}
      >
        <Badge tone="plain">{duration}</Badge>
        <Badge tone="brand">{price}</Badge>
      </span>
      <span className="type-display-sm">{name}</span>
      <span className="text-sm leading-[1.7] text-ink-muted">{description}</span>
    </Link>
  );
}
