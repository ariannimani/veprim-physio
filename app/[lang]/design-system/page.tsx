import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Eyebrow } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { Logo } from "@/components/ui/logo";
import { Notice } from "@/components/ui/notice";
import { Photo } from "@/components/ui/photo";
import { ServiceCard } from "@/components/ui/service-card";
import { Stepper } from "@/components/ui/stepper";
import { DialogDemo, TimeSlotsDemo } from "./demos";
import { ColourSwatches, TypeSamples } from "./tokens";
import { bookingSteps } from "@/data/design-system";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-10">
      <h2 className="type-heading-md">{title}</h2>
      {children}
    </section>
  );
}

export default async function DesignSystemPage({ params }: PageProps<"/[lang]/design-system">) {
  const { lang } = await params;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-14 px-6 py-16">
      <header className="flex flex-col gap-5">
        <Logo />
        <Eyebrow>Design system · Teal theme</Eyebrow>
        <h1 className="type-display-lg">Tokens and components</h1>
        <p className="type-body-lg max-w-2xl text-ink-muted">
          Everything on the site is built from these pieces. Values come from the design system&apos;s tokens and live in
          <code className="mx-1 rounded-sm bg-surface-tint px-1.5 py-0.5 text-sm">app/globals.css</code>.
        </p>
      </header>

      <Section title="Colour">
        <ColourSwatches />
      </Section>

      <Section title="Type">
        <TypeSamples />
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Rezervo terminin</Button>
          <Button variant="secondary">Shiko shërbimet</Button>
          <Button variant="quiet">Kthehu</Button>
          <Button variant="danger">Anulo terminin</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm">Small</Button>
          <ButtonLink href={`/${lang}/`} variant="secondary" size="sm">
            Link as button
          </ButtonLink>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>I konfirmuar</Badge>
          <Badge tone="pending">Në pritje të pagesës</Badge>
          <Badge tone="neutral">I anuluar</Badge>
          <Badge tone="danger">Për rimbursim</Badge>
          <Badge tone="brand">30 €</Badge>
          <Badge tone="plain">45 min</Badge>
        </div>
      </Section>

      <Section title="Fields">
        <div className="grid max-w-2xl grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-4">
          <Field label="Emri dhe mbiemri">{(ids) => <Input {...ids} placeholder="Arta Krasniqi" />}</Field>
          <Field label="Email" error="Shkruani një adresë emaili të vlefshme.">
            {(ids) => <Input {...ids} type="email" defaultValue="arta@" />}
          </Field>
          <Field label="Data">{(ids) => <Input {...ids} type="date" defaultValue="2026-12-09" />}</Field>
          <Field label="Shërbimi" hint="Çmimi dhe kohëzgjatja shfaqen pranë emrit.">
            {(ids) => (
              <Select {...ids}>
                <option>Vlerësim fillestar · 45 min · 25 €</option>
                <option>Terapi manuale · 45 min · 30 €</option>
              </Select>
            )}
          </Field>
        </div>
      </Section>

      <Section title="Stepper">
        <Stepper label="Booking progress" current={1} steps={bookingSteps} />
        <div className="max-w-sm">
          <Stepper label="Booking progress, narrow" current={3} steps={bookingSteps} />
        </div>
      </Section>

      <Section title="Time slots">
        <TimeSlotsDemo />
      </Section>

      <Section title="Notices">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
          <Notice>Oraret shfaqen sipas kohës lokale të klinikës (Europe/Belgrade).</Notice>
          <Notice tone="demo" title="Mënyra demo">
            TEB Virtual POS nuk është lidhur ende.
          </Notice>
          <Notice tone="error">Ky orar është i zënë. Zgjidhni një orar tjetër.</Notice>
        </div>
      </Section>

      <Section title="Cards and photos">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-6">
          <ServiceCard
            href={`/${lang}/`}
            name="Terapi manuale"
            description="Teknika me duar për dhimbje dhe lëvizshmëri."
            duration="45 min"
            price="30 €"
            photoAlt="Foto: terapi manuale në shpatull"
            tone="teal"
          />
          <Card>
            <Eyebrow>Lokacioni</Eyebrow>
            <h3 className="type-display-md">Na gjeni në Pejë</h3>
            <p className="type-body text-ink-muted">A card holds one topic: a label, a heading and supporting text.</p>
          </Card>
          <Photo alt="Foto: salla e trajtimit, dritë natyrale" className="min-h-64" />
        </div>
      </Section>

      <Section title="Dialog">
        <p className="type-small max-w-xl text-ink-muted">
          The header and footer stay in place and only the body scrolls. The page behind cannot scroll while it is open.
        </p>
        <div>
          <DialogDemo />
        </div>
      </Section>
    </main>
  );
}
