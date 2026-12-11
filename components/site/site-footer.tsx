import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { contact } from "@/data/clinic";
import type { Locale } from "@/lib/i18n";
import { footerCopy } from "@/data/footer";

const heading = "mb-2 font-display text-[13px] uppercase tracking-[0.14em] text-on-brand-muted";

type FooterItem = { href: string; label: string };

function FooterLink({ item }: { item: FooterItem }) {
  return (
    <Link className="flex min-h-11 items-center text-[15px] text-on-brand no-underline hover:underline" href={item.href}>
      {item.label}
    </Link>
  );
}

/** One titled column of links in the footer. */
function FooterNav({ title, items }: { title: string; items: FooterItem[] }) {
  return (
    <nav aria-label={title} className="flex flex-col">
      <h2 className={heading}>{title}</h2>
      {items.map((item) => (
        <FooterLink key={item.href} item={item} />
      ))}
    </nav>
  );
}

export function SiteFooter({ lang }: { lang: Locale }) {
  const t = footerCopy[lang];
  const base = `/${lang}`;
  const pages: FooterItem[] = [
    { href: `${base}/`, label: t.home },
    { href: `${base}/about/`, label: t.about },
    { href: `${base}/services/`, label: t.services },
    { href: `${base}/book/`, label: t.book },
    { href: `${base}/contact/`, label: t.contact },
  ];
  const legal: FooterItem[] = [
    { href: `${base}/legal/#privacy`, label: t.privacy },
    { href: `${base}/legal/#terms`, label: t.terms },
    { href: `${base}/legal/#cancellation`, label: t.cancel },
  ];

  return (
    <footer className="mt-auto bg-brand-deep text-on-brand">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 sm:px-6 pt-18 pb-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-10">
          <div className="flex flex-col gap-4">
            <Logo variant="onDark" />
            <p className="max-w-70 text-[15px] leading-[1.6] text-on-brand-muted">{t.blurb}</p>
          </div>
          <FooterNav title={t.pages} items={pages} />
          <FooterNav title={t.legal} items={legal} />
          <div className="flex flex-col gap-2.5 text-[15px] leading-[1.6]">
            <h2 className={heading}>{t.contact}</h2>
            <span>
              {contact.street}
              <br />
              {contact.postcode} {contact.city[lang]}
            </span>
            <span>{contact.phone}</span>
            <span>{contact.email}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-brand-line pt-6 text-[13px] text-on-brand-muted">
          <span>© {new Date().getFullYear()} Veprim Tigani Physiotherapy · {contact.city[lang]}</span>
          <span>
            {t.craftedBy}{" "}
            <a href="https://sueagency.com/" target="_blank" rel="noopener" className="underline underline-offset-[3px] hover:text-on-brand">
              SueAgency
            </a>
          </span>
          <Link href={`${base}/admin/`} className="flex min-h-11 items-center text-on-brand-muted underline underline-offset-[3px]">
            {t.staff}
          </Link>
        </div>
      </div>
    </footer>
  );
}
