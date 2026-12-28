import { expect, test, type Page } from '@playwright/test'

// The screens that are shown while a deck or a video is being built, and after the job failed.
// They are not reachable with ?step=, so the other Studio tests never opened them (review of 20/12).

// Every measurement is taken inside ONE page.evaluate: the subtitle row is replaced for each spoken line (it has a key) and
// the "Retrying narration" alert shifts the layout, so boxes read one by one could belong to different moments or to a
// node that no longer exists (review of 20/12). The caller polls until the layout is steady, and keeps every check.
async function frameProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const frame = document.querySelector<HTMLElement>('[data-testid="video-render-frame"]')
    const caption = frame?.querySelector<HTMLElement>('[data-testid="video-caption"]')
    const title = frame?.querySelector<HTMLElement>('p')
    const wave = frame?.querySelector<HTMLElement>('[aria-hidden="true"]')
    if (!frame || !caption || !title || !wave) return ['the render frame, title, waveform or subtitle row is missing']
    const f = frame.getBoundingClientRect()
    const parts = [
      ['title', title.getBoundingClientRect()],
      ['waveform', wave.getBoundingClientRect()],
      ['subtitle', caption.getBoundingClientRect()],
    ] as const
    const problems: string[] = []
    const cutOff = frame.scrollHeight - frame.clientHeight
    if (cutOff > 1) problems.push(`the frame is ${cutOff}px too short for its content (something is cut off)`)
    for (const [name, r] of parts)
      if (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1)
        problems.push(`the ${name} is not inside the frame`)
    for (let i = 0; i < parts.length; i++)
      for (let j = i + 1; j < parts.length; j++) {
        const [nameA, a] = parts[i]!
        const [nameB, b] = parts[j]!
        if (!(a.bottom <= b.top + 1 || b.bottom <= a.top + 1)) problems.push(`the ${nameA} and the ${nameB} overlap`)
      }
    return problems
  })
}

async function checkVideoFrame(page: Page, when: string) {
  await expect.poll(() => frameProblems(page), { message: when, timeout: 5000 }).toEqual([])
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
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
      await expect
        .poll(
          () =>
            page.evaluate((text) => {
              const box = document.querySelector<HTMLElement>('[data-studio-scroll]')
              const title = [...document.querySelectorAll('h1')].find((h) => h.textContent?.trim() === text)
              if (!box || !title) return ['the scroll area or the title is missing']
              const problems: string[] = []
              if (box.scrollTop !== 0) problems.push(`the scroll area is ${box.scrollTop}px down`)
              if (title.getBoundingClientRect().top < box.getBoundingClientRect().top - 1)
                problems.push('the title is under the fixed bar')
              return problems
            }, heading),
          { timeout: 5000 },
        )
        .toEqual([])
    })
  }
}
