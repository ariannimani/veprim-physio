import type { ReactNode } from "react";
import { RevealOnScroll } from "@/components/site/reveal-on-scroll";

// A template is created afresh on every navigation, so each page fades in as
// it arrives and its sections are watched for the scroll reveal.
export default function SiteTemplate({ children }: { children: ReactNode }) {
  return (
    <div className="animate-page">
      {children}
      <RevealOnScroll />
    </div>
  );
}
