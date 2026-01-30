import { Shell } from "@/components/ui/shell";
import { Sidebar } from "@/components/ui/sidebar";
import { Topbar } from "@/components/ui/topbar";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/bits";
import USRedFlags from "@/components/USRedflags";

import FFCalendarTable from "@/components/FFCalendarTable";

export default function NewsPage() {
  return (
    <Shell>
      <Sidebar activeHref="/news" />

      <main className="main">
        <Topbar
          right={
            <>
              {/* <div className="searchPill">Search macro news…</div> */}
              {/* <div className="iconPill">⚙</div> */}
              {/* <div className="iconPill">🔔</div> */}
              <div className="avatar">K</div>
            </>
          }
        />

        {/* Top row for news page */}
        {/* <section className="gridTop">
          <Card title="Today’s Macro Headlines" right={<Tag tone="neutral">Live</Tag>}>
            <p className="bodyText">
              This section will show the 5–10 most important headlines for your traded asset(s),
              filtered by relevance. (We’ll wire sources next.)
            </p>
          </Card>

          <Card title="Asset Impact" right={<Tag tone="neutral">USD</Tag>}>
            <p className="bodyText">
              This will map headlines to impact buckets: risk-on, yields, USD strength, oil shock, etc.
            </p>
          </Card>

          <Card title="Filters" right={<Tag tone="neutral">MVP</Tag>}>
            <div className="stack">
              <div className="watchRow">
                <span className="watchSym">Country</span>
                <span className="muted">USA</span>
              </div>
              <div className="watchRow">
                <span className="watchSym">Impact</span>
                <span className="muted">High</span>
              </div>
              <div className="watchRow">
                <span className="watchSym">Window</span>
                <span className="muted">This week</span>
              </div>
            </div>
          </Card>
        </section> */}

        {/* Bottom: your FF-based red flags */}
        <section style={{ marginTop: 12 }}>
            <FFCalendarTable endpoint="/api/us-redflags" />
        </section>
      </main>
    </Shell>
  );
}
