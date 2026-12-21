import { expect, test } from '@playwright/test'

const routes = [
  '/qa',
  '/wiki',
  '/graph',
  '/sources',
  '/sources/upload',
  '/sources/search',
  '/study',
  '/study/paths',

  '/study/paths/generalization/learn',
  '/study/paths/generalization/learn?step=overfitting&mode=quiz',
  '/study/paths/generalization/learn?step=overfitting&mode=explain',
  '/study/paths/new',
  '/studio',
  '/studio/video',
  '/admin',
  '/admin/monitoring',
  '/mcp',
  '/account',
  '/workspace',
  '/wiki/edit',
  '/wiki/revisions',
  '/wiki/lint',
  '/prompts',
  '/prompts/new',
  '/models',
  '/home',
  '/store/plugins',
  '/store/mcps',
  '/store/skills',
  '/store/plugins/new',
  '/settings',
  '/welcome',
  '/login',
  '/register',
  '/forgot-password',
  '/public/example',
  '/design/colors',
  '/design/input',
  '/design/navigation',
  '/design/display',
  '/design/feedback',
  '/design/dashboard',
  '/design/graph',
  '/design/kpa',
  '/design/patterns',
  '/design/collections',
  '/design/files',
  '/design/workflows',
  '/nowhere',
  '/403',
  '/500',
]

for (const theme of ['light', 'dark']) {
  test(`routes keep controls and button text within their horizontal space (${theme})`, async ({ page }) => {
    test.setTimeout(90000)
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const route of routes) {
      await page.goto(route)
      await expect(page.locator('#root')).not.toBeEmpty()
      const issues = await page.evaluate(() => {
        const problems: string[] = []
        for (const control of document.querySelectorAll<HTMLElement>(
          'button, input, textarea, [role="combobox"], h1',
        )) {
          const box = control.getBoundingClientRect()
          if (!box.width || !box.height || getComputedStyle(control).visibility === 'hidden') continue
          // Wiki tabs deliberately scroll horizontally to retain complete page titles.
          const tabs = control.closest('[role="tablist"]')
          if (tabs && tabs.scrollWidth > tabs.clientWidth) continue
          // Wide data tables retain their columns in an explicitly scrollable container.
          const tableViewport = control.closest('[data-slot="table"]')?.parentElement
          if (
            tableViewport &&
            tableViewport.scrollWidth > tableViewport.clientWidth &&
            getComputedStyle(tableViewport).overflowX === 'auto'
          )
            continue
          if (box.left < -1 || box.right > innerWidth + 1)
            problems.push(`Outside viewport: ${control.outerHTML.slice(0, 180)}`)
          if (control.matches('button') && control.scrollWidth > control.clientWidth + 2)
            problems.push(`Button text overflow: ${control.textContent}`)
        }
        return problems
      })
      expect(issues, `${theme} ${route}`).toEqual([])
    }
    expect(errors).toEqual([])
  })
}
