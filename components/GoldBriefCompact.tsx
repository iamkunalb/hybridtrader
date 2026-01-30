"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Tag, Progress } from "@/components/ui/bits";

type Brief = {
  headline: string;
  bias: "Bullish" | "Bearish" | "Neutral";
  confidence: number;
  regime: "Trend" | "Range" | "EventRisk";
};

function tone(bias: Brief["bias"]) {
  if (bias === "Bullish") return "bull";
  if (bias === "Bearish") return "bear";
  return "neutral";
}

export default function GoldBriefCompact() {
  const [brief, setBrief] = useState<Brief | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const res = await fetch("/api/brief/gold", { cache: "no-store" });
        const text = await res.text();
        const json = text ? JSON.parse(text) : null;
        if (!res.ok || !json?.ok) throw new Error(json?.error ?? `Request failed (${res.status})`);

        if (!cancel) setBrief(json.brief as Brief);
      } catch (e: any) {
        if (!cancel) setErr(e?.message ?? "Failed");
      }
    })();

    return () => {
      cancel = true;
    };
  }, []);

  return (
    <Card
      title="Gold (XAUUSD) — Brief"
      right={
        brief ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Tag tone={tone(brief.bias) as any}>{brief.bias}</Tag>
            <span className="muted">{brief.confidence}%</span>
          </div>
        ) : (
          <Tag tone="neutral">{err ? "Error" : "Loading"}</Tag>
        )
      }
    >
      {err && <div className="muted">{err}</div>}

      {!err && !brief && <div className="muted">Fetching today’s one-line brief…</div>}

      {brief && (
        <>
          <div className="row">
            <Tag tone={brief.regime === "EventRisk" ? "bear" : "neutral"}>{brief.regime}</Tag>
            <div className="spacer" />
            <Link className="btn solid" href="/brief/gold" style={{ textDecoration: "none" }}>
              View full brief →
            </Link>
          </div>

          <Progress value={brief.confidence} />

          <div className="bodyText">{brief.headline}</div>
        </>
      )}
    </Card>
  );
}
