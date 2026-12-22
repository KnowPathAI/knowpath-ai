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

    test('chat composer stays visible before and after closing citations', async ({ page }, testInfo) => {
      await page.goto('/qa')
      await withinViewport(page.getByRole('button', { name: 'Send', exact: true }))
      expect((await page.locator('textarea').boundingBox())!.width).toBeGreaterThan(180)
      await page.getByRole('button', { name: 'Source 1', exact: true }).click()
      await expect(page.getByRole('heading', { name: 'Source [1]' })).toBeVisible()
      if (testInfo.project.name !== 'desktop') await expect(page.getByRole('dialog')).toBeVisible()
      await page.getByRole('button', { name: 'Close', exact: true }).click()
      await withinViewport(page.getByRole('button', { name: 'Send', exact: true }))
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
