import { Shell } from "@/components/ui/shell";
import { Sidebar } from "@/components/ui/sidebar";
import { Topbar } from "@/components/ui/topbar";
import GoldBriefPanel from "@/components/GoldBriefPanel";

export default function GoldBriefPage() {
  return (
    <Shell>
      <Sidebar activeHref="/brief/gold" />

      <main className="main">
        <Topbar
          right={
            <>
              {/* <div className="searchPill">Gold brief</div> */}
              {/* <div className="iconPill">⚙</div> */}
              {/* <div className="iconPill">🔔</div> */}
              <div className="avatar">K</div>
            </>
          }
        />

        <GoldBriefPanel />
      </main>
    </Shell>
  );
}
