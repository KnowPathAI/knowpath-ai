import { expect, test, type Locator, type Page } from '@playwright/test'

// The screens that are shown while a deck or a video is being built, and after the job failed.
// They are not reachable with ?step=, so the other Studio tests never opened them (review of 20/12).

type Box = { x: number; y: number; width: number; height: number }

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('element has no box')
  return box
}

const inside = (inner: Box, outer: Box) =>
  inner.x >= outer.x - 1 &&
  inner.y >= outer.y - 1 &&
  inner.x + inner.width <= outer.x + outer.width + 1 &&
  inner.y + inner.height <= outer.y + outer.height + 1
const apart = (a: Box, b: Box) => a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1

async function checkVideoFrame(page: Page, when: string) {
  const caption = page.getByTestId('video-caption')
  const frame = caption.locator('xpath=ancestor::div[contains(@class,"bg-ink")][1]')
  const title = frame.locator('p').first()
  const wave = frame.locator('[aria-hidden="true"]').first()
  const [f, t, w, c] = await Promise.all([boxOf(frame), boxOf(title), boxOf(wave), boxOf(caption)])
  const clipped = await frame.evaluate((el) => el.scrollHeight - el.clientHeight)
  expect(clipped, `${when}: the frame is tall enough for its content (nothing is cut off)`).toBeLessThanOrEqual(1)
  expect(inside(t, f), `${when}: the title stays inside the frame`).toBe(true)
  expect(inside(w, f), `${when}: the waveform stays inside the frame`).toBe(true)
  expect(inside(c, f), `${when}: the subtitle stays inside the frame`).toBe(true)
  expect(apart(t, w), `${when}: title and waveform do not overlap`).toBe(true)
  expect(apart(w, c), `${when}: waveform and subtitle do not overlap`).toBe(true)
  expect(apart(t, c), `${when}: title and subtitle do not overlap`).toBe(true)
}

async function nothingLeavesTheScreen(page: Page, when: string) {
  const outside = await page.evaluate(() => {
    const out: string[] = []
    if (document.documentElement.scrollWidth > innerWidth + 1)
      out.push(`page is ${document.documentElement.scrollWidth}px wide`)
    for (const el of document.querySelectorAll<HTMLElement>('button, a[href], [role="progressbar"], h1')) {
      if (el.closest('[data-scroll-x]')) continue
      const box = el.getBoundingClientRect()
      if (box.width && (box.left < -1 || box.right > innerWidth + 1))
        out.push(
          `${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30)} x=${Math.round(box.left)}..${Math.round(box.right)}`,
        )
    }
    return out
  })
  expect(outside, when).toEqual([])
}

test('video render screen keeps title, waveform and subtitle apart and inside the frame', async ({ page }) => {
  await page.goto('/studio/video?state=job-failed')
  await page.getByRole('button', { name: 'Generate video' }).click()
  await expect(page.getByTestId('video-caption')).not.toBeEmpty({ timeout: 10_000 })
  await checkVideoFrame(page, 'while narrating')
  await nothingLeavesTheScreen(page, 'video render, narrating')
  await expect(page.getByText('Narration failed')).toBeVisible({ timeout: 15_000 })
  await checkVideoFrame(page, 'after the job failed')
  await nothingLeavesTheScreen(page, 'video render, failed')
})

test('video retry keeps the deck and every other query parameter', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'behaviour does not depend on the window size')
  await page.goto('/studio/video?deck=deck-optimization&state=job-failed&keep=1')
  await expect(page.getByRole('radio', { name: /Gradient descent in practice/ })).toBeChecked()
  await page.getByRole('button', { name: 'Generate video' }).click()
  await expect(page.getByText('Narration failed')).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page).not.toHaveURL(/state=/)
  await expect(page).toHaveURL(/deck=deck-optimization/)
  await expect(page).toHaveURL(/keep=1/)
  // Going back to the form must still show the deck the link opened.
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('radio', { name: /Gradient descent in practice/ })).toBeChecked()
})

test('deck build screen stays on screen while drafting and after a failed check', async ({ page }) => {
  await page.goto('/studio?state=job-failed')
  await page.getByRole('button', { name: 'Generate deck' }).click()
  await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible()
  await nothingLeavesTheScreen(page, 'deck build, drafting')
  await expect(page.getByText('Citation check failed')).toBeVisible({ timeout: 15_000 })
  await nothingLeavesTheScreen(page, 'deck build, failed')
})

test('deck retry keeps the other query parameters', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'behaviour does not depend on the window size')
  await page.goto('/studio?state=job-failed&keep=1')
  await page.getByRole('button', { name: 'Generate deck' }).click()
  await expect(page.getByText('Citation check failed')).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page).not.toHaveURL(/state=/)
  await expect(page).toHaveURL(/keep=1/)
})

// Low windows (landscape phones, short laptops): the frame width is capped by the window height, so the frame must
// still grow to hold its content instead of cutting the subtitle off (review of 20/12).
for (const [width, height] of [
  [1366, 768],
  [1366, 600],
  [1024, 500],
  [844, 390],
  [667, 375],
  [568, 320],
] as const) {
  test(`video render frame holds its content at ${width}x${height}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'sets its own window size')
    await page.setViewportSize({ width, height })
    await page.goto('/studio/video?state=job-failed&deck=deck-optimization')
    await page.getByRole('button', { name: 'Generate video' }).click()
    await expect(page.getByTestId('video-caption')).not.toBeEmpty({ timeout: 10_000 })
    await checkVideoFrame(page, `narrating at ${width}x${height}`)
    await expect(page.getByText('Narration failed')).toBeVisible({ timeout: 15_000 })
    await checkVideoFrame(page, `failed at ${width}x${height}`)
  })
}

// A step is state, not a route, so the scroll area used to keep the position of the form after pressing Generate and
// the new screen opened with its title and progress hidden under the fixed bar or above the window.
for (const [width, height] of [
  [1280, 540],
  [844, 390],
  [390, 844],
] as const) {
  for (const [path, button, heading] of [
    ['/studio', 'Generate deck', 'Building your deck'],
    ['/studio/video', 'Generate video', 'Rendering your video'],
  ] as const) {
    test(`a new step starts at the top: ${path} at ${width}x${height}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'sets its own window size')
      await page.setViewportSize({ width, height })
      await page.goto(path)
      const generate = page.getByRole('button', { name: button })
      await generate.scrollIntoViewIfNeeded()
      await generate.click()
      const title = page.getByRole('heading', { name: heading })
      await expect(title).toBeVisible()
      const metrics = await page.evaluate(() => {
        const box = document.querySelector<HTMLElement>('[data-studio-scroll]')!
        return { scrollTop: box.scrollTop, boxTop: box.getBoundingClientRect().top }
      })
      const titleBox = await boxOf(title)
      expect(metrics.scrollTop, 'the scroll area is back at the top').toBe(0)
      expect(titleBox.y, 'the title is not under the fixed bar').toBeGreaterThanOrEqual(metrics.boxTop - 1)
    })
  }
}
