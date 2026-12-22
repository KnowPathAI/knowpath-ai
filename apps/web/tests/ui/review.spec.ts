import { expect, test, type Locator } from '@playwright/test'

async function withinViewport(control: Locator) {
  await expect(control).toBeVisible()
  const result = await control.evaluate((el) => {
    const box = el.getBoundingClientRect()
    return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight
  })
  expect(result).toBe(true)
}

for (const theme of ['light', 'dark']) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    })

    test('chat composer stays usable while the citation popover opens and closes', async ({ page }) => {
      await page.goto('/qa')
      const send = page.getByRole('button', { name: 'Send', exact: true })
      await withinViewport(send)
      expect((await page.locator('textarea').boundingBox())!.width).toBeGreaterThan(180)
      const popover = page.getByRole('dialog', { name: 'Source 1' })
      const open = async () => {
        await page.getByRole('button', { name: 'Source 1', exact: true }).click()
        await expect(popover).toBeVisible()
        // Source 1 cites chunk d1-c2 (dropout masks), not the neighbouring chunks.
        await expect(popover.getByTestId('cited-chunk')).toContainText(
          'Dropout randomly sets a fraction of hidden units',
        )
        await expect(popover.getByTestId('cited-chunk')).not.toContainText('keep probability')
        await expect(popover.getByText('Regularization adds a penalty')).toHaveCount(0)
      }
      await open()
      await page.keyboard.press('Escape')
      await expect(popover).toBeHidden()
      await withinViewport(send)
      await open()
      // Click a spot of the chat area that the popover does not cover, even on a phone.
      await page.locator('main').click({ position: { x: 2, y: 2 } })
      await expect(popover).toBeHidden()
      await page.locator('textarea').fill('Does the composer still work?')
      await expect(send).toBeEnabled()
      await withinViewport(send)
    })

    test('admin and MCP work areas never scroll sideways and keep their controls', async ({ page }) => {
      for (const route of ['/admin', '/mcp', '/mcp/claude-desktop']) {
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const wide = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('main, div.min-w-0.flex-1.overflow-y-auto')]
            .filter((area) => area.scrollWidth > area.clientWidth + 1)
            .map((area) => `${area.scrollWidth}/${area.clientWidth}`),
        )
        expect(wide, route).toEqual([])
      }
      await page.goto('/admin')
      const modelSwitch = page.getByRole('switch', { name: 'Enable GPT-6.3 Astra' })
      await modelSwitch.scrollIntoViewIfNeeded()
      await withinViewport(modelSwitch)
      await page.goto('/mcp')
      expect((await page.getByRole('searchbox', { name: 'Search MCP clients' }).boundingBox())!.width).toBeGreaterThan(
        120,
      )
    })

    test('wiki links can open and close without squeezing the reader', async ({ page }, testInfo) => {
      await page.goto('/wiki')
      await page.getByRole('button', { name: 'More page actions', exact: true }).click()
      await page.getByRole('menuitem', { name: 'Links', exact: true }).click()
      if (testInfo.project.name !== 'desktop') await expect(page.getByRole('dialog')).toBeVisible()
      await expect(page.locator('article')).toHaveCSS('width', /\d+px/)
      await page.getByRole('button', { name: 'Close', exact: true }).click()
      expect((await page.locator('article').boundingBox())!.width).toBeGreaterThan(180)
    })

    test('model labels focus their controls and chart bars stay inside the SVG', async ({ page }) => {
      await page.goto('/models')
      await page.getByText('Temperature', { exact: true }).click()
      await expect(page.getByRole('spinbutton', { name: 'Temperature' })).toBeFocused()
      await expect(page.getByRole('combobox', { name: 'Reasoning effort' })).toBeVisible()
      await page.goto('/design/input')
      await expect(page.getByRole('combobox', { name: 'Language' })).toBeVisible()
      await page.goto('/design/dashboard')
      await page.getByRole('tab', { name: '7d', exact: true }).click()
      const bounds = await page
        .getByRole('img', { name: 'Bar chart', exact: true })
        .locator('rect')
        .evaluateAll((bars) =>
          bars.map((bar) => ({
            x: Number(bar.getAttribute('x')),
            right: Number(bar.getAttribute('x')) + Number(bar.getAttribute('width')),
          })),
        )
      expect(bounds.length).toBe(7)
      for (const bar of bounds) {
        expect(bar.x).toBeGreaterThanOrEqual(48)
        expect(bar.right).toBeLessThanOrEqual(588)
      }
    })

    test('workspace selection survives client navigation and errors have distinct codes', async ({ page }) => {
      await page.goto('/qa')
      await page.getByRole('combobox', { name: 'Workspace', exact: true }).click()
      await page.getByRole('option', { name: 'Team workspace' }).click()
      await page.getByRole('link', { name: 'Sources', exact: true }).click()
      await expect(page.getByRole('combobox', { name: 'Workspace', exact: true })).toHaveText('Team workspace')
      for (const [path, title] of [
        ['/403', 'Access denied'],
        ['/500', 'Something went wrong'],
        ['/missing-page', 'Page not found'],
      ]) {
        await page.goto(path)
        await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
      }
    })
  })
}

