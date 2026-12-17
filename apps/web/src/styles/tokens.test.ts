/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const css = readFileSync('src/styles/tokens.css', 'utf8')

const tokens = (selector: string) =>
  Object.fromEntries(
    [
      ...css
        .split(`${selector} {`)[1]
        .split('}')[0]
        .matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi),
    ].map((m) => [m[1], m[2]]),
  )
const light = tokens(':root')
const dark = { ...light, ...tokens('.dark') }
const luminance = (hex: string) => {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map((pair) => {
      const s = parseInt(pair, 16) / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe.each([
  ['light', light],
  ['dark', dark],
] as const)('%s text contrast', (_, palette) => {
  it.each([
    ['primary-foreground', 'primary'],
    ['primary', 'primary-soft'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'rail'],
    ['muted-foreground', 'selected'],
    ['success', 'success-soft'],
    ['warning', 'warning-soft'],
    ['danger', 'danger-soft'],
  ])('keeps %s on %s above WCAG AA for normal text', (fg, bg) => {
    const a = luminance(palette[fg]),
      b = luminance(palette[bg])
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5)
  })
})
