import { H, PAD, W, type Point } from './chart-scale'

export function Axes({
  data,
  nice,
  x,
  y,
}: {
  data: Point[]
  nice: number
  x: (i: number) => number
  y: (v: number) => number
}) {
  return (
    <>
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line
            x1={PAD.l}
            x2={W - PAD.r}
            y1={y(nice * t)}
            y2={y(nice * t)}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
          <text x={PAD.l - 6} y={y(nice * t) + 4} textAnchor="end" fontSize={11} fill="var(--muted-foreground)">
            {Math.round(nice * t)}
          </text>
        </g>
      ))}
      {data.map((d, i) =>
        i % Math.ceil(data.length / 6) === 0 ? (
          <text key={d.label} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)">
            {d.label}
          </text>
        ) : null,
      )}
    </>
  )
}
