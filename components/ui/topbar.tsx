export function Topbar({ right }: { right?: React.ReactNode }) {
    return (
      <header className="topbar">
        <div className="topbarTitle">Dashboard</div>
        <div className="topbarControls">{right}</div>
      </header>
    );
  }
  