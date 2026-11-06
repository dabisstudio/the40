interface TickerProps {
  items: string[];
  tone?: "ink" | "paper";
}

/** Full-bleed infinite marquee divider. CSS-driven; pauses under reduced motion. */
export function Ticker({ items, tone = "ink" }: TickerProps) {
  const row = items.join("  ·  ");
  return (
    <div
      className={tone === "ink" ? "ticker ticker-ink" : "ticker ticker-paper"}
      aria-label={row}
    >
      <div className="ticker-track">
        <span className="ticker-chunk">{row} ·&nbsp;</span>
        <span className="ticker-chunk" aria-hidden="true">
          {row} ·&nbsp;
        </span>
      </div>
    </div>
  );
}
