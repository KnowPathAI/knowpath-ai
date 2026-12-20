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
  // Play, then check the first subtitle cue never overlaps the button's area.
  await play.click()
  const caption = page.getByTestId('video-caption')
  await expect(caption).toBeVisible()
  await expect(caption).not.toBeEmpty()
  const overlap = await page.evaluate(() => {
    const frame = document.querySelector('[role="group"][aria-label$="player"]')!
    const button = frame.querySelector('button')!.getBoundingClientRect()
    const cue = frame.querySelector('[data-testid="video-caption"]')!.getBoundingClientRect()
    return button.bottom > cue.top && button.top < cue.bottom
  })
  expect(overlap, 'subtitle and Play button must not overlap').toBe(false)
})

for (const theme of ['light', 'dark']) {
  test(`slide 8 keeps readable text on its background (${theme})`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    await page.goto('/studio?step=review')
    const slide = page.getByRole('region', { name: 'Slide 8' })
    await slide.scrollIntoViewIfNeeded()
    const worst = await slide.evaluate((section) => {
      // Normalise any CSS colour (rgb, oklab, color-mix, with alpha) through a canvas.
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
      const rgba = (css: string) => {
        ctx.clearRect(0, 0, 1, 1)
        ctx.fillStyle = '#000'
        ctx.fillStyle = css
        ctx.fillRect(0, 0, 1, 1)
        const d = ctx.getImageData(0, 0, 1, 1).data
        return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }
      }
      const lum = (c: { r: number; g: number; b: number }) => {
        const f = (v: number) => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        }
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b)
      }
      const frame = section.querySelector<HTMLElement>('.bg-ink')!
      const bg = rgba(getComputedStyle(frame).backgroundColor)
      const checks = [...frame.querySelectorAll<HTMLElement>('h3, li, figcaption span.tabular-nums')].map((el) => {
        const fg = rgba(getComputedStyle(el).color)
        // Blend a translucent text colour over the slide background.
        const mixed = {
          r: fg.r * fg.a + bg.r * (1 - fg.a),
          g: fg.g * fg.a + bg.g * (1 - fg.a),
          b: fg.b * fg.a + bg.b * (1 - fg.a),
        }
        const a = lum(bg)
        const b = lum(mixed)
        return { text: el.textContent!.trim().slice(0, 30), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }
      })
      return { count: checks.length, worst: checks.sort((x, y) => x.ratio - y.ratio)[0] }
    })
    expect(worst.count, 'title, bullets and footer were all measured').toBeGreaterThanOrEqual(5)
    expect(worst.worst.ratio, `lowest contrast on the last slide: "${worst.worst.text}"`).toBeGreaterThanOrEqual(4.5)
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
  const topOfFirstSlide = () => firstSlide.evaluate((el) => el.getBoundingClientRect().y)
  const before = await topOfFirstSlide()
  await page.getByRole('button', { name: 'Collapse slide list' }).click()
  await expect(nav).toBeHidden()
  if (width < 1280) {
    await expect.poll(topOfFirstSlide, { message: 'collapsing the rail below xl frees its row' }).toBeLessThan(before)
  }
})

test('general settings: error state shows a retry and blocks saving', async ({ page }) => {
  await page.goto('/workspace/settings/general?state=error')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveCount(0)
})

// The result screens at the widths between the phone layout and the tablet layout (review of 20/12).
for (const route of ['/studio?step=review', '/studio/video?step=ready']) {
  test(`studio toolbar keeps its actions on screen between 639 and 900px: ${route}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'resizes the window itself, one project is enough')
    for (const width of [639, 640, 650, 700, 767, 768, 900]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(route)
      await expect(page.getByRole('navigation', { name: 'Studio' })).toBeVisible()
      const outside = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('button, a[href]')]
          .filter((el) => !el.closest('[data-scroll-x]'))
          .map((el) => ({ el, box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width && (box.left < -1 || box.right > innerWidth + 1))
          .map(
            ({ el, box }) =>
              `${el.getAttribute('aria-label') ?? el.textContent?.trim()} x=${Math.round(box.left)}..${Math.round(box.right)}`,
          ),
      )
      expect(outside, `${route} at ${width}px`).toEqual([])
    }
  })
}

// Choosing a thumbnail and then pressing Present must start on that slide, also at the end of the scroll
// area on a phone where the last slide can never reach the middle of the view.
for (const [label, shown] of [
  ['Slide 8: Key takeaways', '8 / 8'],
  ['Slide 3: The bias-variance tradeoff', '3 / 8'],
] as const) {
  test(`present starts on the slide picked in the rail: ${shown}`, async ({ page }) => {
    await page.goto('/studio?step=review')
    const thumb = page.getByRole('navigation', { name: 'Slides' }).getByRole('button', { name: label })
    await thumb.scrollIntoViewIfNeeded()
    await thumb.click()
    // Wait until the eased scroll has finished.
    await page.waitForFunction(() => {
      const box = document.querySelector('[aria-label="Slide 1"]')!.closest<HTMLElement>('.overflow-y-auto')!
      const w = window as unknown as { __last?: number; __still?: number }
      w.__still = box.scrollTop === w.__last ? (w.__still ?? 0) + 1 : 0
      w.__last = box.scrollTop
      return w.__still >= 5
    })
    await expect(thumb).toHaveAttribute('aria-current', 'true')
    await page.getByRole('button', { name: 'Present' }).click()
    const counter = page.getByRole('button', { name: 'Exit' }).locator('xpath=preceding-sibling::span')
    await expect(counter).toHaveText(shown)
  })
}

test.describe('presenter on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true })

  test('Exit is visible without hover and closes the presenter', async ({ page }) => {
    await page.goto('/studio?step=review')
    await page.getByRole('button', { name: 'Present' }).click()
    const presenter = page.getByRole('dialog', { name: 'Presentation' })
    const exit = presenter.getByRole('button', { name: 'Exit' })
    await expect(exit).toBeVisible()
    const opacity = await exit.evaluate((el) => Number(getComputedStyle(el.parentElement!).opacity))
    expect(opacity, 'a touch screen has no hover, so Exit must not be hidden').toBe(1)
    await exit.click()
    await expect(presenter).toHaveCount(0)
  })
})

test('closing the presenter gives focus back to the Present button', async ({ page }) => {
  await page.goto('/studio?step=review')
  const present = page.getByRole('button', { name: 'Present' })
  await present.click()
  await expect(page.getByRole('dialog', { name: 'Presentation' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Presentation' })).toHaveCount(0)
  await expect(present).toBeFocused()
})

test('general settings keep the edited name when switching tabs', async ({ page }) => {
  await page.goto('/workspace/settings/general')
  const name = page.getByRole('textbox', { name: 'Name' })
  await name.fill('Research lab')
  await page.getByRole('tab', { name: /Members/ }).click()
  await expect(page).toHaveURL(/settings\/members/)
  await page.getByRole('tab', { name: 'General' }).click()
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Research lab')
})

test('the /workspace redirect keeps the ?state= parameter', async ({ page }) => {
  await page.goto('/workspace?state=error')
  await expect(page).toHaveURL(/settings\/general\?state=error/)
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})
