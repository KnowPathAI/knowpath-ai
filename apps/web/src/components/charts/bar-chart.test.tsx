import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BarChart } from './bar-chart'
import { PAD, W } from './chart-scale'

describe('BarChart', () => {
  it.each([1, 2, 7, 30])('keeps all %i bars inside the plot with labels centered below them', (length) => {
    const data = Array.from({ length }, (_, i) => ({ label: `Day ${i}`, value: 10 + i }))
    const { container } = render(<BarChart data={data} />)
    const bars = [...container.querySelectorAll('rect')]
    expect(bars).toHaveLength(length)
    bars.forEach((bar, i) => {
      const x = Number(bar.getAttribute('x'))
      const width = Number(bar.getAttribute('width'))
      expect(x).toBeGreaterThanOrEqual(PAD.l)
      expect(x + width).toBeLessThanOrEqual(W - PAD.r)
      const label = [...container.querySelectorAll('text')].find((node) => node.textContent === data[i].label)
      if (label) expect(Number(label.getAttribute('x'))).toBeCloseTo(x + width / 2)
    })
  })

  it('renders empty data without invalid SVG coordinates', () => {
    const { container } = render(<BarChart data={[]} />)
    expect(container.querySelectorAll('rect')).toHaveLength(0)
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  })
})
