"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { Input } from "@/components/ui/field";
import { api, type BlockedDate } from "@/lib/api";
import { formatShortDate, isDateKey, parseKey } from "@/lib/dates";
import { useAdmin, useAdminLoad } from "../context";
import { ErrorText, Loadable, Panel } from "../parts";
import { HoursEditor } from "./hours-editor";
import { TwoPanelSkeleton } from "../skeletons";

function BlockedDateRow({ blocked: b }: { blocked: BlockedDate }) {
  const { t, lang, changed } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    setBusy(true);
    setFailed(false);
    try {
      await api.removeBlockedDate(b.date);
      changed();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-3 last:border-b-0">
      <span className="flex flex-col">
        <strong>
          {formatShortDate(b.date, lang)} {parseKey(b.date).year}
        </strong>
        <span className="text-sm text-ink-muted">{b.reason}</span>
      </span>
      <Button variant="quiet" size="sm" onClick={remove} disabled={busy}>
        {t.remove}
      </Button>
      {failed ? (
        <div className="basis-full">
          <ErrorText>{t.saveError}</ErrorText>
        </div>
      ) : null}
    </li>
  );
}

function BlockedDates({ blocked }: { blocked: BlockedDate[] }) {
  const { t, lang, changed } = useAdmin();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [dateError, setDateError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function addBlock() {
    if (!isDateKey(date)) return setDateError(true);
    setBusy(true);
    setFailed(false);
    try {
      await api.addBlockedDate({ date, reason: reason.trim() || t.noReason });
      setDate("");
      setReason("");
      changed();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel>
      <h2 className="type-heading-sm">{t.blocked}</h2>
      {blocked.length === 0 ? <p className="text-sm text-ink-muted">{t.noBlocked}</p> : null}
      <ul>
        {blocked.map((b) => (
          <BlockedDateRow key={b.date} blocked={b} />
        ))}
      </ul>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,160px),1fr))] items-start gap-2.5 border-t border-line pt-4">
        <DateInput
          lang={lang}
          aria-label={t.date}
          aria-invalid={dateError || undefined}
          value={date}
          isDisabled={(day) => blocked.some((b) => b.date === day)}
          onChange={(picked) => {
            setDate(picked);
            setDateError(false);
          }}
          labels={{ prev: t.prev, next: t.next, today: t.today, placeholder: t.chooseDate, unavailable: t.closedDay }}
        />
        <Input aria-label={t.reason} placeholder={t.reason} maxLength={120} value={reason} onChange={(e) => setReason(e.target.value)} />
        <Button variant="secondary" size="sm" className="min-h-12" onClick={addBlock} disabled={busy}>
          {t.add}
        </Button>
      </div>
      {dateError ? <ErrorText>{t.eDate}</ErrorText> : null}
      {failed ? <ErrorText>{t.saveError}</ErrorText> : null}
    </Panel>
  );
}

export function HoursSection() {
  const { version } = useAdmin();
  const state = useAdminLoad(() => api.getSchedule(), [version]);

  return (
    <Loadable state={state} skeleton={<TwoPanelSkeleton rows={[7, 3]} />}>
      {(schedule) => (
        <div className="grid animate-rise items-start gap-5 xl:grid-cols-2">
          <HoursEditor initial={schedule.hours} />
          <BlockedDates blocked={schedule.blocked} />
        </div>
      )}
    </Loadable>
  );
}