test('blocked storage cannot prevent mounting or changing theme', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/qa')
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  expect(errors).toEqual([])
})

test('a long unbroken question wraps inside the conversation', async ({ page }) => {
  await page.goto('/qa')
  const question = 'https://example.com/' + 'LongDocumentReference'.repeat(15)
  await page.locator('textarea').fill(question)
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  const bubble = page.getByText(question)
  await expect(bubble).toBeVisible()
  const overflow = await bubble.evaluate((el) => {
    let scroller = el.parentElement!
    while (scroller.parentElement && getComputedStyle(scroller).overflowY !== 'auto') scroller = scroller.parentElement
    return { bubble: el.scrollWidth - el.clientWidth, chat: scroller.scrollWidth - scroller.clientWidth }
  })
  expect(overflow).toEqual({ bubble: 0, chat: 0 })
})

test('the custom model dialog fits, and its request options are saved', async ({ page }) => {
  await page.goto('/admin')
  await page.getByRole('button', { name: /Add custom model/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Add Custom Model' })
  // Nothing may be wider than the dialog, on any of the four setting tabs.
  const fits = async () => {
    const problems = await dialog.evaluate((el) => {
      const frame = el.getBoundingClientRect()
      return [...el.querySelectorAll<HTMLElement>('input, button, [role="tab"], [role="combobox"]')]
        .filter((control) => control.getBoundingClientRect().width > 0)
        .filter((control) => {
          const box = control.getBoundingClientRect()
          return box.left < frame.left - 1 || box.right > frame.right + 1
        })
        .map((control) => control.outerHTML.slice(0, 120))
    })
    expect(problems).toEqual([])
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
  }
  await dialog.getByRole('textbox', { name: 'Name' }).fill('UI review model')
  await dialog.getByRole('textbox', { name: 'Model ID' }).fill('ui-review-model')
  await fits()
  await dialog.getByRole('textbox', { name: 'Endpoint URL' }).fill('https://example.test/v1')
  for (const tab of ['Pricing', 'Capabilities', 'Request Options']) {
    await dialog.getByRole('tab', { name: tab }).click()
    await fits()
  }
  await dialog.getByRole('textbox', { name: 'Temperature' }).fill('0.75')
  await dialog.getByRole('textbox', { name: 'Max output tokens' }).fill('1234')
  await dialog.getByRole('button', { name: 'Test & Save' }).click()
  await expect(dialog).toBeHidden()

  const check = async (step: string) => {
    await page.getByRole('tab', { name: 'Parameters' }).click()
    await expect(page.getByRole('textbox', { name: 'Temperature' }), step).toHaveValue('0.75')
    await expect(page.getByRole('textbox', { name: 'Max output tokens' })).toHaveValue('1234')
  }
  await page.getByRole('button', { name: 'UI review model', exact: true }).click()
  await check('after adding')
  await page.getByRole('tab', { name: 'API keys' }).click()
  await page.getByRole('tab', { name: 'Models', exact: true }).click()
  // The panel comes back with the default model selected, so pick the new one again.
  await page.getByRole('button', { name: 'UI review model', exact: true }).click()
  await check('after switching tabs')
})
