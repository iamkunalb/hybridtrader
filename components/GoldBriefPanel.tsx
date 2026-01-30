
"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Progress, Tag } from "@/components/ui/bits";

type BriefResponse = {
  ok: boolean;
  market?: {
    symbol: string;
    price: number;
    vwap: number;
    pdHigh: number;
    pdLow: number;
  };
  brief?: {
    bias: "Bullish" | "Bearish" | "Neutral";
    confidence: number;
    reason: string;
    regime: "Trend" | "Range" | "EventRisk";
    keyDrivers: { driver: string; direction: "SupportsLongs" | "SupportsShorts" | "Mixed"; note: string }[];
    levels: { retestLevel: number; invalidation: number; targets: number[] };
    tradePlan: { title: string; instruction: string; entryTrigger: string; noTradeIf: string[] };
  };
  events?: any[];
};

function toneFromBias(bias?: string) {
  if (bias === "Bullish") return "bull";
  if (bias === "Bearish") return "bear";
  return "neutral";
}

export default function GoldBriefPanel() {
  const [data, setData] = useState<BriefResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErr(null);
  
    try {
      const res = await fetch("/api/brief/gold", { cache: "no-store" });
  
      // Read as text first so we can debug non-JSON (HTML error pages etc.)
      const text = await res.text();
  
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        // Not JSON
        throw new Error(`API returned non-JSON (status ${res.status}). First 200 chars:\n${text.slice(0, 200)}`);
      }
  
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error ?? `Request failed (${res.status})`);
      }
  
      setData(json);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  }
  

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <Card title="Gold Brief (XAUUSD)" right={<Tag tone="neutral">Loading</Tag>}>
        <div className="muted">Fetching today’s brief…</div>
      </Card>
    );
  }

  if (err || !data?.brief) {
    return (
      <Card title="Gold Brief (XAUUSD)" right={<Tag tone="bear">Error</Tag>}>
        <div className="muted">Couldn’t load brief. {err ?? ""}</div>
        <div className="row">
          <button className="btn solid" onClick={load}>Retry</button>
        </div>
      </Card>
    );
  }

  const b = data.brief;
  const m = data.market;

  return (
    <div className="stack">
      {/* Summary Card */}
      <Card
        title={`Gold Brief (${m?.symbol ?? "XAUUSD"})`}
        right={
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Tag tone={toneFromBias(b.bias) as any}>{b.bias}</Tag>
            <Tag tone={b.regime === "EventRisk" ? "bear" : "neutral"}>{b.regime}</Tag>
            <span className="muted">{b.confidence}%</span>
          </div>
        }
      >
        <div className="row">
          <div className="muted">Confidence</div>
          <div className="spacer" />
          {m?.price != null && <div className="muted">Price: {m.price.toFixed(2)}</div>}
        </div>

        <Progress value={b.confidence} />

        <div className="bodyText">{b.reason}</div>

        {m && (
          <div className="row" style={{ flexWrap: "wrap" }}>
            <span className="pillTiny">VWAP {m.vwap.toFixed(2)}</span>
            <span className="pillTiny">PDH {m.pdHigh.toFixed(2)}</span>
            <span className="pillTiny">PDL {m.pdLow.toFixed(2)}</span>
          </div>
        )}
      </Card>

      {/* Drivers */}
      <Card title="Key Drivers">
        <div className="stack">
          {b.keyDrivers.map((d) => (
            <div key={d.driver} className="watchRow" style={{ alignItems: "flex-start" }}>
              <div>
                <div style={{ fontWeight: 800 }}>{d.driver}</div>
                <div className="muted" style={{ marginTop: 4, lineHeight: 1.4 }}>{d.note}</div>
              </div>
              <Tag tone={d.direction === "SupportsLongs" ? "bull" : d.direction === "SupportsShorts" ? "bear" : "neutral"}>
                {d.direction === "SupportsLongs" ? "Longs" : d.direction === "SupportsShorts" ? "Shorts" : "Mixed"}
              </Tag>
            </div>
          ))}
        </div>
      </Card>

      {/* Levels + Plan */}
      <section className="gridBottom" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 0 }}>
        <Card title="Levels">
          <div className="stack">
            <div className="watchRow">
              <span className="watchSym">Retest level</span>
              <span className="tickerVal">{b.levels.retestLevel.toFixed(2)}</span>
            </div>
            <div className="watchRow">
              <span className="watchSym">Invalidation</span>
              <span className="tickerVal">{b.levels.invalidation.toFixed(2)}</span>
            </div>
            <div className="watchRow">
              <span className="watchSym">Targets</span>
              <span className="muted">{b.levels.targets.map((x) => x.toFixed(2)).join(", ")}</span>
            </div>
          </div>
        </Card>

        <Card title={b.tradePlan.title} right={<Tag tone={toneFromBias(b.bias) as any}>{b.bias}</Tag>}>
          <div className="bodyText">{b.tradePlan.instruction}</div>
          <div className="muted" style={{ marginTop: 8 }}>
            <strong>Trigger:</strong> {b.tradePlan.entryTrigger}
          </div>
          <div className="muted" style={{ marginTop: 8 }}>
            <strong>No trade if:</strong>
            <ul style={{ margin: "6px 0 0 18px" }}>
              {b.tradePlan.noTradeIf.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>

          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={load}>Refresh</button>
            <button
              className="btn solid"
              onClick={() => navigator.clipboard.writeText(b.tradePlan.instruction)}
            >
              Copy plan
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}
