import { expect, test } from '@playwright/test'

test('wiki read, edit, wikilink, save, compare and restore', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/wiki?page=overfitting')
  await expect(page.getByRole('heading', { name: 'Overfitting', exact: true, level: 2 })).toBeVisible()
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
  await page.getByRole('button', { name: 'More page actions', exact: true }).click()
  await page.getByRole('menuitem', { name: 'History', exact: true }).click()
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
  await page.getByRole('button', { name: 'Graph settings', exact: true }).click()
  await page.getByRole('checkbox', { name: /Concepts/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByText('No pages match these filters')).toBeVisible()
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click()
  await page.getByRole('button', { name: 'Global view', exact: true }).click()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await page.getByRole('button', { name: 'Reset view', exact: true }).click()
  const canvas = page.getByRole('group', { name: /^Knowledge graph\./ })
  const initialTransform = await canvas.locator(':scope > g').getAttribute('transform')
  await canvas.focus()
  await canvas.press('ArrowRight')
  await expect(canvas.locator(':scope > g')).not.toHaveAttribute('transform', initialTransform!)
  await canvas.press('+')
  await page.getByRole('button', { name: 'Reset view', exact: true }).click()
  await page.getByRole('button', { name: 'Read Overfitting', exact: true }).focus()
  await page.getByRole('button', { name: 'Read Overfitting', exact: true }).press('Enter')
  await expect(page).toHaveURL(/\/wiki\?page=overfitting/)
  await expect(page.getByRole('heading', { name: 'Overfitting', exact: true, level: 2 })).toBeVisible()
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

test('saving preserves Markdown whitespace through reader, editor and revision history', async ({ page }) => {
  await page.goto('/wiki/edit?page=overfitting')
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true })
  const markdown = '    print(42)\n\nTrailing spaces  \nNext line\n\n'
  await editor.fill(markdown)
  await expect(page.locator('article pre code')).toHaveText('print(42)\n')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(editor).toHaveValue(markdown)
  await expect(page.getByRole('button', { name: 'Save changes', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Read page', exact: true }).click()
  await expect(page.locator('article pre code')).toHaveText('print(42)\n')
  await page.getByRole('button', { name: 'More page actions', exact: true }).click()
  await page.getByRole('menuitem', { name: 'History', exact: true }).click()
  const current = page.getByRole('heading', { name: 'Current page', exact: true }).locator('..').locator('pre')
  await expect(current).toContainText('    print(42)')
  await page.getByRole('link', { name: 'Read page', exact: true }).click()
  await page.getByRole('link', { name: 'Edit page', exact: true }).click()
  await expect(editor).toHaveValue(markdown)
  await editor.fill(' \n\t  ')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByText('Write some content before saving.', { exact: true })).toBeVisible()
})

test('wikilink completion replaces a closed title at the caret and preserves an unclosed suffix', async ({ page }) => {
  await page.goto('/wiki/edit?page=overfitting')
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true })
  for (const [source, expected] of [
    ['[[Regularization]] and more', '[[Regularization]] and more'],
    ['[[Reg and more', '[[Regularization]] and more'],
  ]) {
    await editor.fill(source)
    await editor.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(0, 0))
    for (let i = 0; i < 5; i++) await editor.press('ArrowRight')
    await expect(page.getByRole('option', { name: 'Regularization', exact: true })).toBeVisible()
    await editor.press('Enter')
    await expect(editor).toHaveValue(expected)
  }
})

test('long diff backgrounds cover the entire line after horizontal scrolling', async ({ page }) => {
  await page.goto('/wiki/edit?page=overfitting')
  await page.getByRole('textbox', { name: 'Markdown', exact: true }).fill(`Long line ${'content '.repeat(150)}`)
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await page.getByRole('button', { name: 'History', exact: true }).click()
  const scroller = page
    .getByRole('heading', { name: 'Current page', exact: true })
    .locator('..')
    .locator('pre')
    .locator('..')
  const dimensions = await scroller.evaluate((element) => {
    element.scrollLeft = element.scrollWidth
    const line = element.querySelector('.bg-success-soft')!
    const bounds = line.getBoundingClientRect()
    const viewport = element.getBoundingClientRect()
    return {
      scrollable: element.scrollWidth > element.clientWidth,
      scrolled: element.scrollLeft > 0,
      covers: bounds.left <= viewport.left && bounds.right >= viewport.right - 16,
    }
  })
  expect(dimensions).toEqual({ scrollable: true, scrolled: true, covers: true })
})

