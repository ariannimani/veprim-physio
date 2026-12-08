"use client";

import { Badge } from "@/components/ui/badge";
import { api, type AuditEntry, type IntegrationStatus } from "@/lib/api";
import { useLoad } from "@/hooks/use-load";
import { useAdmin } from "../context";
import { Loadable, Panel } from "../parts";

function IntegrationRow({ integration: item }: { integration: IntegrationStatus }) {
  const { t } = useAdmin();
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-3.5 last:border-b-0">
      <span className="flex flex-col gap-0.5">
        <strong>{t.integ[item.id][0]}</strong>
        <span className="text-sm text-ink-muted">{t.integ[item.id][1]}</span>
      </span>
      <Badge tone={item.state === "connected" ? "confirmed" : item.state === "mock" ? "pending" : "neutral"}>{t.integState[item.state]}</Badge>
    </li>
  );
}

function AuditRow({ entry }: { entry: AuditEntry }) {
  const { lang } = useAdmin();
  return (
    <li className="flex gap-4 border-b border-line py-2.5 text-sm last:border-b-0">
      <time dateTime={entry.at} className="flex-none text-ink-muted tabular-nums">
        {new Date(entry.at).toLocaleString(lang === "sq" ? "sq-AL" : "en-GB", { timeZone: "Europe/Belgrade", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
      </time>
      <span>{entry.text[lang]}</span>
    </li>
  );
}

export function SystemSection() {
  const { t, version } = useAdmin();
  const state = useLoad(async () => ({ integrations: await api.listIntegrations(), audit: await api.listAudit() }), [version]);

  return (
    <Loadable state={state}>
      {({ integrations, audit }) => (
        <div className="grid animate-rise items-start gap-5 xl:grid-cols-2">
          <Panel>
            <h2 className="type-heading-sm">{t.integrations}</h2>
            <ul>
              {integrations.map((item) => (
                <IntegrationRow key={item.id} integration={item} />
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="type-heading-sm">{t.audit}</h2>
            {audit.length === 0 ? <p className="text-sm text-ink-muted">{t.noAudit}</p> : null}
            <ol className="max-h-120 overflow-y-auto">
              {audit.map((entry, i) => (
                <AuditRow key={`${entry.at}-${i}`} entry={entry} />
              ))}
            </ol>
          </Panel>
        </div>
      )}
    </Loadable>
  );
}
