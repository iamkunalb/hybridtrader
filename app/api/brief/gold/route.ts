import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.OPENAI_MODEL ?? "gpt-5-mini";


export async function GET() {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { ok: false, error: "Missing OPENAI_API_KEY in environment." },
        { status: 500 }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    /**
     * MARKET SNAPSHOT
     * Replace this with real data later (TradingView / OANDA / Polygon etc.)
     */
    const market = {
      symbol: "XAUUSD",
      price: 4608.0,
      vwap: 4602.3,
      pdHigh: 4625.1,
      pdLow: 4581.0,
      asiaHigh: 4621.0,
      asiaLow: 4590.9,
      trend: "down",
    };

    /**
     * OPTIONAL: pull red-flag events
     * Safe to fail – brief still works without it
     */
    let events: any[] = [];
    try {
      const res = await fetch("http://127.0.0.1:3000/api/us-redflags", {
        cache: "no-store",
      });
      const json = await res.json();
      if (json?.ok) events = json.redFlags ?? [];
    } catch {
      events = [];
    }

    const todayEvents = events.slice(0, 8);

    /**
     * STRUCTURED OUTPUT SCHEMA
     */
    const schema = {
      name: "GoldBrief",
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          headline: {
            type: "string",
            description: "ONE short sentence (<=140 chars). Trader style.",
          },
          bias: { type: "string", enum: ["Bullish", "Bearish", "Neutral"] },
          confidence: { type: "integer", minimum: 0, maximum: 100 },
          regime: { type: "string", enum: ["Trend", "Range", "EventRisk"] },
          reason: { type: "string" },
          keyDrivers: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                driver: { type: "string" },
                direction: {
                  type: "string",
                  enum: ["SupportsLongs", "SupportsShorts", "Mixed"],
                },
                note: { type: "string" },
              },
              required: ["driver", "direction", "note"],
            },
          },
          levels: {
            type: "object",
            additionalProperties: false,
            properties: {
              retestLevel: { type: "number" },
              invalidation: { type: "number" },
              targets: { type: "array", items: { type: "number" } },
            },
            required: ["retestLevel", "invalidation", "targets"],
          },
          tradePlan: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string" },
              instruction: { type: "string" },
              entryTrigger: { type: "string" },
              noTradeIf: { type: "array", items: { type: "string" } },
            },
            required: ["title", "instruction", "entryTrigger", "noTradeIf"],
          },
        },
        required: [
          "headline",
          "bias",
          "confidence",
          "regime",
          "reason",
          "keyDrivers",
          "levels",
          "tradePlan",
        ],
      },
    } as const;

    /**
     * PROMPT
     */
    const prompt = `
You are a professional day-trading assistant for GOLD (XAUUSD).

GOAL:
- Provide a realistic intraday bias
- Generate ONE short headline for a dashboard
- Provide a precise, rule-based trade plan with levels

RULES:
- Do NOT promise high prediction accuracy
- Confidence must reflect alignment + event risk
- If high-impact macro is near → regime = EventRisk and lower confidence
- Use VWAP, PDH/PDL, and round numbers for levels
- Instruction must be actionable (e.g. "Wait for retest at 2040...")

MARKET SNAPSHOT:
${JSON.stringify(market, null, 2)}

HIGH-IMPACT USD EVENTS:
${JSON.stringify(todayEvents, null, 2)}
`;

    /**
     * OPENAI CALL (with fallback)
     */
    let brief: any;

    try {
      const resp = await client.responses.create({
        model: MODEL,
        input: prompt,
        text: {
          format: {
            type: "json_schema",
            name: schema.name,
            schema: schema.schema,
            strict: true,
          },
        },
      });

      const output = resp.output_text?.trim();
      if (!output) throw new Error("Empty model output");

      brief = JSON.parse(output);
    } catch (e: any) {
      // Graceful fallback so UI never breaks
      brief = {
        headline: "Gold in wait-and-see mode near VWAP as traders watch macro risk.",
        bias: "Neutral",
        confidence: 0,
        regime: "EventRisk",
        reason: "AI unavailable or quota exceeded. Showing fallback state.",
        keyDrivers: [],
        levels: {
          retestLevel: market.vwap,
          invalidation: market.vwap - 6,
          targets: [market.vwap + 6],
        },
        tradePlan: {
          title: "No AI trade plan",
          instruction:
            "AI service unavailable. Do not take trades based on this panel.",
          entryTrigger: "N/A",
          noTradeIf: ["AI unavailable"],
        },
      };
    }

    return NextResponse.json({
      ok: true,
      market,
      events: todayEvents,
      brief,
    });
  } catch (e: any) {
    return NextResponse.json(
      {
        ok: false,
        error: "Brief route failed",
        details: e?.message ?? String(e),
      },
      { status: 500 }
    );
  }
}
