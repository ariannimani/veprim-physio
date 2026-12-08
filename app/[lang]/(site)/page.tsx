import type { Metadata } from "next";
import { homeCopy } from "@/data/home";
import { Faq } from "@/components/site/home/faq";
import { Hero } from "@/components/site/home/hero";
import { HowItWorks } from "@/components/site/home/how-it-works";
import { Location } from "@/components/site/home/location";
import { PhysioIntro } from "@/components/site/home/physio-intro";
import { ServicesPreview } from "@/components/site/home/services-preview";
import { Testimonials } from "@/components/site/home/testimonials";
import { TrustTiles } from "@/components/site/home/trust-tiles";
import { WhyUs } from "@/components/site/home/why-us";
import { services } from "@/data/services";
import { pageMetadata } from "@/lib/metadata";
import { localeFrom } from "@/lib/params";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await localeFrom(params);
  const t = homeCopy[lang];
  return { ...pageMetadata(lang, "/", t.metaTitle, t.sub), title: { absolute: `Veprim Tigani Physiotherapy · ${t.metaTitle}` } };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await localeFrom(params);
  const t = homeCopy[lang];
  const featured = services.filter((service) => service.featured);

  return (
    <>
      <Hero lang={lang} t={t} />
      <PhysioIntro lang={lang} t={t} />
      <ServicesPreview lang={lang} t={t} featured={featured} />
      <WhyUs t={t} />
      <HowItWorks t={t} />
      <TrustTiles lang={lang} t={t} />
      <Testimonials lang={lang} t={t} featured={featured} />
      <Faq lang={lang} t={t} />
      <Location lang={lang} t={t} />
    </>
  );
}
