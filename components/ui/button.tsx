import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "quiet" | "danger";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg border font-bold leading-none no-underline " +
  "transition-colors duration-200 active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

// A primary button always carries white text. Its fill is `action`, never
// `accent`: white on the bright logo teal fails contrast.
// Hover changes colour only: buttons do not lift or gain a shadow. Primary
// deepens; the outlined variants fill with their own colour.
const variants: Record<Variant, string> = {
  primary: "border-action bg-action text-on-brand hover:border-brand hover:bg-brand",
  secondary: "border-ink bg-transparent text-ink hover:bg-ink hover:text-on-brand",
  quiet: "border-line-strong bg-surface text-ink hover:border-action hover:bg-action hover:text-on-brand",
  danger: "border-danger bg-surface text-danger hover:bg-danger hover:text-on-brand",
};

const sizes: Record<Size, string> = {
  md: "min-h-13 px-7 text-[15px]",
  sm: "min-h-11 px-[18px] text-sm",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

/** A navigation link styled as a button. Use `Button` for actions. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
