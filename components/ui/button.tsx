import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "quiet" | "danger";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg border font-bold leading-none no-underline " +
  "transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-hover " +
  "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

// A primary button always carries white text. Its fill is `action`, never
// `accent`: white on the bright logo teal fails contrast.
const variants: Record<Variant, string> = {
  primary: "border-action bg-action text-on-brand",
  secondary: "border-ink bg-transparent text-ink",
  quiet: "border-line-strong bg-surface text-ink",
  danger: "border-danger bg-surface text-danger",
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
