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

test('navigate nested folders, drop a file and search across folders in grid view', async ({ page }) => {
  await page.goto('/sources')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Course materials').click()
  await button('New folder').click()
  await page.getByLabel('Folder name').fill('chapter 1')
  await button('Create folder').click()
  await expect(page.getByText('This folder already exists.')).toBeVisible()
  await page.getByLabel('Folder name').fill('Chapter 2')
  await button('Create folder').click()
  await expect(page.getByText('Empty folder')).toBeVisible()
  await button('Grid view').click()
  const dataTransfer = await page.evaluateHandle(() => {
    const data = new DataTransfer()
    data.items.add(new File(['notes'], 'chapter.txt', { type: 'text/plain' }))
    data.items.add(new File(['bad'], 'bad.exe'))
    return data
  })
  await page.getByRole('region', { name: 'Folder contents' }).dispatchEvent('drop', { dataTransfer })
  await expect(page.getByText(/File type is not supported/)).toBeVisible()
  await expect(button('chapter.txt')).toBeEnabled()
  await page.getByRole('navigation', { name: 'Folder path' }).getByText('Course materials').click()
  await page.getByRole('searchbox', { name: 'Search library' }).fill('chapter.txt')
  await expect(page.getByText('No results')).toBeVisible()
  await page.getByRole('combobox', { name: 'Search scope' }).click()
  await page.getByRole('option', { name: 'All folders' }).click()
  await button('My library / Course materials / Chapter 2').click()
  await expect(button('chapter.txt')).toBeVisible()
  await button('List view').click()
  await expect(page.getByRole('row').filter({ hasText: 'chapter.txt' })).toBeVisible()
})
test('inherit the library folder and create a nested upload destination', async ({ page }) => {
  await page.goto('/sources')
  await page.getByRole('button', { name: 'Course materials', exact: true }).click()
  await page.getByRole('link', { name: 'Upload files' }).click()
  await page.getByRole('button', { name: 'Choose folder: My library/Course materials' }).click()
  await page.getByRole('button', { name: 'Chapter 1', exact: true }).click()
  await page.getByRole('button', { name: 'New folder' }).click()
  await page.getByLabel('Folder name').fill('Notes')
  await page.getByRole('button', { name: 'Create folder' }).click()
  await page.getByRole('button', { name: 'Use folder' }).click()
  await expect(page.locator('input[type=file]')).toBeEnabled()
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'nested.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') })
  await expect(page.getByText(/Chapter 1\/Notes · Algorithms/)).toBeVisible()
  await page.getByRole('link', { name: 'View library' }).click()
  await expect(page.getByRole('button', { name: 'nested.txt', exact: true })).toBeVisible()
  await page.getByRole('navigation', { name: 'Folder path' }).getByText('My library').click()
  await expect(page.getByRole('button', { name: 'nested.txt', exact: true })).toHaveCount(0)
})
test('retry appears below the message on every Sources route', async ({ page }) => {
  for (const path of ['/sources', '/sources/upload', '/sources/search']) {
    await page.goto(path + '?state=error')
    const button = page.getByRole('button', { name: 'Try again' })
    await expect(button).toBeVisible()
    const text = await page.getByText('Could not load workspace content.', { exact: true }).boundingBox()
    expect((await button.boundingBox())!.y - text!.y - text!.height).toBeGreaterThanOrEqual(10)
    await button.click()
    await expect(button).toHaveCount(0)
  }
})
