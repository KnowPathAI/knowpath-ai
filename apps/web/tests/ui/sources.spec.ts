import { expect, test } from '@playwright/test'
test('upload, index, preview, filter and delete without leaving the library', async ({ page }) => {
  await page.goto('/sources/upload')
  await expect(page.getByText('No uploads yet')).toBeVisible()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({ name: 'invalid.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x') })
  await expect(page.getByText(/File type is not supported/)).toBeVisible()
  await input.setInputFiles([
    { name: 'notes.md', mimeType: 'text/markdown', buffer: Buffer.from('A sample passage') },
    { name: 'lab.txt', mimeType: 'text/plain', buffer: Buffer.from('Lab exercise') },
  ])
  const row = page.getByRole('listitem').filter({ hasText: 'notes.md' })
  await expect(row.getByText('PENDING')).toBeVisible()
  await expect(row.getByText('PARSING')).toBeVisible()
  await expect(row.getByText('INDEXED')).toBeVisible()
  await row.getByRole('button', { name: 'Preview' }).click()
  await expect(page.getByRole('dialog')).toContainText('A sample passage')
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'View library' }).click()
  await page.getByRole('combobox', { name: 'Folder' }).click()
  await page.getByRole('option', { name: 'Course materials' }).click()
  await page.getByRole('combobox', { name: 'Tag' }).click()
  await page.getByRole('option', { name: 'Algorithms' }).click()
  await page.getByRole('searchbox', { name: 'Search library' }).fill('sample passage')
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('button', { name: 'Delete notes.md' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('No results')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('button', { name: 'lab.txt', exact: true })).toBeVisible()
})
test('recover from a search error, find a wiki page and clear an empty query', async ({ page }) => {
  await page.goto('/sources/search?state=error')
  await page.getByRole('button', { name: 'Try again' }).click()
  const search = page.getByRole('searchbox', { name: 'Search sources and wiki' })
  await search.fill('binary search')
  await expect(page.getByText('2 results')).toBeVisible()
  await page.getByRole('button', { name: /Search algorithms/ }).click()
  await expect(page.getByRole('dialog')).toContainText('Wiki preview')
  await page.keyboard.press('Escape')
  await search.fill('absent-example')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toHaveValue('')
})
test('retry a failed source and preview it after processing', async ({ page }) => {
  await page.goto('/sources?state=error')
  await page.getByRole('button', { name: 'Try again' }).click()
  const row = page.getByRole('row').filter({ hasText: 'Query planning.mp4' })
  await row.getByRole('button', { name: 'Retry' }).click()
  await expect(row.getByText('INDEXED')).toBeVisible()
  await row.getByRole('button', { name: 'Query planning.mp4', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('EXPLAIN')
})

test('retry a failed batch item and release the preview URL on close', async ({ page }) => {
  await page.goto('/sources/upload?state=fail-upload')
  await expect(page.getByText('No uploads yet')).toBeVisible()
  await page.locator('input[type=file]').setInputFiles({
    name: 'dot.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    ),
  })
  await expect(page.getByText('FAILED', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Retry' }).click()
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const image = page.getByRole('img', { name: 'dot.png' })
  await expect(image).toHaveJSProperty('naturalWidth', 1)
  const src = await image.getAttribute('src')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect
    .poll(() =>
      page.evaluate(
        async (url) =>
          fetch(url!).then(
            () => true,
            () => false,
          ),
        src,
      ),
    )
    .toBe(false)
})

test('long filenames fit the delete dialog from both queue and library', async ({ page }) => {
  const name = 'a'.repeat(180) + '.md'
  await page.goto('/sources/upload')
  await expect(page.getByText('No uploads yet')).toBeVisible()
  await page
    .locator('input[type=file]')
    .setInputFiles({ name, mimeType: 'text/markdown', buffer: Buffer.from('notes') })
  await expect(page.getByText('INDEXED', { exact: true })).toBeVisible()
  const dialog = page.getByRole('alertdialog')
  const checkDialog = async () => {
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText(name)
    const { clientWidth, scrollWidth } = await dialog.evaluate((el) => ({
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth,
    }))
    expect.soft(scrollWidth).toBeLessThanOrEqual(clientWidth)
  }
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await checkDialog()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('link', { name: 'View library' }).click()
  await page.getByRole('button', { name: 'Delete ' + name, exact: true }).click()
  await checkDialog()
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByRole('row').filter({ hasText: name })).toHaveCount(0)
})
