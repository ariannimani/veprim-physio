import type { Metadata } from "next";
import { ContactCard } from "@/components/site/contact-card";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/site/icons";
import { OpeningHoursTable } from "@/components/site/opening-hours";
import { MapPlaceholder, NoteRow, PageIntro, Panel, Section, type Note } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { contact } from "@/data/clinic";
import { pageMetadata } from "@/lib/metadata";
import { localeFrom } from "@/lib/params";
import { contactCopy } from "@/data/contact";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const lang = await localeFrom(params);
  return pageMetadata(lang, "/contact/", contactCopy[lang].eyebrow, contactCopy[lang].intro);
}

function toNote([title, body]: string[]): Note {
  return { title, body };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const lang = await localeFrom(params);
  const t = contactCopy[lang];

  return (
    <>
      <PageIntro eyebrow={t.eyebrow} title={t.h1} lead={t.intro} />

      <Section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5 pt-[clamp(2.5rem,5vw,4.5rem)]">
        <ContactCard
          icon={<PinIcon size={28} />}
          title={t.addr}
          value={
            <>
              {contact.street}
              <br />
              {contact.postcode} {contact.city[lang]}
            </>
          }
        />
        <ContactCard icon={<PhoneIcon />} title={t.phone} value={contact.phone} note={t.phoneNote} />
        <ContactCard icon={<MailIcon />} title="Email" value={contact.email} note={t.emailNote} />
      </Section>

      <Section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-5 pt-5">
        <Panel gap={5}>
          <h2 className="type-display-md">{t.hours}</h2>
          <OpeningHoursTable lang={lang} closedLabel={t.closed} />
          <span className="text-[13px] text-ink-muted">{t.tz}</span>
          <ButtonLink href={`/${lang}/book/`}>{t.cta}</ButtonLink>
        </Panel>
        <MapPlaceholder label={t.map} title="Veprim Tigani Physiotherapy" />
      </Section>

      <Section className="pt-5">
        <NoteRow notes={t.notes.map(toNote)} />
      </Section>
    </>
  );
}
