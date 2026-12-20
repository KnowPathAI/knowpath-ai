import { expect, test } from '@playwright/test'

// Regression tests for the review of PR #33 (haidang2312): result screens of the Studio and the General tab.

test('video player: the big Play button is not covered by the subtitle', async ({ page }) => {
  await page.goto('/studio/video?step=ready')
  const play = page.getByRole('group', { name: /player/i }).getByRole('button', { name: 'Play video' })
  await expect(play).toBeVisible()
  const covered = await play.evaluate((button) => {
    const box = button.getBoundingClientRect()
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    return !(hit && (hit === button || button.contains(hit)))
  })
  expect(covered, 'something else sits on top of the Play button before playback').toBe(false)
  // Play, then check the button area stays free of the subtitle while the first cue is showing.
  await play.click()
  const subtitle = page
    .getByRole('group', { name: /player/i })
    .locator('p')
    .last()
  await expect(subtitle).toBeVisible()
  const overlap = await page.evaluate(() => {
    const frame = document.querySelector('[role="group"][aria-label$="player"]')!
    const button = frame.querySelector('button')!.getBoundingClientRect()
    const caption = frame.querySelector('p:last-of-type')!.getBoundingClientRect()
    return button.bottom > caption.top && button.top < caption.bottom
  })
  expect(overlap, 'subtitle and Play button must not overlap').toBe(false)
})

for (const theme of ['light', 'dark']) {
  test(`slide 8 keeps readable text on its background (${theme})`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    await page.goto('/studio?step=review')
    const slide = page.getByRole('region', { name: 'Slide 8' })
    await slide.scrollIntoViewIfNeeded()
    const ratio = await slide.evaluate((section) => {
      const parse = (css: string) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
      const lum = ([r, g, b]: number[]) => {
        const f = (v: number) => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        }
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
      }
      const frame = section.querySelector('.bg-ink') as HTMLElement
      const title = section.querySelector('h3') as HTMLElement
      const a = lum(parse(getComputedStyle(frame).backgroundColor))
      const b = lum(parse(getComputedStyle(title).color))
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    })
    expect(ratio, 'title contrast on the last slide').toBeGreaterThanOrEqual(4.5)
  })
}

test('slide rail: scrolls inside its own box below xl and collapses without keeping its space', async ({ page }) => {
  await page.goto('/studio?step=review')
  const nav = page.getByRole('navigation', { name: 'Slides' })
  const width = page.viewportSize()!.width
  if (width < 1280) {
    const metrics = await nav.evaluate((el) => ({ client: el.clientWidth, scroll: el.scrollWidth }))
    expect(metrics.client, 'the rail must not be wider than the screen').toBeLessThanOrEqual(width)
    expect(metrics.scroll, 'thumbnails beyond the edge must be reachable').toBeGreaterThan(metrics.client)
    const left = await nav.evaluate((el) => {
      el.scrollLeft = 1000
      return el.scrollLeft
    })
    expect(left).toBeGreaterThan(0)
  }
  const firstSlide = page.getByRole('region', { name: 'Slide 1' })
  const before = await firstSlide.boundingBox()
  await page.getByRole('button', { name: 'Collapse slide list' }).click()
  await expect(nav).toBeHidden()
  if (width < 1280) {
    const after = await firstSlide.boundingBox()
    expect(after!.y, 'collapsing the rail below xl frees its row').toBeLessThan(before!.y)
  }
})

test('general settings: error state shows a retry and blocks saving', async ({ page }) => {
  await page.goto('/workspace/settings/general?state=error')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveCount(0)
})
