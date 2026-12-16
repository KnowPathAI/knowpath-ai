export type Point = { label: string; value: number }

export const W = 600
export const H = 220
export const PAD = { l: 48, r: 12, t: 12, b: 28 }

export function scale(data: Point[]) {
  const max = Math.max(...data.map((d) => d.value), 1)
  const nice = Math.ceil(max / 50) * 50
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / Math.max(data.length - 1, 1)
  const y = (v: number) => PAD.t + (1 - v / nice) * (H - PAD.t - PAD.b)
  return { nice, x, y }
}
