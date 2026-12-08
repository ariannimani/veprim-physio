"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { api, type BlockedDate } from "@/lib/api";
import { formatShortDate, isDateKey, parseKey } from "@/lib/dates";
import { useLoad } from "@/hooks/use-load";
import { useAdmin } from "../context";
import { ErrorText, Loadable, Panel } from "../parts";
import { HoursEditor } from "./hours-editor";

function BlockedDateRow({ blocked: b }: { blocked: BlockedDate }) {
  const { t, lang, changed } = useAdmin();
  return (
    <li className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0">
      <span className="flex flex-col">
        <strong>
          {formatShortDate(b.date, lang)} {parseKey(b.date).year}
        </strong>
        <span className="text-sm text-ink-muted">{b.reason}</span>
      </span>
      <Button
        variant="quiet"
        size="sm"
        onClick={async () => {
          await api.removeBlockedDate(b.date);
          changed();
        }}
      >
        {t.remove}
      </Button>
    </li>
  );
}

function BlockedDates({ blocked }: { blocked: BlockedDate[] }) {
  const { t, changed } = useAdmin();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [dateError, setDateError] = useState(false);

  async function addBlock() {
    if (!isDateKey(date)) return setDateError(true);
    await api.addBlockedDate({ date, reason: reason.trim() || t.noReason });
    setDate("");
    setReason("");
    changed();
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
        <Input
          type="date"
          aria-label={t.date}
          aria-invalid={dateError || undefined}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setDateError(false);
          }}
        />
        <Input aria-label={t.reason} placeholder={t.reason} maxLength={120} value={reason} onChange={(e) => setReason(e.target.value)} />
        <Button variant="secondary" size="sm" className="min-h-12" onClick={addBlock}>
          {t.add}
        </Button>
      </div>
      {dateError ? <ErrorText>{t.eDate}</ErrorText> : null}
    </Panel>
  );
}

export function HoursSection() {
  const { version } = useAdmin();
  const state = useLoad(() => api.getSchedule(), [version]);

  return (
    <Loadable state={state}>
      {(schedule) => (
        <div className="grid animate-rise items-start gap-5 xl:grid-cols-2">
          <HoursEditor initial={schedule.hours} />
          <BlockedDates blocked={schedule.blocked} />
        </div>
      )}
    </Loadable>
  );
}
