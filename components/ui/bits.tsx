export function Tag({
    children,
    tone = "neutral",
  }: {
    children: React.ReactNode;
    tone?: "bull" | "bear" | "neutral";
  }) {
    return <span className={`tag ${tone}`}>{children}</span>;
  }
  
  export function Progress({ value }: { value: number }) {
    const v = Math.max(0, Math.min(100, value));
    return (
      <div className="progress">
        <div className="progressFill" style={{ width: `${v}%` }} />
      </div>
    );
  }
  
  export function Button({
    children,
    variant = "ghost",
  }: {
    children: React.ReactNode;
    variant?: "ghost" | "solid";
  }) {
    return <button className={`btn ${variant === "solid" ? "solid" : ""}`}>{children}</button>;
  }
  