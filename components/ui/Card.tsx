export function Card({
    title,
    right,
    children,
  }: {
    title?: string;
    right?: React.ReactNode;
    children: React.ReactNode;
  }) {
    return (
      <div className="card">
        {(title || right) && (
          <div className="cardHead">
            <div className="cardTitle">{title}</div>
            <div>{right}</div>
          </div>
        )}
        <div className="cardBody">{children}</div>
      </div>
    );
  }
  