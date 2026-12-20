import { expect, test } from '@playwright/test'

test('six study screens support loading, empty and recoverable error states', async ({ page }) => {
  for (const route of ['', '/roadmap', '/quiz', '/flashcards', '/feynman', '/memory']) {
    await page.goto('/study' + route + '?state=loading')
    await expect(page.getByRole('status', { name: 'Loading study content' })).toBeVisible()
    await page.goto('/study' + route + '?state=empty')
    await expect(page.getByText('Nothing to study yet')).toBeVisible()
    await page.goto('/study' + route + '?state=error')
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByText('Could not load study content')).toHaveCount(0)
  }
})

test('sample feedback and card review are interactive', async ({ page }) => {
  await page.goto('/study/feynman')
  await page.getByRole('button', { name: 'Use sample explanation' }).click()
  await page.getByRole('button', { name: 'View sample feedback' }).click()
  await expect(page.getByRole('region', { name: 'Feynman feedback' })).toBeVisible()
  await page.goto('/study/flashcards')
  await page.getByRole('button', { name: 'Reveal answer' }).click()
  await page.getByRole('button', { name: 'Again', exact: true }).click()
  await expect(page.getByText('3 cards left today')).toBeVisible()
  await page.getByRole('button', { name: 'Reveal answer' }).click()
  await page.getByRole('button', { name: 'Good', exact: true }).click()
  await expect(page.getByText('2 cards left today')).toBeVisible()
})

test('quiz threshold keeps later steps locked until a passing attempt', async ({ page }) => {
  await page.goto('/study/quiz?topic=regularization')
  await expect(page.getByText('This step is locked')).toBeVisible()
  await page.goto('/study/quiz')
  async function answerQuiz(answers: number[]) {
    for (const [index, answer] of answers.entries()) {
      await page.getByRole('radio').nth(answer).check()
      await page.getByRole('button', { name: index === 4 ? 'Finish quiz' : 'Next question' }).click()
    }
  }
  await answerQuiz([0, 1, 2, 1, 0])
  await expect(page.getByText('60% · Reach 80% to unlock the next step.')).toBeVisible()
  await page.getByRole('button', { name: 'Try quiz again' }).click()
  await answerQuiz([0, 1, 2, 0, 0])
  await expect(page.getByText('80% · Next step unlocked.')).toBeVisible()
  await page.getByRole('link', { name: 'Back to roadmap' }).click()
  await expect(page.getByText('Completed', { exact: true })).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Start quiz' })).toHaveCount(1)
  const studyMenu = page.getByRole('button', { name: 'Study space', exact: true })
  if (await studyMenu.isVisible()) await studyMenu.click()
  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  const mastery = page.getByRole('region', { name: 'Concept mastery' })
  await expect(mastery.getByText('70% · 2 attempts')).toBeVisible()
  const history = page.getByRole('region', { name: 'Learning history' })
  await expect(history.getByText('Quiz completed')).toHaveCount(2)
  await expect(history.getByText('60%', { exact: true })).toBeVisible()
  await expect(history.getByText('80%', { exact: true })).toBeVisible()
})

test('memory edits and deletions apply within the session', async ({ page }) => {
  await page.goto('/study/memory')
  await page.getByRole('button', { name: 'Edit', exact: true }).click()
  await page.getByLabel('Memory content').fill('   ')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Enter memory content.')).toBeVisible()
  await page.getByLabel('Memory content').fill('Practice validation scores first.')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Practice validation scores first.')).toBeVisible()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Delete memory', exact: true }).click()
  await expect(page.getByText('No memory in this layer')).toBeVisible()
})

test('sources show the matching passage and drafts are separate from sample feedback', async ({ page }) => {
  await page.goto('/study/feynman')
  await page.getByLabel('Your explanation').fill('My own explanation is a draft that should be kept.')
  await page.getByRole('button', { name: 'View sample feedback' }).click()
  await expect(page.getByRole('heading', { name: 'Sample explanation being reviewed' })).toBeVisible()
  await expect(page.getByLabel('Your explanation')).toHaveValue('My own explanation is a draft that should be kept.')
  await page.getByRole('button', { name: 'Source · Overfitting' }).first().click()
  await expect(page.getByRole('dialog')).toContainText('An overfit model learns noise')
})
