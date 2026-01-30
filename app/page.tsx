import { Shell } from "@/components/ui/shell";
import { Sidebar } from "@/components/ui/sidebar";
import { Topbar } from "@/components/ui/topbar";
import { Card } from "@/components/ui/Card";
import { Button, Progress, Tag } from "@/components/ui/bits";
import USRedFlags from "@/components/USRedflags";
import GoldBriefCompact from "@/components/GoldBriefCompact";


export default function Page() {
  return (
    <Shell>
      <Sidebar activeHref="/" />

      <main className="main">
        <Topbar
          right={
            <>
              {/* <div className="searchPill">EURUSD technicals</div> */}
              {/* <div className="iconPill">⚙</div> */}
              {/* <div className="iconPill">🔔</div> */}
              <div className="avatar">K</div>
            </>
          }
        />

        <section className="gridTop">
          {/* <Card
            title="GC (Gold)"
            right={
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Tag tone="neutral">Neutral</Tag>
                <span className="muted">60%</span>
              </div>
            }
          >
            <div className="row">
              <div className="muted">Confidence</div>
              <div className="spacer" />
              <div className="muted">Last update: 60m ago</div>
            </div>
            <Progress value={60} />
            <div className="delta">↗ +0.15%</div>
          </Card> */}
            <GoldBriefCompact />

          <Card 
            title="SIL (Silver)"
            right={
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Tag tone="bull">Bullish</Tag>
                <span className="muted">70%</span>
              </div>
            }
          >
            <div className="row">
              <div className="muted">Confidence</div>
              <div className="spacer" />
              <div className="muted">Last update: 30m ago</div>
            </div>
            <Progress value={70} />
            <p className="bodyText">
              EURGBP is drifting higher as sterling softens on UK growth concerns, while the euro benefits from steadier macro.
            </p>
            <div className="delta">↗ +0.24%</div>
          </Card>

          <Card 
            title="NQ (Nasdaq)"
            right={
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Tag tone="bull">Bullish</Tag>
                <span className="muted">70%</span>
              </div>
            }
          >
            <div className="row">
              <div className="muted">Confidence</div>
              <div className="spacer" />
              <div className="muted">Last update: 30m ago</div>
            </div>
            <Progress value={70} />
            <p className="bodyText">
              EURGBP is drifting higher as sterling softens on UK growth concerns, while the euro benefits from steadier macro.
            </p>
            <div className="delta">↗ +0.24%</div>
          </Card>

          <Card 
            title="ES (S&P 500)"
            right={
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Tag tone="bull">Bullish</Tag>
                <span className="muted">70%</span>
              </div>
            }
          >
            <div className="row">
              <div className="muted">Confidence</div>
              <div className="spacer" />
              <div className="muted">Last update: 30m ago</div>
            </div>
            <Progress value={70} />
            <p className="bodyText">
              EURGBP is drifting higher as sterling softens on UK growth concerns, while the euro benefits from steadier macro.
            </p>
            <div className="delta">↗ +0.24%</div>
          </Card>

          {/* <Card title="Watchlist" right={<Tag tone="neutral">Live</Tag>}>
            <div className="stack">
              {["US100", "XAUUSD", "EURUSD", "GBPUSD", "US30"].map((x) => (
                <div key={x} className="watchRow">
                  <span className="watchSym">{x}</span>
                  <span className="muted">—</span>
                </div>
              ))}
            </div>
          </Card> */}
        </section>

        {/* <section className="tickerStrip">
          {[
            { k: "US30", v: "48205.0", d: "+0.00%" },
            { k: "USDJPY", v: "154.76", d: "+0.00%" },
            { k: "EURUSD", v: "1.1174", d: "+0.00%" },
            { k: "EURJPY", v: "182.22", d: "+0.00%" },
            { k: "GBPUSD", v: "1.28", d: "+0.00%" },
          ].map((x) => (
            <div key={x.k} className="tickerItem">
              <div className="tickerKey">{x.k}</div>
              <div className="tickerVal">{x.v}</div>
              <div className="tickerDelta">{x.d}</div>
            </div>
          ))}
        </section> */}

        {/* <section style={{ marginTop: 12 }}>
          <USRedFlags />
        </section> */}


        {/* <section className="gridBottom">

          <Card
            title="Flash News"
            right={
              <span className="link" style={{ cursor: "not-allowed", opacity: 0.7 }}>
                View All →
              </span>

            }
          >
            <div className="stack">
              <div className="newsItem">
                <div className="newsTop">
                  <Tag tone="bear">Negative</Tag>
                  <Tag tone="neutral">Impact</Tag>
                </div>
                <div className="newsTitle">Pound to Dollar Rate Slips on U.S. Jobs Beat</div>
                <div className="muted">poundsterlinglive</div>
              </div>

              <div className="newsItem">
                <div className="newsTop">
                  <Tag tone="bull">Positive</Tag>
                  <Tag tone="neutral">Impact</Tag>
                </div>
                <div className="newsTitle">Pound to Euro Rate Crosses 1.14 on PMI Beat</div>
                <div className="muted">poundsterlinglive</div>
              </div>
            </div>
          </Card>

          <Card title="For You" right={<div className="pillSmall">3 updates</div>}>
            <div className="stack">
              {[
                { t: "US100 bias updated: BULLISH (MEDIUM)", b: "Nasdaq remains in an uptrend with AI leadership intact." },
                { t: "XAUUSD bias updated: BULLISH (HIGH)", b: "Gold holding near key region; dips viewed as corrective." },
                { t: "EURUSD bias updated: BULLISH (HIGH)", b: "Euro grinding higher as USD softens; watch yields." },
              ].map((x) => (
                <div key={x.t} className="briefItem">
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span className="pillTiny">Today</span>
                    <span style={{ fontWeight: 800, fontSize: 12.5 }}>{x.t}</span>
                  </div>
                  <div className="muted" style={{ marginTop: 8, lineHeight: 1.4 }}>
                    {x.b}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Market & X Feed" right={<Tag tone="neutral">Live</Tag>}>
            <div className="row">
              <div className="statusDot" />
              <div className="muted">Market Open</div>
              <div className="spacer" />
              <div className="muted">Close in 3h 52m</div>
            </div>

            <div className="stack">
              {["washingtonpost", "wsj", "BBCWorld"].map((x) => (
                <div key={x} className="tweet">
                  <div className="row">
                    <div className="iconPill" style={{ width: 34, height: 34, borderRadius: 12 }}>
                      {x[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 12 }}>{x}</div>
                      <div className="muted">20m ago</div>
                    </div>
                  </div>
                  <div className="muted" style={{ marginTop: 8 }}>
                    Latest notification headline placeholder, like the screenshot.
                  </div>
                </div>
              ))}
            </div>

            <div className="row">
              <Button>Connect X</Button>
              <Button variant="solid">Alerts</Button>
            </div>
          </Card>
        </section> */}
      </main>
    </Shell>
  );
}
