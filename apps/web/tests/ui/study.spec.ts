import { expect, test, type Page } from '@playwright/test'

test('study screens support loading, empty and recoverable error states', async ({ page }) => {
  for (const route of ['', '/paths', '/paths/generalization/learn']) {
    await page.goto('/study' + route + '?state=loading')
    await expect(page.getByRole('status', { name: 'Loading study content' })).toBeVisible()
    await page.goto('/study' + route + '?state=empty')
    await expect(page.getByText('Nothing to study yet')).toBeVisible()
    await page.goto('/study' + route + '?state=error')
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByText('Could not load study content')).toHaveCount(0)
  }
})

test('study has a left menu and the home screen leads into a step', async ({ page }) => {
  await page.goto('/study')
  const menu = page.getByRole('button', { name: 'Study', exact: true })
  if (await menu.isVisible()) await menu.click()
  for (const name of ['Learning paths']) await expect(page.getByRole('link', { name, exact: true })).toBeVisible()
  if (await page.getByRole('dialog').isVisible()) await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.getByText('4 days', { exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Recent activity' }).getByRole('link')).toHaveCount(3)
  await page.getByRole('region', { name: 'Continue learning' }).getByRole('link').first().click()
  await expect(page.getByRole('button', { name: 'New' })).toBeVisible()
})

test('flashcards flip, move on without grading and toggle the animation', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=overfitting&mode=cards')
  await expect(page.getByText('Card 1 of 3')).toBeVisible()
  await expect(page.getByRole('button', { name: /^(Again|Hard|Good|Easy)/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Flip animation' }).click()
  await expect(page.getByRole('button', { name: 'Flip animation' })).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect(page.getByText('Source · Overfitting')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Card 2 of 3')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Show answer' })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Finish' }).click()
  await expect(page.getByRole('heading', { name: 'All cards viewed' })).toBeVisible()
  await page.getByRole('button', { name: 'Study again' }).click()
  await expect(page.getByText('Card 1 of 3')).toBeVisible()
  await page.getByRole('button', { name: 'Shuffle' }).click()
  await expect(page.getByText('Card 1 of 3')).toBeVisible()
})

test('library creates a new quiz from a source', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn')
  await page.getByRole('button', { name: 'New' }).click()
  await page.getByRole('menuitem', { name: 'Quiz' }).click()
  await page.getByLabel('Name').fill('Chapter 3 check')
  await page.getByRole('radio', { name: /Week 4 lecture/ }).check()
  await page.getByRole('button', { name: 'Generate' }).click()
  await expect(page.getByRole('link', { name: /Chapter 3 check/ })).toBeVisible()
  await page.getByRole('link', { name: /Chapter 3 check/ }).click()
  await expect(page.getByText('Chapter 3 check')).toBeVisible()
})

test('library lists named decks, quizzes and exercises', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn')
  await expect(page.getByRole('link', { name: /Spot the overfit model/ })).toBeVisible()
  await page.getByRole('tab', { name: 'Feynman' }).click()
  await page.getByRole('link', { name: /Explain the generalization gap/ }).click()
  await expect(page.getByLabel('Your explanation')).toBeVisible()
})

test('feynman chat shows review steps then sample feedback', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=overfitting&mode=explain')
  await page.getByRole('button', { name: 'Use the sample explanation' }).click()
  await page.getByRole('button', { name: 'Send explanation' }).click()
  await expect(page.getByText('Reviewing your explanation…')).toBeVisible()
  await expect(page.getByText('Reviewed in 3 steps')).toBeVisible()
  await expect(page.getByText('Correct · Training noise')).toBeVisible()
  await expect(page.getByText(/of 3 ideas right/)).toBeVisible()
  await expect(
    page
      .getByRole('complementary', { name: 'Past explanations' })
      .or(page.getByRole('button', { name: /History \(1\)/ }))
      .first(),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Source · Overfitting' }).first().click()
  await expect(page.getByRole('dialog')).toContainText('An overfit model learns noise')
})

// Overfitting quiz: choice, true/false, choice, fill in, match.
async function answerQuiz(page: Page, correct: boolean[]) {
  const answers = page.getByRole('group', { name: 'Answers' })
  const defs = [
    'Measured on examples the model learned from',
    'Measured on held-out data used for tuning',
    'Kept back for the final evaluation',
  ]
  for (const [index, ok] of correct.entries()) {
    if (index === 0)
      await answers
        .getByRole('button')
        .nth(ok ? 0 : 1)
        .click()
    if (index === 1) await answers.getByRole('button', { name: ok ? 'False' : 'True' }).click()
    if (index === 2)
      await answers
        .getByRole('button')
        .nth(ok ? 2 : 0)
        .click()
    if (index === 3) {
      await page.getByLabel('Your answer').fill(ok ? ' Validation ' : 'training')
      await page.getByRole('button', { name: 'Check' }).click()
    }
    if (index === 4) {
      const terms = page.getByRole('group', { name: 'Terms' }).getByRole('button')
      const meanings = page.getByRole('group', { name: 'Meanings' })
      for (const term of [0, 1, 2]) {
        await terms.nth(term).click()
        await meanings.getByRole('button', { name: defs[ok ? term : (term + 1) % 3] }).click()
      }
      await page.getByRole('button', { name: 'Check' }).click()
    }
    await expect(page.getByRole('status').getByText(ok ? 'Correct' : 'Not quite', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: index === correct.length - 1 ? 'See result' : 'Continue' }).click()
  }
}

test('quiz passes a topic and shows a review list', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=overfitting&mode=quiz')
  await answerQuiz(page, [false, false, true, true, true])
  await expect(page.getByText('3 of 5 correct · Reach 80% to complete this topic.')).toBeVisible()
  await page.getByRole('button', { name: 'Practice 2 missed' }).click()
  await answerQuiz(page, [true, true])
  await expect(page.getByText('2 of 2 correct · Practice does not change your score.')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await answerQuiz(page, [true, true, true, true, true])
  await expect(page.getByText('5 of 5 correct · Topic complete.')).toBeVisible()
  await page.getByRole('button', { name: 'Why?' }).first().click()
  await expect(page.getByRole('button', { name: 'Hide explanation' })).toBeVisible()
  await page.getByRole('link', { name: 'Library' }).click()
  await expect(page.getByRole('button', { name: 'New' })).toBeVisible()
  await expect(page.getByText('Passed · 100%')).toBeVisible()
})
