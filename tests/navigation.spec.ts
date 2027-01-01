import { expect, test, type Page } from '@playwright/test'

async function expectSection(page: Page, id: string) {
  const section = page.locator('#' + id)
  await expect(section).toBeInViewport()
  await expect.poll(() => section.evaluate((el) => {
    const top = el.getBoundingClientRect().top
    return Math.abs(top - parseFloat(getComputedStyle(el).scrollMarginTop))
  })).toBeLessThanOrEqual(2)
}

test('chapter links work on a cold load, repeated navigation and reload', async ({ page }) => {
  await page.goto('/rankings#fastest-models')
  await expectSection(page, 'fastest-models')
  const chapter = page.locator('.oru-pages__chapters nav a[href$="#fastest-models"]')
  await expect(chapter).toHaveAttribute('aria-current', 'location')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(chapter).not.toHaveAttribute('aria-current', 'location')
  await chapter.click()
  await expectSection(page, 'fastest-models')
  await page.reload()
  await expectSection(page, 'fastest-models')
  await page.goto('/apps#apps')
  await expectSection(page, 'apps')
})

test('the last model chapter stays selected when it cannot scroll up to the header', async ({ page }) => {
  await page.goto('/openai/gpt-4o#benchmarks')
  await expectSection(page, 'benchmarks')
  const last = page.locator('.oru-pages__chapters nav a').last()
  await last.click()
  await expect(page.locator('.oru-pages__chapter-content section[id]').last()).toBeInViewport()
  await expect(last).toHaveAttribute('aria-current', 'location')
})

test('the selected filter and chapter stay visible in scrollable navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 720 })
  await page.goto('/models?mode=Retrieval')
  const selected = page.locator('.oru-catalog__catalog-tabs button[aria-pressed=true]')
  await expect(selected).toHaveAccessibleName('Retrieval')
  await expect(selected).toBeInViewport({ ratio: 0.98 })
  await page.setViewportSize({ width: 768, height: 960 })
  await expect(selected).toBeInViewport({ ratio: 0.98 })
  await page.goto('/rankings#fastest-models')
  await expectSection(page, 'fastest-models')
  const links = page.locator('.oru-pages__chapters nav a')
  await expect(links.filter({ hasText: 'Fastest models' })).toBeInViewport({ ratio: 0.98 })
  expect(await links.evaluateAll((items) => items.every((item) => item.scrollWidth <= item.clientWidth + 1))).toBe(true)
})

test('reverse tab navigation reveals focused cards below sticky controls', async ({ page }) => {
  await page.goto('/models')
  const card = page.locator('.oru-catalog__model-card').nth(5)
  await card.getByRole('button').first().focus()
  await card.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 110))
  await page.keyboard.press('Shift+Tab')
  const link = card.locator('.oru-catalog__model-name')
  await expect(link).toBeFocused()
  const toolbarBottom = await page.locator('.oru-catalog__catalog-tabs').evaluate((el) => el.getBoundingClientRect().bottom)
  await expect.poll(() => link.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(toolbarBottom)
})

test('quick search prioritizes an exact model and waits for text composition', async ({ page }) => {
  await page.goto('/models')
  await page.locator('.oru-shell__nav-search').click()
  const input = page.getByRole('combobox', { name: 'Global search' })
  await input.fill('gpt-4o')
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(input).toBeFocused()
  await input.press('Enter')
  await expect(page).toHaveURL(/\/openai\/gpt-4o$/)
})
