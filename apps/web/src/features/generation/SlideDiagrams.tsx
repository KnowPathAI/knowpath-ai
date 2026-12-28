// Diagrams drawn on slides. Plain SVG in a 100x64 box that fills its panel.

export function Chart({ gap = false }: { gap?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 64"
      className="size-full"
      role="img"
      aria-label="Training error falls while validation error rises"
    >
      <line x1="6" y1="58" x2="98" y2="58" className="stroke-foreground/40" strokeWidth="0.35" />
      <line x1="6" y1="6" x2="6" y2="58" className="stroke-foreground/40" strokeWidth="0.35" />
      <path
        d="M6 12 C30 38 50 48 98 52"
        fill="none"
        className="stroke-foreground"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M6 16 C30 40 46 44 62 38 C76 33 88 24 98 12"
        fill="none"
        className="stroke-primary"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      {gap && (
        <>
          <line
            x1="92"
            y1="19"
            x2="92"
            y2="52"
            className="stroke-foreground/60"
            strokeWidth="0.35"
            strokeDasharray="1 1"
          />
          <text x="90" y="38" textAnchor="end" className="fill-foreground" fontSize="3.4">
            gap
          </text>
        </>
      )}
      <circle cx="62" cy="38" r="1.3" className="fill-background stroke-primary" strokeWidth="0.6" />
      <text x="10" y="10" className="fill-foreground" fontSize="3.4">
        training
      </text>
      <text x="70" y="12" className="fill-primary" fontSize="3.4">
        validation
      </text>
      <text x="98" y="63" textAnchor="end" className="fill-muted-foreground" fontSize="3">
        model complexity
      </text>
    </svg>
  )
}

export function Net() {
  const cols = [
    [14, 32, 50],
    [10, 24, 38, 52],
    [14, 32, 50],
  ]
  const off = new Set(['1-1', '1-3', '2-0'])
  return (
    <svg viewBox="0 0 100 64" className="size-full" role="img" aria-label="Network with some units switched off">
      {cols.map((col, c) =>
        col.map(
          (y, r) =>
            c < 2 &&
            cols[c + 1]!.map((y2, r2) =>
              !off.has(`${c}-${r}`) && !off.has(`${c + 1}-${r2}`) ? (
                <line
                  key={`${c}${r}${r2}`}
                  x1={18 + c * 32}
                  y1={y}
                  x2={18 + (c + 1) * 32}
                  y2={y2}
                  className="stroke-foreground/25"
                  strokeWidth="0.3"
                />
              ) : null,
            ),
        ),
      )}
      {cols.map((col, c) =>
        col.map((y, r) => (
          <circle
            key={`${c}-${r}`}
            cx={18 + c * 32}
            cy={y}
            r="3.4"
            className={off.has(`${c}-${r}`) ? 'fill-background stroke-foreground/40' : 'fill-foreground'}
            strokeWidth="0.5"
            strokeDasharray={off.has(`${c}-${r}`) ? '1 1' : undefined}
          />
        )),
      )}
    </svg>
  )
}
