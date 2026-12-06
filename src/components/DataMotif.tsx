/** Decorative database geometry built with CSS; no external image dependencies. */
export function DataMotif({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`data-motif ${compact ? "compact" : ""}`}
      aria-hidden="true"
    >
      <div className="data-platform" />
      <div className="data-cylinder">
        <i />
        <i />
        <i />
        <i />
      </div>
      {compact ? (
        <span className="data-label">SQL</span>
      ) : (
        <div className="data-chart">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  );
}
