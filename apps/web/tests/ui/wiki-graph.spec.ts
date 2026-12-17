import { expect, test } from '@playwright/test'

test('wiki read, edit, wikilink, save, compare and restore', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/wiki?page=overfitting')
  await expect(page.getByRole('heading', { name: 'Overfitting', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Edit page', exact: true }).click()
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true })
  await editor.fill('## New explanation\n\nA useful connection is [[')
  await expect(page.getByRole('listbox', { name: 'Wikilink suggestions' })).toBeVisible()
  await editor.press('ArrowDown')
  await editor.press('Enter')
  await expect(editor).toHaveValue('## New explanation\n\nA useful connection is [[Regularization]]')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByText('Page saved. A new revision is available.')).toBeVisible()
  await page.getByRole('button', { name: 'Read page', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'New explanation', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'History', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Compare with current' })).toBeVisible()
  await page.getByRole('button', { name: 'Restore selected revision' }).click()
  await page.getByRole('button', { name: 'Restore revision', exact: true }).click()
  await expect(page.getByText('Revision restored. Previous history is preserved.')).toBeVisible()
  await page.getByRole('link', { name: 'Read page', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'When a model memorizes' })).toBeVisible()
  expect(errors).toEqual([])
})

test('editor retains drafts on failed save and blocks leaving without confirmation', async ({ page }) => {
  await page.goto('/wiki/edit?page=overfitting&save=error')
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true })
  await editor.fill('## Keep this draft')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Changes could not be saved' })).toBeVisible()
  await expect(editor).toHaveValue('## Keep this draft')
  await page.getByRole('button', { name: 'Read page', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toBeVisible()
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(editor).toHaveValue('## Keep this draft')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByText('Page saved. A new revision is available.')).toBeVisible()
})

test('graph filters, local view, keyboard zoom and node navigation', async ({ page }) => {
  await page.goto('/graph?page=bias-variance')
  await page.getByRole('button', { name: 'Local view', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Local view:' })).toContainText('1 visible pages')
  await page.getByRole('checkbox', { name: /Concepts/ }).click()
  await expect(page.getByText('No pages match these filters')).toBeVisible()
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click()
  await page.getByRole('button', { name: 'Global view', exact: true }).click()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await page.getByRole('button', { name: 'Reset view', exact: true }).click()
  await page.getByRole('link', { name: 'Open Overfitting', exact: true }).focus()
  await page.getByRole('link', { name: 'Open Overfitting', exact: true }).press('Enter')
  await expect(page).toHaveURL(/\/wiki\?page=overfitting/)
  await expect(page.getByRole('heading', { name: 'Overfitting', exact: true })).toBeVisible()
})

test('lint filtering, evidence review and opening the affected editor', async ({ page }) => {
  await page.goto('/wiki/lint')
  await page.getByRole('tab', { name: 'Contradiction (1)', exact: true }).click()
  await page.getByRole('button', { name: 'Review Two different experiment splits' }).click()
  await expect(page.getByText('Train-test Split says 80/20; Machine Learning Notes says 70/30.')).toBeVisible()
  await page.getByRole('link', { name: 'Review page', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Edit Train-test Split' })).toBeVisible()
})

test('all task routes expose loading, empty and retryable error states', async ({ page }) => {
  for (const route of ['/wiki', '/wiki/edit', '/wiki/revisions', '/wiki/lint', '/graph']) {
    await page.goto(`${route}?page=overfitting&state=loading`)
    await expect(page.getByRole('status', { name: 'Loading content' })).toBeVisible()
    await page.goto(`${route}?page=overfitting&state=empty`)
    await expect(page.getByRole('button', { name: 'Show sample content' })).toBeVisible()
    await page.goto(`${route}?page=overfitting&state=error`)
    await page.getByRole('button', { name: 'Try again', exact: true }).click()
    await expect(page).not.toHaveURL(/state=error/)
  }
})

for (const theme of ['light', 'dark']) {
  test(`task screens fit the viewport in ${theme} theme`, async ({ page }, testInfo) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    for (const [name, route] of [
      ['reader', '/wiki'],
      ['editor', '/wiki/edit'],
      ['revisions', '/wiki/revisions'],
      ['lint', '/wiki/lint'],
      ['graph', '/graph'],
    ]) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (name === 'reader' || name === 'editor')
        await expect(page.getByRole('heading', { name: 'When a model memorizes' })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (testInfo.project.name === 'desktop' || testInfo.project.name === 'tablet') {
        await page.screenshot({
          path: `test-results/wiki-graph-${testInfo.project.name}-${theme}-${name}.png`,
          fullPage: true,
        })
      }
    }
  })
}
