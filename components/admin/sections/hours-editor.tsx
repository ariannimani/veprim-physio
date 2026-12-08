"use client";

import { useState } from "react";
import { clearOpeningHours } from "@/components/site/use-opening-hours";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { api } from "@/lib/api";
import type { DayHours } from "@/lib/booking/slots";
import { weekdayNames } from "@/data/dates";
import { cn } from "@/lib/cn";
import { useAdmin } from "../context";
import { Panel } from "../parts";

function TimeInput({ label, disabled, value, onChange }: { label: string; disabled: boolean; value: string; onChange: (value: string) => void }) {
  return <Input type="time" step={1800} aria-label={label} className="min-h-11 w-28 px-2.5 py-2" disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} />;
}

function HoursDayRow({ day, hours: h, onChange }: { day: string; hours: DayHours; onChange: (patch: Partial<DayHours>) => void }) {
  const { t } = useAdmin();
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-b-0">
      <label className="flex min-h-11 min-w-28 flex-1 cursor-pointer items-center gap-2.5 font-semibold">
        <input type="checkbox" className="size-5 accent-action" checked={h.open} onChange={(e) => onChange({ open: e.target.checked })} />
        {day}
      </label>
      <TimeInput label={`${day} ${t.from}`} disabled={!h.open} value={h.from} onChange={(from) => onChange({ from })} />
      <TimeInput label={`${day} ${t.to}`} disabled={!h.open} value={h.to} onChange={(to) => onChange({ to })} />
    </li>
  );
}

export function HoursEditor({ initial }: { initial: DayHours[] }) {
  const { t, lang, changed } = useAdmin();
  const [hours, setHours] = useState(initial);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const update = (index: number, patch: Partial<DayHours>) => {
    setHours(hours.map((h, i) => (i === index ? { ...h, ...patch } : h)));
    setMessage(null);
  };

  async function save() {
    if (hours.some((h) => h.open && h.from >= h.to)) return setMessage({ tone: "error", text: t.eHours });
    setBusy(true);
    try {
      await api.setHours(hours);
      // The public pages in this tab must not keep showing the old hours.
      clearOpeningHours();
      setMessage({ tone: "ok", text: t.hoursSaved });
      changed();
    } catch {
      setMessage({ tone: "error", text: t.saveError });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel>
      <h2 className="type-heading-sm">{t.workHours}</h2>
      <ul>
        {hours.map((h, i) => (
          <HoursDayRow key={weekdayNames[lang][i]} day={weekdayNames[lang][i]} hours={h} onChange={(patch) => update(i, patch)} />
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-4">
        <Button size="sm" onClick={save} disabled={busy}>
          {t.saveHours}
        </Button>
        {message ? (
          <span role={message.tone === "error" ? "alert" : "status"} className={cn("text-sm font-semibold", message.tone === "error" ? "text-danger" : "text-ink-label")}>
            {message.text}
          </span>
        ) : null}
      </div>
    </Panel>
  );
}
