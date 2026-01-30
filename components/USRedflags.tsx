"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/bits";

type RedFlag = {
  title?: string;
  currency?: string;
  impact?: string;
  date?: string;
  time?: string;
  forecast?: string;
  previous?: string;
  actual?: string;
  country?: string;
};

export default function USRedFlags() {
  const [data, setData] = useState<{ ok: boolean; redFlags?: RedFlag[]; error?: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/us-redflags?daysAhead=14", { cache: "no-store" });

        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (e: any) {
        if (!cancelled) setData({ ok: false, error: e?.message ?? "Failed" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card
      title="USA Red Flags (High-Impact USD)"
      right={<Tag tone="bear">Red Flag</Tag>}
    >
      {!data && <div className="muted">Loading…</div>}

      {data && !data.ok && (
        <div className="muted">
          Couldn’t load ForexFactory data. {data.error ? `(${data.error})` : ""}
        </div>
      )}

      {data && data.ok && (data.redFlags?.length ?? 0) === 0 && (
        <div className="muted">No high-impact USD events found for this week.</div>
      )}

      {data && data.ok && (data.redFlags?.length ?? 0) > 0 && (
        <div className="stack">
          {data.redFlags!.map((e, idx) => (
            <div key={`${e.title}-${idx}`} className="newsItem">
              <div className="newsTop">
                <Tag tone="bear">High</Tag>
                <Tag tone="neutral">{(e.currency ?? "USD").toUpperCase()}</Tag>
                <span className="spacer" />
                <span className="muted">{[e.date, e.time].filter(Boolean).join(" ")}</span>
              </div>

              <div className="newsTitle">{e.title ?? "Event"}</div>

              <div className="row" style={{ marginTop: 8, flexWrap: "wrap" }}>
                {e.actual && <span className="muted">Actual: {e.actual}</span>}
                {e.forecast && <span className="muted">Forecast: {e.forecast}</span>}
                {e.previous && <span className="muted">Prev: {e.previous}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
