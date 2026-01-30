import Link from "next/link";

const items = [
  { label: "Dashboard", href: "/" },
  { label: "News", href: "/news" },
  // { label: "Reports", href: "/reports" },
  // { label: "Chart", href: "/chart" },
  // { label: "Calendar", href: "/calendar" },
  // { label: "Macro Desk", href: "/macro" },
  // { label: "Psychology", href: "/psychology" },
  // { label: "Journal", href: "/journal" },
  // { label: "Community", href: "/community" },
];

export function Sidebar({ activeHref = "/" }: { activeHref?: string }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brandLogo">H</div>
        <div className="brandText">HybridTrader</div>
      </div>

      <nav className="nav">
        {items.map((x) => (
          <Link
            key={x.href}
            href={x.href}
            className={`navItem ${activeHref === x.href ? "active" : ""}`}
          >
            <span className="navDot" />
            {x.label}
          </Link>
        ))}
      </nav>

      {/* <div className="sidebarFooter">
        <div className="pill">Soon</div>
      </div> */}
    </aside>
  );
}
