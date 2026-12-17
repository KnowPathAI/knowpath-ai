import { expect, test } from '@playwright/test'

test('searchable selectors work with keyboard and preserve filter state', async ({ page }) => {
  await page.goto('/design/collections')
  await page.getByRole('button', { name: 'Single resource', exact: true }).click()
  const search = page.getByRole('combobox', { name: 'Search Single resource' })
  await expect(search).toBeFocused()
  await search.fill('regular')
  await search.press('Enter')
  await expect(page.getByRole('button', { name: 'Single resource', exact: true })).toHaveText('Regularization')
  await page.getByRole('button', { name: 'Source types', exact: true }).click()
  await page.getByRole('option', { name: 'PDF', exact: true }).click()
  await expect(page.getByRole('option', { name: 'PDF', exact: true })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Remove PDF' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Remove PDF' })).toHaveCount(0)
})

test('tables paginate, retain selection and show recoverable loading errors', async ({ page }) => {
  await page.goto('/design/collections')
  await page.getByRole('checkbox', { name: 'Select Lecture 01.pdf', exact: true }).check()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByText('6–10 of 16', { exact: true })).toBeVisible()
  await expect(page.getByText('1 selected', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Previous', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: 'Select Lecture 01.pdf', exact: true })).toBeChecked()
  await page.getByRole('combobox', { name: 'Table state' }).click()
  await page.getByRole('option', { name: 'error', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText(/sample loading error/)
  await page.getByRole('button', { name: 'Try again', exact: true }).click()
  await expect(page.getByRole('table')).toBeVisible()
})

test('resource bulk selection respects limits and unavailable resources', async ({ page }) => {
  await page.goto('/design/collections')
  const picker = page.getByRole('region', { name: 'Resources', exact: true })
  await picker.getByRole('button', { name: 'Select visible' }).click()
  await expect(picker.getByRole('checkbox', { checked: true })).toHaveCount(3)
  await expect(picker.getByRole('checkbox', { name: /Restricted research notes/ })).toBeDisabled()
  await picker.getByRole('button', { name: 'Clear selection' }).click()
  await expect(picker.getByRole('checkbox', { checked: true })).toHaveCount(0)
})

test('file selection reports invalid files and updates upload display states', async ({ page }) => {
  await page.goto('/design/files')
  const input = page.locator('input[type="file"]')
  await input.setInputFiles({
    name: 'invalid.exe',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from('invalid'),
  })
  await expect(page.getByRole('alert').filter({ hasText: 'File type is not supported.' })).toBeVisible()
  await input.setInputFiles({ name: 'test-notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('sample pdf') })
  await expect(page.getByText('test-notes.pdf', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Simulate upload' }).click()
  await expect(page.getByRole('progressbar', { name: 'Upload progress for test-notes.pdf' })).toHaveAttribute(
    'aria-valuenow',
    '45',
  )
  await page.getByRole('button', { name: 'Finish uploads' }).click()
  await expect(page.getByRole('progressbar', { name: 'Upload progress for test-notes.pdf' })).toHaveCount(0)
})

test('confirmation, validation and one-time secrets expose usable states', async ({ page }) => {
  await page.goto('/design/workflows')
  await page.getByLabel('Simulate action failure').check()
  await page.getByRole('button', { name: 'Delete sample source' }).click()
  const dialog = page.getByRole('alertdialog')
  await dialog.getByRole('button', { name: 'Delete source', exact: true }).click()
  await expect(dialog.getByRole('alert')).toHaveText(/could not be completed/)
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: 'Save workspace', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Workspace name', exact: true })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await expect(page.getByRole('alert')).toHaveText('Enter a workspace name.')
  const secret = page.getByText('One-time sample token', { exact: true }).locator('..')
  await expect(secret.getByText('sample_one_time_token', { exact: true })).toHaveCount(0)
  await secret.getByRole('button', { name: 'Reveal secret' }).click()
  await expect(secret.getByText('sample_one_time_token', { exact: true })).toBeVisible()
  await secret.getByRole('button', { name: 'Hide secret' }).click()
  await expect(page.getByText(/One-time sample token is hidden/)).toBeVisible()
  await page.getByRole('button', { name: 'Leave sample editor' }).click()
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByRole('dialog').getByRole('alert')).toHaveText(/could not be saved/)
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
