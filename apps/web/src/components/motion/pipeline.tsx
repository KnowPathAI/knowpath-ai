export function Pipeline() {
  return (
    <svg viewBox="0 0 500 200" className="h-full w-full" aria-hidden>
      <path d="M100 100H400" className="graph-line" />
      {[100, 250, 400].map((x, i) => (
        <g key={x}>
          <rect x={x - 34} y="66" width="68" height="68" rx="16" fill="var(--accent)" stroke="var(--primary)" />
          <text x={x} y="105" textAnchor="middle" fill="var(--primary)" fontSize="18">
            {['01', '02', '03'][i]}
          </text>
        </g>
      ))}
    </svg>
  )
}
