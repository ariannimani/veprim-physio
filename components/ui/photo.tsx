import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type PhotoProps = Omit<ComponentProps<"div">, "children"> & {
  /** Describes the photo. Read by screen readers and shown while no image is set. */
  alt: string;
  /** A pre-sized image under /public. Leave out to show the labelled placeholder. */
  src?: string;
  tone?: "sand" | "teal";
  /** Set on the one photo visible when the page opens, so it loads first. Every other photo loads when it nears the screen. */
  priority?: boolean;
};

/**
 * A photo frame. Images are plain pre-sized files (no runtime image
 * optimisation), so serving them never runs server code.
 */
export function Photo({ alt, src, tone = "sand", priority = false, className, ...props }: PhotoProps) {
  return (
    <div className={cn("relative flex min-h-50 items-end overflow-hidden rounded-lg p-4", tone === "sand" ? "bg-sand" : "bg-teal-200", className)} {...props}>
      {src ? (
        <LazyImage src={src} alt={alt} priority={priority} />
      ) : (
        <span role="img" aria-label={alt} className="rounded-pill bg-white/70 px-3 py-1.5 text-xs leading-[1.4] tracking-[0.06em] text-sand-ink">
          {alt}
        </span>
      )}
    </div>
  );
}

/** A photo that fills its (positioned) parent. The browser fetches it only when it nears the screen, unless `priority` is set. */
export function LazyImage({ src, alt, priority = false, className }: { src: string; alt: string; priority?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized static files; next/image adds nothing in a static export
    <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" className={cn("absolute inset-0 size-full object-cover", className)} />
  );
}
