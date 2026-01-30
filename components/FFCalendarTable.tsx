"use client";

import { useEffect, useMemo, useState } from "react";

type Impact = "High" | "Medium" | "Low" | "Holiday" | "Unknown";

type Row = {
  date?: string;    // e.g. "01-20-2026"
  time?: string;    // e.g. "2:30am" or "All Day"
  currency?: string; // "USD"
  impact?: string;  // "High"
  title?: string;
  actual?: string;
  forecast?: string;
  previous?: string;
};

function impactNorm(x?: string): Impact {
  const s = (x ?? "").toLowerCase();
  if (s.includes("high")) return "High";
  if (s.includes("medium")) return "Medium";
  if (s.includes("low")) return "Low";
  if (s.includes("holiday")) return "Holiday";
  return "Unknown";
}

function ImpactCell({ impact }: { impact: Impact }) {
  const cls =
    impact === "High" ? "high" : impact === "Medium" ? "med" : impact === "Low" ? "low" : "hol";
  const label =
    impact === "High" ? "High" : impact === "Medium" ? "Med" : impact === "Low" ? "Low" : "—";

  // Show 3 pips like FF vibe
  const pipCount = impact === "High" ? 3 : impact === "Medium" ? 2 : impact === "Low" ? 1 : 0;

  return (
    <div className="impactPips">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`pip ${i < pipCount ? cls : ""}`} />
      ))}
      <span className="pipLabel">{label}</span>
    </div>
  );
}

function dayKey(row: Row) {
  // fallback grouping if date missing
  return row.date ?? "Unknown date";
}

function formatDayHeader(dateStr: string) {
  // Keep it simple; your feed uses MM-DD-YYYY often
  // We'll display as-is unless you want prettier later.
  return dateStr;
}

export default function FFCalendarTable({
  endpoint = "/api/us-redflags",
}: {
  endpoint?: string;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // filters
  const [q, setQ] = useState("");
  const [impactFilter, setImpactFilter] = useState<"All" | "High" | "Medium" | "Low">("High");
  const [ccy, setCcy] = useState("USD");

  useEffect(() => {
    let cancel = false;

    (async () => {
      setLoading(true);
      setErr(null);
      try {
        // You can later create a dedicated /api/calendar route.
        // For now this reads from your red flags endpoint.
        const res = await fetch(endpoint, { cache: "no-store" });
        const json = await res.json();

        if (!res.ok || !json?.ok) {
          throw new Error(json?.error ?? `Request failed (${res.status})`);
        }

        const list: Row[] = (json.redFlags ?? []).map((e: any) => ({
          date: e.date,
          time: e.time,
          currency: e.currency,
          impact: e.impact,
          title: e.title,
          actual: e.actual,
          forecast: e.forecast,
          previous: e.previous,
        }));

        if (!cancel) setRows(list);
      } catch (e: any) {
        if (!cancel) setErr(e?.message ?? "Failed");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();

    return () => {
      cancel = true;
    };
  }, [endpoint]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();

    return rows
      .filter((r) => (ccy ? (r.currency ?? "").toUpperCase() === ccy : true))
      .filter((r) => {
        const imp = impactNorm(r.impact);
        if (impactFilter === "All") return true;
        return imp === impactFilter;
      })
      .filter((r) => {
        if (!qq) return true;
        return (
          (r.title ?? "").toLowerCase().includes(qq) ||
          (r.currency ?? "").toLowerCase().includes(qq)
        );
      });
  }, [rows, q, impactFilter, ccy]);

  const grouped = useMemo(() => {
    const m = new Map<string, Row[]>();
    for (const r of filtered) {
      const k = dayKey(r);
      const arr = m.get(k) ?? [];
      arr.push(r);
      m.set(k, arr);
    }
    return Array.from(m.entries());
  }, [filtered]);

  return (
    <div className="calendarWrap">
      <div className="calendarTopbar">
        <div className="calendarTitle">USA Red Flag Calendar (NZDT)</div>

        <div className="calendarActions">
          <input
            className="smallInput"
            placeholder="Search events…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="smallSelect"
            value={impactFilter}
            onChange={(e) => setImpactFilter(e.target.value as any)}
          >
            <option value="High">High only</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
            <option value="All">All</option>
          </select>

          <select className="smallSelect" value={ccy} onChange={(e) => setCcy(e.target.value)}>
            <option value="USD">USD</option>
            <option value="">Any</option>
          </select>
        </div>
      </div>

      {loading && <div style={{ padding: 12 }} className="muted">Loading…</div>}
      {err && (
        <div style={{ padding: 12 }} className="muted">
          Couldn’t load events. {err}
        </div>
      )}

      {!loading && !err && (
        <div style={{ maxHeight: 520, overflow: "auto" }}>
          <table className="calendarTable">
            <thead className="calendarThead">
              <tr>
                <th style={{ width: 110 }}>Time</th>
                <th style={{ width: 90 }}>Currency</th>
                <th style={{ width: 110 }}>Impact</th>
                <th>Event</th>
                <th style={{ width: 120, textAlign: "right" }}>Actual</th>
                <th style={{ width: 120, textAlign: "right" }}>Forecast</th>
                <th style={{ width: 120, textAlign: "right" }}>Previous</th>
              </tr>
            </thead>

            <tbody className="calendarTbody">
              {grouped.length === 0 && (
                <tr>
                  <td colSpan={7} className="muted" style={{ padding: 14 }}>
                    No events match these filters.
                  </td>
                </tr>
              )}

              {grouped.map(([day, items]) => (
                <FragmentRows key={day} day={day} items={items} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FragmentRows({ day, items }: { day: string; items: Row[] }) {
  // Sort by time string (basic). We can improve later if you want timezone-aware sorting.
  const sorted = [...items].sort((a, b) => String(a.time ?? "").localeCompare(String(b.time ?? "")));

  return (
    <>
      <tr className="dayRow">
        <td colSpan={7}>{formatDayHeader(day)}</td>
      </tr>

      {sorted.map((r, i) => {
        const imp = impactNorm(r.impact);
        return (
          <tr key={`${day}-${r.title}-${i}`} className="calendarRow">
            <td className="cellTime">{r.time ?? "—"}</td>
            <td className="cellCcy">{(r.currency ?? "—").toUpperCase()}</td>
            <td className="cellImpact">
              <ImpactCell impact={imp} />
            </td>
            <td className="cellEvent">{r.title ?? "—"}</td>
            <td className="cellNums">{r.actual ?? "—"}</td>
            <td className="cellNums">{r.forecast ?? "—"}</td>
            <td className="cellNums">{r.previous ?? "—"}</td>
          </tr>
        );
      })}
    </>
  );
}
