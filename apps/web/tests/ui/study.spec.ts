import { expect, test, type Locator, type Page } from '@playwright/test'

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

test('flashcards flip and move on without grading or an animation toggle', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=overfitting&mode=cards')
  await expect(page.getByText('Card 1 of 3')).toBeVisible()
  await expect(page.getByRole('button', { name: /^(Again|Hard|Good|Easy)/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Flip animation' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect(page.getByText('Source · Overfitting')).toBeVisible()
  await expect(page.getByText('Back to question', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Show question' }).click()
  await expect(page.getByRole('button', { name: 'Show answer' })).toBeVisible()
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

for (const preference of ['no-preference', 'reduce'] as const) {
  test(`flashcard motion follows the system preference: ${preference}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: preference })
    await page.goto('/study/paths/generalization/learn?step=overfitting&mode=cards')
    const card = page.locator('[data-flip-card]')
    const motion = await card.evaluate((element) => {
      const style = getComputedStyle(element)
      return { property: style.transitionProperty, seconds: parseFloat(style.transitionDuration) }
    })
    if (preference === 'reduce') {
      expect(motion.property).toBe('none')
    } else {
      expect(motion.property).toContain('transform')
      expect(motion.seconds).toBeCloseTo(0.7)
    }
    await page.getByRole('button', { name: 'Show answer' }).click()
    if (preference === 'reduce') {
      const immediate = await card.evaluate((element) => ({
        rotation: Math.round(new DOMMatrix(getComputedStyle(element).transform).m11),
        animations: element.getAnimations().length,
      }))
      expect(immediate).toEqual({ rotation: -1, animations: 0 })
    } else {
      await expect
        .poll(() =>
          card.evaluate((element) => Math.round(new DOMMatrix(getComputedStyle(element).transform).m11 * 1000) / 1000),
        )
        .toBe(-1)
    }
    await expect(page.getByRole('button', { name: 'Show question' })).toBeVisible()
    await page.getByRole('button', { name: 'Show question' }).click()
    await expect(page.getByRole('button', { name: 'Show answer' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Flip animation' })).toHaveCount(0)
    await expect(page.getByText('Back to question', { exact: true })).toHaveCount(0)
  })
}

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
  await expect(page.getByText('Preparing sample feedback…')).toBeVisible()
  await expect(page.getByText('Keep · Training noise')).toBeVisible()
  await expect(page.getByText(/of 3 ideas correct/)).toBeVisible()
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
  await expect(page.getByRole('region', { name: 'Quiz result' }).getByRole('heading', { level: 1 })).toBeInViewport()
  await expect(page.getByText('3 of 5 correct · 2 to review')).toBeVisible()
  await expect(page.getByText('Reach 80% to complete this topic. All library items are open.')).toBeVisible()
  await page.getByRole('button', { name: 'Practice 2 missed' }).click()
  await answerQuiz(page, [true, true])
  await expect(
    page.getByText('Practice does not change your score. Take the full quiz to update your best.'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await answerQuiz(page, [true, true, true, true, true])
  await expect(page.getByText('5 of 5 correct · 0 to review')).toBeVisible()
  await page.getByText('Why this answer?', { exact: true }).first().click()
  await expect(
    page.getByRole('region', { name: 'Answer review' }).getByRole('button', { name: 'Source · Overfitting' }).first(),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Library', exact: true }).click()
  await expect(page.getByRole('button', { name: 'New' })).toBeVisible()
  await expect(page.getByText('Passed · 100%')).toBeVisible()
})

async function noOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const elements = [
      document.documentElement,
      ...document.querySelectorAll<HTMLElement>('main, [role="region"], section, form, article'),
    ]
    return elements
      .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
      .map((el) => `${el.tagName}: ${el.scrollWidth}/${el.clientWidth}`)
  })
  expect(overflow).toEqual([])
}

test('quiz review labels each answer, filters misses and preserves the best score after a failed retake', async ({
  page,
}) => {
  await page.goto('/study/paths/basics/learn?step=overfitting&mode=quiz')
  await answerQuiz(page, [true, true, true, true, true])
  await expect(page.getByText('Path complete. Every topic has a passing score.')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await answerQuiz(page, [true, true, true, false, false])
  const result = page.getByRole('region', { name: 'Quiz result' })
  await expect(result).toContainText('This attempt: 60%')
  await expect(result).toContainText('Best score: 100%')
  await expect(result).toContainText('Path complete')
  await expect(page.getByText(/unlock/i)).toHaveCount(0)
  const review = page.getByRole('region', { name: 'Answer review' })
  await expect(review.getByText('Correct', { exact: true })).toHaveCount(3)
  await expect(review.getByText('Incorrect', { exact: true })).toHaveCount(2)
  await expect(review.getByText('Correct answer', { exact: true })).toHaveCount(2)
  await expect(review.getByText('validation', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Missed (2)' }).click()
  await expect(review.getByRole('heading', { level: 3 })).toHaveCount(2)
  await noOverflow(page)
})

test('matching makes pairs explicit, supports reassignment and reset before checking', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=overfitting&mode=quiz')
  const answers = page.getByRole('group', { name: 'Answers' })
  await answers.getByRole('button').first().click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await answers.getByRole('button', { name: 'False' }).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await answers.getByRole('button').nth(2).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByLabel('Your answer').fill('validation')
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  const terms = page.getByRole('group', { name: 'Terms' }).getByRole('button')
  const meanings = page.getByRole('group', { name: 'Meanings' }).getByRole('button')
  const pairs = page.getByRole('list', { name: 'Selected pairs' })
  await terms.nth(0).click()
  await meanings.filter({ hasText: 'Measured on held-out data' }).click()
  await expect(pairs).toContainText('Training score')
  await expect(pairs).toContainText('Measured on held-out data')
  await terms.nth(1).click()
  await meanings.filter({ hasText: 'Measured on held-out data' }).click()
  await expect(pairs.getByRole('listitem')).toHaveCount(1)
  await expect(pairs).toContainText('Validation score')
  await page.getByRole('button', { name: 'Reset pairs' }).click()
  await expect(pairs).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Check', exact: true })).toBeDisabled()
})

test('new path validates the name, previews a cover and keeps it in the created path', async ({ page }) => {
  await page.goto('/study/paths/new')
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByText('Enter a path name.')).toBeVisible()
  await page.getByLabel('Path name').fill('Validation reference')
  await page.getByLabel('Upload cover', { exact: true }).setInputFiles('public/study/cover-validation.png')
  await expect(page.getByRole('button', { name: 'Remove cover' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByRole('button', { name: 'Overfitting Wiki page · Concepts' }).click()
  await page.getByRole('button', { name: 'Create path', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Validation reference', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Learning paths', exact: true }).last().click()
  const card = page
    .getByRole('link')
    .filter({ has: page.getByRole('heading', { name: 'Validation reference', exact: true }) })
  await expect(card.locator('img')).toHaveAttribute('src', /^data:image\/png;base64,/)
  await noOverflow(page)
})

test('cover upload rejects invalid image data and oversized files', async ({ page }) => {
  await page.goto('/study/paths/new')
  const input = page.getByLabel('Upload cover', { exact: true })
  await input.setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not an image') })
  await expect(page.getByRole('alert')).toContainText('Could not read this image')
  await input.setInputFiles({ name: 'too-large.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) })
  await expect(page.getByRole('alert').filter({ hasText: 'too-large.png' })).toBeVisible()
})

test('long explanations stay within the viewport and feedback keeps its sample context', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=overfitting&mode=explain')
  await page.getByLabel('Your explanation').fill('LongMemoryReference'.repeat(100))
  await page.getByRole('button', { name: 'Send explanation' }).click()
  await expect(page.getByRole('region', { name: 'Sample review' })).toBeVisible()
  await expect(page.getByText('Your own text is not graded yet.', { exact: false })).toBeVisible()
  await page.getByText('Sample explanation being reviewed', { exact: true }).click()
  await expect(page.getByRole('region', { name: 'Sample review' })).toContainText('An overfit model learns noise')
  await noOverflow(page)
  await page.getByRole('button', { name: 'Explain it again' }).click()
  await expect(page.getByLabel('Your explanation')).toBeFocused()
})

test('all topics are open and memory is deferred', async ({ page }) => {
  await page.goto('/study/paths/generalization/learn?step=regularization&mode=quiz')
  await expect(page.getByRole('heading', { name: 'What does regularization discourage?' })).toBeVisible()
  await page.goto('/study/memory')
  await expect(page.getByRole('heading', { name: 'Your study space', exact: true })).toBeVisible()
})

async function textFitsWithin(text: Locator, container: Locator) {
  await expect(text).toBeVisible()
  const bounds = await container.boundingBox()
  expect(bounds).not.toBeNull()
  const dimensions = await text.evaluate((element) => ({
    contentWidth: element.scrollWidth,
    visibleWidth: element.clientWidth,
    contentHeight: element.scrollHeight,
    visibleHeight: element.clientHeight,
    left: element.getBoundingClientRect().left,
    right: element.getBoundingClientRect().right,
  }))
  expect(dimensions.contentWidth).toBeLessThanOrEqual(dimensions.visibleWidth + 1)
  expect(dimensions.contentHeight).toBeLessThanOrEqual(dimensions.visibleHeight + 1)
  expect(dimensions.left).toBeGreaterThanOrEqual(bounds!.x - 1)
  expect(dimensions.right).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1)
}

test('created path keeps long name and category readable in the catalog and Home More paths', async ({ page }) => {
  const name = 'LongPathReference'.repeat(5)
  const category = 'LongCategoryReference'.repeat(3)
  await page.goto('/study/paths/new')
  await page.getByLabel('Path name').fill(name)
  await page.getByLabel('Category', { exact: true }).fill(category)
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByRole('button', { name: 'Overfitting Wiki page · Concepts' }).click()
  await page.getByRole('button', { name: 'Create path', exact: true }).click()
  await page.getByRole('link', { name: 'Learning paths', exact: true }).last().click()
  const heading = page.getByRole('heading', { name, exact: true })
  const card = page.getByRole('link').filter({ has: heading })
  for (const text of [heading, card.getByText(category, { exact: true })]) {
    await textFitsWithin(text, card)
  }
  await noOverflow(page)
  const menu = page.getByRole('button', { name: 'Study', exact: true })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('link', { name: 'Home', exact: true }).and(page.locator('a[href="/study"]')).click()
  const more = page.getByRole('region', { name: 'More paths', exact: true })
  const homeTitle = more.getByText(name, { exact: true })
  const homeCard = homeTitle.locator('../..')
  await homeTitle.scrollIntoViewIfNeeded()
  await textFitsWithin(homeTitle, homeCard)
  await noOverflow(page)
})

test('long deck title fits the study area after Next, Shuffle and Study again', async ({ page }) => {
  const name = 'LongDeckReference'.repeat(5)
  await page.goto('/study/paths/basics/learn')
  await page.getByRole('button', { name: 'New', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Flashcards', exact: true }).click()
  await page.getByLabel('Name', { exact: true }).fill(name)
  await page.getByRole('radio', { name: /Week 4 lecture: model selection/ }).check()
  await page.getByRole('button', { name: 'Generate', exact: true }).click()
  await page.getByRole('link', { name: new RegExp(name) }).click()
  const heading = page.getByRole('heading', { name, exact: true })
  const studyArea = heading.locator('../../..')
  const check = async () => {
    await textFitsWithin(heading, studyArea)
    await noOverflow(page)
  }
  await expect(page.getByText('Card 1 of 3', { exact: true })).toBeVisible()
  await check()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByText('Card 2 of 3', { exact: true })).toBeVisible()
  await check()
  await page.getByRole('button', { name: 'Shuffle', exact: true }).click()
  await expect(page.getByText('Card 1 of 3', { exact: true })).toBeVisible()
  await check()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Finish', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'All cards viewed' })).toBeVisible()
  await check()
  await page.getByRole('button', { name: 'Study again', exact: true }).click()
  await expect(page.getByText('Card 1 of 3', { exact: true })).toBeVisible()
  await check()
})

test('created deck continues to a quiz of the same topic outside the original path', async ({ page }) => {
  await page.goto('/study/paths/basics/learn')
  await page.getByRole('button', { name: 'New', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Flashcards', exact: true }).click()
  await page.getByLabel('Name', { exact: true }).fill('Regularization reference deck')
  await page.getByRole('radio', { name: /Week 4 lecture: model selection/ }).check()
  await page.getByRole('button', { name: 'Generate', exact: true }).click()
  await page.getByRole('link', { name: /Regularization reference deck/ }).click()
  await expect(page.getByRole('heading', { name: 'Regularization reference deck', exact: true })).toBeVisible()
  await expect(page.getByText('Card 1 of 3', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Finish', exact: true }).click()
  await page.getByRole('button', { name: 'Continue to quiz', exact: true }).click()
  await expect(page).toHaveURL(/step=regularization&mode=quiz/)
  await expect(page.getByRole('heading', { name: 'What does regularization discourage?', exact: true })).toBeVisible()
  await expect(page.getByText('L1, L2 and model complexity', { exact: true })).toBeVisible()
  await page
    .getByRole('group', { name: 'Answers' })
    .getByRole('button')
    .filter({ hasText: 'Excessive model complexity' })
    .click()
  await page.getByRole('button', { name: 'Source · Regularization', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Regularization discourages excessive model complexity')
})
