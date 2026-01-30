import { NextResponse } from "next/server";
import { XMLParser } from "fast-xml-parser";

import { DateTime } from "luxon";

function convertToAucklandTime(date?: string, time?: string) {
    if (!date || !time) return { nzDate: date, nzTime: time };
  
    // FF format usually: MM-DD-YYYY and times like "2:30am", "All Day", "Tentative"
    const cleanTime = time.toLowerCase();
  
    if (
      cleanTime.includes("all") ||
      cleanTime.includes("tentative") ||
      cleanTime.includes("day")
    ) {
      return {
        nzDate: date,
        nzTime: time,
      };
    }
  
    const dt = DateTime.fromFormat(
      `${date} ${cleanTime}`,
      "MM-dd-yyyy h:mma",
      { zone: "America/New_York" }
    );
  
    if (!dt.isValid) {
      return {
        nzDate: date,
        nzTime: time,
      };
    }
  
    const nz = dt.setZone("Pacific/Auckland");
  
    return {
      nzDate: nz.toFormat("ccc dd LLL"),
      nzTime: nz.toFormat("h:mma"),
    };
  }
  


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FF_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.xml";

// Simple in-memory cache (good enough for MVP/dev)
let CACHE: {
  ts: number;
  payload: any;
} | null = null;

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function normalizeImpact(x: unknown) {
  const s = String(x ?? "").toLowerCase();
  if (s.includes("high")) return "High";
  if (s.includes("medium")) return "Medium";
  if (s.includes("low")) return "Low";
  return String(x ?? "");
}

function parseRedFlags(xmlText: string) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    trimValues: true,
  });

  const parsed = parser.parse(xmlText);
  const eventsRaw = parsed?.weeklyevents?.event ?? [];
  const eventsArr = Array.isArray(eventsRaw) ? eventsRaw : [eventsRaw];

  // NOTE: FF XML often uses <country>USD</country> for currency code
  const redFlags = eventsArr
    .map((e: any) => {
      const ccy = String(e?.currency ?? e?.ccy ?? e?.country ?? "").toUpperCase();
      const { nzDate, nzTime } = convertToAucklandTime(e?.date, e?.time);

        return {
        title: e?.title,
        currency: ccy,
        impact: normalizeImpact(e?.impact),

        // AUCKLAND TIME
        date: nzDate,
        time: nzTime,

        forecast: e?.forecast,
        previous: e?.previous,
        actual: e?.actual,
        };

    })
    .filter((e: any) => e.currency === "USD")
    .filter((e: any) => String(e.impact).toLowerCase() === "high");

  return redFlags;
}

async function fetchFF() {
  const res = await fetch(FF_URL, {
    cache: "no-store",
    headers: {
      Accept: "application/xml,text/xml,*/*",
      // keep it simple; user-agent sometimes helps, sometimes not
      "User-Agent": "Mozilla/5.0",
    },
  });

  return res;
}

export async function GET() {
  const now = Date.now();

  // Serve fresh-enough cache immediately
  if (CACHE && now - CACHE.ts < CACHE_TTL_MS) {
    return NextResponse.json({ ...CACHE.payload, cached: true });
  }

  try {
    const res = await fetchFF();

    // If rate limited: return stale cache if available, else return a helpful error
    if (res.status === 429) {
      if (CACHE) {
        return NextResponse.json({
          ...CACHE.payload,
          cached: true,
          stale: true,
          warning: "ForexFactory rate-limited (429). Served cached data.",
        });
      }
      return NextResponse.json(
        {
          ok: false,
          error: "Rate limited by ForexFactory (429). Try again in a few minutes.",
          status: 429,
          source: "ForexFactory weekly calendar XML (CDN)",
        },
        { status: 429 }
      );
    }

    if (!res.ok) {
      // Any other failure: fall back to cache if we have it
      if (CACHE) {
        return NextResponse.json({
          ...CACHE.payload,
          cached: true,
          stale: true,
          warning: `ForexFactory fetch failed (${res.status}). Served cached data.`,
        });
      }
      return NextResponse.json(
        {
          ok: false,
          error: `Fetch failed ${res.status} ${res.statusText}`,
          status: res.status,
          source: "ForexFactory weekly calendar XML (CDN)",
        },
        { status: 502 }
      );
    }

    const xmlText = await res.text();
    const redFlags = parseRedFlags(xmlText);

    const payload = {
      ok: true,
      count: redFlags.length,
      redFlags,
      asOf: new Date().toISOString(),
      source: "ForexFactory weekly calendar XML (CDN)",
    };

    CACHE = { ts: now, payload };
    return NextResponse.json({ ...payload, cached: false });
  } catch (e: any) {
    // Hard error: still fall back to cache if possible
    if (CACHE) {
      return NextResponse.json({
        ...CACHE.payload,
        cached: true,
        stale: true,
        warning: `Fetch/parse error. Served cached data. (${e?.message ?? String(e)})`,
      });
    }
    return NextResponse.json(
      { ok: false, error: "Unhandled error", details: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}