test('task scroll containers stay within the content area and graph uses available height', async ({ page }) => {
  for (const route of ['/wiki', '/wiki/edit', '/wiki/revisions', '/wiki/lint', '/graph']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const bounds = await page.locator('main').evaluate((main) => {
      const region = main.getBoundingClientRect()
      return {
        ownScroll: main.scrollHeight > main.clientHeight + 1,
        outside: [...main.querySelectorAll('*')].filter((element) => {
          const style = getComputedStyle(element)
          if (!['auto', 'scroll'].includes(style.overflowY)) return false
          // Nested scrollers are clipped by their owning content region.
          let parent = element.parentElement
          while (parent && parent !== main) {
            if (['auto', 'scroll', 'hidden'].includes(getComputedStyle(parent).overflowY)) return false
            parent = parent.parentElement
          }
          const box = element.getBoundingClientRect()
          return (
            box.width > 0 &&
            box.height > 0 &&
            (box.left < region.left - 1 ||
              box.right > region.right + 1 ||
              box.top < region.top - 1 ||
              box.bottom > region.bottom + 1)
          )
        }).length,
      }
    })
    expect(bounds).toEqual({ ownScroll: false, outside: 0 })
    if (route === '/graph') {
      const canvas = await page.getByRole('group', { name: /^Knowledge graph\./ }).boundingBox()
      const main = await page.locator('main').boundingBox()
      expect(canvas!.height).toBeGreaterThan(main!.height * 0.6)
      const label = page.locator('svg[aria-label^="Knowledge graph."] text').first()
      expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(14)
    }
  }
})

