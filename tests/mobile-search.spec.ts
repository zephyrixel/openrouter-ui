import { expect, test, type Locator, type Page } from '@playwright/test'

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

// A soft keyboard can pan or shrink the visual viewport without changing CSS media queries.
async function showKeyboard(page: Page, height: number, offsetTop: number) {
  await page.evaluate(
    ({ height, offsetTop }) => {
      const viewport = window.visualViewport!
      Object.defineProperty(viewport, 'height', { configurable: true, value: height })
      viewport.dispatchEvent(new Event('resize'))
      Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: offsetTop })
      viewport.dispatchEvent(new Event('scroll'))
    },
    { height, offsetTop },
  )
}

async function expectUsableResults(input: Locator) {
  await expect(input).toBeFocused()
  const dialog = input.page().getByRole('dialog')
  const option = dialog.getByRole('option').first()
  await expect(option).toBeInViewport({ ratio: 1 })
  const { fits, reachable } = await option.evaluate((el) => {
    const viewport = window.visualViewport!
    const panel = el.closest('[role="dialog"]')!.getBoundingClientRect()
    const { x, y, width, height } = el.getBoundingClientRect()
    return {
      fits: panel.top >= viewport.offsetTop && panel.bottom <= viewport.offsetTop + viewport.height,
      reachable: el.contains(document.elementFromPoint(x + width / 2, y + height / 2)),
    }
  })
  expect(fits).toBe(true)
  expect(reachable).toBe(true)
}

test('global search follows the announcement, rotation and a panned keyboard', async ({ page }) => {
  await page.goto('/models')
  const trigger = page.getByRole('button', { name: 'Search', exact: true })
  const input = page.getByRole('combobox', { name: 'Global search' })
  const panel = page.getByRole('dialog')
  await trigger.tap()
  await expect(input).toBeFocused()
  await expect(panel).toHaveCSS('top', '101px')
  await input.fill('Claude Code')
  await showKeyboard(page, 340, 32)
  await expectUsableResults(input)
  await showKeyboard(page, 195, 48)
  await expectUsableResults(input)
  await page.setViewportSize({ width: 844, height: 390 })
  await showKeyboard(page, 160, 20)
  await expectUsableResults(input)
  await expect(input).toHaveValue('Claude Code')
  await page.setViewportSize({ width: 320, height: 568 })
  await showKeyboard(page, 568, 0)
  await panel.getByRole('button', { name: 'Clear search' }).tap()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await panel.getByRole('button', { name: 'Close search' }).tap()
  await page.getByRole('button', { name: 'Dismiss' }).tap()
  await trigger.tap()
  await expect(panel).toHaveCSS('top', '56px')
  await input.fill('Claude Code')
  await page.getByRole('option', { name: /Claude Code App/ }).tap()
  await expect(page).toHaveURL('/apps/claude-code')
})

test('the picker loads more choices and its empty state never blocks a result tap', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/compare?models=openai/gpt-4o')
  await page.getByRole('button', { name: 'Select a model' }).first().tap()
  const dialog = page.getByRole('dialog')
  const input = dialog.getByRole('combobox', { name: 'Select a model' })
  const list = dialog.getByRole('listbox', { name: 'Results' })
  const choices = list.getByRole('option')
  await expect(choices.first()).toBeVisible()
  const sheet = (await dialog.boundingBox())!
  expect(sheet.x).toBe(8)
  expect(sheet.y + sheet.height).toBeCloseTo(560, 0)
  const total = dialog.getByRole('status').filter({ hasText: /\d+ models/ })
  await expect(total).toBeVisible()
  const firstPage = await choices.count()
  await list.evaluate((el) => el.scrollTo(0, el.scrollHeight))
  await expect.poll(() => choices.count()).toBeGreaterThan(firstPage)
  const filters = dialog.getByRole('group', { name: 'Model filters' })
  const free = filters.getByRole('button', { name: 'Free' })
  await free.tap()
  await expect(list).toHaveJSProperty('scrollTop', 0)
  await expect(free).toHaveAttribute('aria-pressed', 'true')
  await expect(choices.first()).toBeVisible()
  expect(await choices.count()).toBeLessThan(firstPage)
  await expect(total).toHaveText((await choices.count()) + ' models')
  await filters.getByRole('combobox', { name: 'Output modality' }).tap()
  await page.getByRole('option', { name: 'Retrieval', exact: true }).tap()
  await expect(dialog.getByText('No results found')).toBeVisible()
  await dialog.getByRole('button', { name: 'Clear filters' }).tap()
  await expect(free).toHaveAttribute('aria-pressed', 'false')
  await filters.getByRole('combobox', { name: 'Input modality' }).tap()
  await page.getByRole('option', { name: 'Text', exact: true }).tap()
  await input.fill('google/gemini-4-neon')
  await page.setViewportSize({ width: 844, height: 390 })
  await showKeyboard(page, 160, 12)
  await expectUsableResults(input)
  await choices.first().tap()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(
    (url) => url.searchParams.get('models') === 'openai/gpt-4o,google/gemini-4-neon',
  )
})
