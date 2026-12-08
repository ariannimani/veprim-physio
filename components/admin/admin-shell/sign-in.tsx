"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Logo } from "@/components/ui/logo";
import { Notice } from "@/components/ui/notice";
import { api } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import { isEmail, isPassword } from "@/lib/validation";
import type { AdminCopy } from "@/data/admin";

export function SignIn({ lang, t, onSignedIn }: { lang: Locale; t: AdminCopy; onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    setFailed(false);
    if (!isEmail(email) || !isPassword(password)) return;
    setBusy(true);
    try {
      await api.signIn(email, password);
      onSignedIn();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <form onSubmit={submit} noValidate className="flex w-full max-w-110 animate-rise flex-col gap-5 rounded-lg border border-line bg-surface p-7 shadow-card sm:p-10">
        <Logo />
        <div className="flex flex-col gap-2">
          <h1 className="type-heading-md">{t.loginTitle}</h1>
          <p className="type-small text-ink-muted">{t.loginSub}</p>
        </div>
        <Field label="Email" error={tried && !isEmail(email) ? t.eEmail : undefined}>
          {(ids) => <Input {...ids} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label={t.password} error={tried && !isPassword(password) ? t.ePassword : undefined}>
          {(ids) => <Input {...ids} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        {failed ? <Notice tone="error">{t.eLogin}</Notice> : null}
        <Button type="submit" disabled={busy}>
          {busy ? <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
          {busy ? t.signingIn : t.signIn}
        </Button>
        {api.mode === "demo" ? <Notice tone="demo">{t.loginDemo}</Notice> : null}
        <Link href={`/${lang}/`} className="text-sm font-semibold text-brand underline underline-offset-4">
          ← {t.toSite}
        </Link>
      </form>
    </main>
  );
}