test('wiki tools have tooltips and quality links expose hover and keyboard focus states', async ({ page }) => {
  await page.goto('/wiki')
  await page.getByRole('button', { name: 'More page actions', exact: true }).hover()
  await expect(page.getByRole('tooltip', { name: 'More page actions', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'More page actions', exact: true }).click()
  await expect(page.getByRole('menuitem')).toHaveText(['Graph', 'Lint report', 'History', 'Links'])
  await page.getByRole('menuitem', { name: 'Links', exact: true }).click()
  const linkedPage = page.getByRole('link', { name: 'Regularization', exact: true }).first()
  const idle = await linkedPage.evaluate((element) => getComputedStyle(element).backgroundColor)
  await linkedPage.hover()
  await expect.poll(() => linkedPage.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(idle)
  await linkedPage.focus()
  await expect(linkedPage).toBeFocused()
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await page.getByRole('button', { name: 'More page actions', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Lint report', exact: true }).click()
  await expect(
    page.getByText(
      'Check wiki quality, review each finding against its sources, then edit the affected page. Use Graph to explore connections.',
    ),
  ).toBeVisible()
  const tabs = page.getByRole('tablist', { name: 'Issue category' })
  expect(
    await tabs.evaluate((element) => ({
      vertical: element.scrollHeight > element.clientHeight + 1,
      overflow: getComputedStyle(element).overflowY,
    })),
  ).toEqual({ vertical: false, overflow: 'hidden' })
  const pageLink = page.getByRole('link', { name: 'Train-test Split', exact: true })
  const before = await pageLink.evaluate((element) => getComputedStyle(element).backgroundColor)
  await pageLink.hover()
  await expect.poll(() => pageLink.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(before)
  await pageLink.focus()
  await expect(pageLink).toBeFocused()
})

test('wiki breadcrumb opens its folder and history arrows navigate back and forward', async ({ page }) => {
  await page.goto('/wiki?page=overfitting')
  const breadcrumb = page.getByRole('navigation', { name: 'Wiki breadcrumb' })
  await expect(breadcrumb.getByRole('link', { name: 'Overfitting', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(page.getByText(/Sample workspace/)).toHaveCount(0)
  await breadcrumb.getByRole('link', { name: 'Concepts', exact: true }).click()
  await expect(page).toHaveURL(/folder=concept/)
  await page.getByRole('link', { name: 'Regularization', exact: true }).click()
  await expect(page).toHaveURL(/page=regularization/)
  await page.getByRole('button', { name: 'Go back', exact: true }).click()
  await expect(page).toHaveURL(/folder=concept/)
  await page.getByRole('button', { name: 'Go forward', exact: true }).click()
  await expect(page).toHaveURL(/page=regularization/)
})

test('reading and editing modes show adjacent accessible book and pencil controls', async ({ page }) => {
  await page.goto('/wiki?page=overfitting')
  await expect(page.getByRole('button', { name: 'Reading mode', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const edit = page.getByRole('link', { name: 'Edit page', exact: true })
  await expect(edit).toHaveText('')
  await edit.hover()
  await expect(page.getByRole('tooltip', { name: 'Edit page', exact: true })).toBeVisible()
  await edit.click()
  await expect(page.getByRole('button', { name: 'Editing mode', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Read page', exact: true }).click()
  await expect(page).toHaveURL(/wiki\?page=overfitting/)
})

test('new folders and pages appear in the wiki tree and survive navigation until reload', async ({ page }) => {
  await page.goto('/wiki?page=overfitting')
  const sidebarToggle = page.getByRole('button', { name: 'Wiki pages', exact: true })
  if (await sidebarToggle.isVisible()) await sidebarToggle.click()
  await page.getByRole('button', { name: 'New folder', exact: true }).hover()
  await expect(page.getByRole('tooltip', { name: 'New folder', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'New folder', exact: true }).click()
  await page.getByRole('textbox', { name: 'Folder name', exact: true }).fill('Research')
  await page.getByRole('button', { name: 'Create folder', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Research 0', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'New page', exact: true }).click()
  await page.getByRole('textbox', { name: 'Page title', exact: true }).fill('First draft')
  await expect(page.getByRole('combobox', { name: 'Folder', exact: true })).toHaveText('Research')
  await page.getByRole('button', { name: 'Create page', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Research 1', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'First draft', exact: true })).toBeVisible()
  const folderButton = page.getByRole('button', { name: 'Research 1', exact: true })
  await folderButton.click()
  await expect(folderButton).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('button', { name: 'First draft', exact: true })).toHaveCount(0)
  await folderButton.click()
  await expect(folderButton).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('button', { name: 'First draft', exact: true })).toBeVisible()
  if (await page.getByRole('dialog', { name: 'Wiki pages', exact: true }).isVisible())
    await page.keyboard.press('Escape')
  const draftUrl = page.url()
  await expect(page.getByRole('heading', { name: 'First draft', level: 2, exact: true }).first()).toBeVisible()
  const breadcrumb = page.getByRole('navigation', { name: 'Wiki breadcrumb' })
  await breadcrumb.getByRole('link', { name: 'Research', exact: true }).click()
  await page.getByRole('link', { name: 'First draft', exact: true }).click()
  await expect(page).toHaveURL(draftUrl)
  await page.getByRole('link', { name: 'Edit page', exact: true }).click()
  await page.getByRole('textbox', { name: 'Markdown', exact: true }).fill('## Saved new page')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await page.getByRole('button', { name: 'Read page', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Saved new page', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Page not found', { exact: true })).toBeVisible()
})

test('creation validates duplicate names and cancellation leaves the wiki unchanged', async ({ page }) => {
  await page.goto('/wiki')
  const sidebarToggle = page.getByRole('button', { name: 'Wiki pages', exact: true })
  if (await sidebarToggle.isVisible()) await sidebarToggle.click()
  await page.getByRole('button', { name: 'New folder', exact: true }).click()
  await page.getByRole('textbox', { name: 'Folder name', exact: true }).fill('Concepts')
  await page.getByRole('button', { name: 'Create folder', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('A folder with this name already exists.')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.getByRole('button', { name: 'New page', exact: true }).click()
  await page.getByRole('textbox', { name: 'Page title', exact: true }).fill('Overfitting')
  await page.getByRole('button', { name: 'Create page', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('A page with this name already exists.')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Concepts 5', exact: true })).toBeVisible()
})

test('graph wheel zoom keeps the cursor anchored, clamps zoom and prevents page scrolling', async ({ page }) => {
  await page.goto('/graph?page=overfitting')
  const canvas = page.getByRole('group', { name: /^Knowledge graph\./ })
  const box = (await canvas.boundingBox())!
  await expect
    .poll(() =>
      canvas.evaluate(
        (element) =>
          Math.abs((element as SVGSVGElement).viewBox.baseVal.width - element.getBoundingClientRect().width) < 1,
      ),
    )
    .toBe(true)
  const pointer = { x: Math.round(box.x + box.width * 0.65), y: Math.round(box.y + box.height * 0.4) }
  const worldAtPointer = () =>
    canvas.locator(':scope > g').evaluate((group, point) => {
      const matrix = (group as SVGGraphicsElement).getScreenCTM()!
      const world = new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse())
      return { x: world.x, y: world.y }
    }, pointer)
  const before = await worldAtPointer()
  const initial = await canvas.locator(':scope > g').getAttribute('transform')
  await page.evaluate(() => {
    const svg = document.querySelector('svg[aria-label^="Knowledge graph."]')!
    svg.addEventListener('wheel', (event) => {
      svg.setAttribute('data-wheel-canceled', String(event.defaultPrevented))
    })
  })
  await page.mouse.move(pointer.x, pointer.y)
  await page.mouse.wheel(0, -200)
  await expect(canvas.locator(':scope > g')).not.toHaveAttribute('transform', initial!)
  await expect(canvas).toHaveAttribute('data-wheel-canceled', 'true')
  const after = await worldAtPointer()
  expect(after.x).toBeCloseTo(before.x, 3)
  expect(after.y).toBeCloseTo(before.y, 3)
  await page.mouse.wheel(0, -10000)
  await expect(canvas.locator(':scope > g')).toHaveAttribute('transform', /scale\(2\.5\)/)
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeDisabled()
  await page.mouse.wheel(0, 10000)
  await expect(canvas.locator(':scope > g')).toHaveAttribute('transform', /scale\(0\.6\)/)
  await expect(page.getByRole('button', { name: 'Zoom out', exact: true })).toBeDisabled()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.getByRole('button', { name: 'Reset view', exact: true }).click()
  await expect(canvas.locator(':scope > g')).toHaveAttribute('transform', initial!)
  await canvas.focus()
  await canvas.press('ArrowRight')
  await expect(canvas.locator(':scope > g')).not.toHaveAttribute('transform', initial!)
  await canvas.press('+')
  await expect(canvas.locator(':scope > g')).toHaveAttribute('transform', /scale\(1\.2\)/)
})

test('graph node clicks open wiki directly while the details button keeps the graph open', async ({ page }) => {
  await page.goto('/graph?page=overfitting')
  await page.getByRole('button', { name: 'Read Overfitting', exact: true }).click()
  await expect(page).toHaveURL(/wiki\?page=overfitting/)
  await expect(page.getByRole('heading', { name: 'Overfitting', level: 2, exact: true })).toBeVisible()
  await page.goBack()
  await page.getByRole('button', { name: 'Page details', exact: true }).click()
  await expect(page).toHaveURL(/graph\?page=overfitting/)
  await expect(page.getByRole('link', { name: 'Read wiki page', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Read wiki page', exact: true }).click()
  await expect(page).toHaveURL(/wiki\?page=overfitting/)
})

test('long created page and folder names remain readable without overlapping breadcrumbs', async ({ page }) => {
  await page.goto('/wiki')
  const sidebarToggle = page.getByRole('button', { name: 'Wiki pages', exact: true })
  if (await sidebarToggle.isVisible()) await sidebarToggle.click()
  await page.getByRole('button', { name: 'New folder', exact: true }).click()
  await page.getByRole('textbox', { name: 'Folder name', exact: true }).fill('Folder'.repeat(16))
  await page.getByRole('button', { name: 'Create folder', exact: true }).click()
  await page.getByRole('button', { name: 'New page', exact: true }).click()
  await page.getByRole('textbox', { name: 'Page title', exact: true }).fill('Page'.repeat(25))
  await page.getByRole('button', { name: 'Create page', exact: true }).click()
  if (await page.getByRole('dialog', { name: 'Wiki pages', exact: true }).isVisible())
    await page.keyboard.press('Escape')
  const breadcrumb = page.getByRole('navigation', { name: 'Wiki breadcrumb' })
  const links = breadcrumb.getByRole('link')
  const folder = (await links.nth(0).boundingBox())!
  const title = (await links.nth(1).boundingBox())!
  expect(folder.x + folder.width).toBeLessThanOrEqual(title.x)
  expect(
    await page
      .locator('main')
      .evaluate((element) =>
        [...element.querySelectorAll('header, article')].every((item) => item.scrollWidth <= item.clientWidth + 1),
      ),
  ).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
