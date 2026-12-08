import type { ReactNode } from "react";

/** The shared frame of the site's outline icons; the paths go in as children. */
function LineIcon({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export function PinIcon({ size = 40 }: { size?: number }) {
  return (
    <LineIcon size={size}>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.800-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </LineIcon>
  );
}

export function PhoneIcon({ size = 28 }: { size?: number }) {
  return (
    <LineIcon size={size}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
    </LineIcon>
  );
}

export function MailIcon({ size = 28 }: { size?: number }) {
  return (
    <LineIcon size={size}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7l8 6 8-6" />
    </LineIcon>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
