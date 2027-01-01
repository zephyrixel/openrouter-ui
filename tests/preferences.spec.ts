import { expect, test } from '@playwright/test'

const opus = 'anthropic/claude-opus-5.6'
const neon = 'google/gemini-4-neon'

for (const stored of ['[', 'null', '{}', JSON.stringify(opus)]) {
  test(`invalid pinned list (${stored}) starts empty and can be replaced`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('pinned', value), stored)
    await page.goto('/models?pinned=1')
    await expect(page.getByText('No pinned models found')).toBeVisible()
    await page.getByRole('button', { name: 'Pinned', exact: true }).click()
    await page.getByRole('button', { name: 'Pin model', exact: true }).first().click()
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem('pinned')!))).toHaveLength(1)
  })
}

test('recovers known pins in order, drops duplicates and saves clean data on edit', async ({ page }) => {
  const mixed = [neon, null, 42, {}, 'missing/model', opus, neon]
  await page.addInitScript((values) => localStorage.setItem('pinned', JSON.stringify(values)), mixed)
  await page.goto('/components')
  await expect(page.getByText('View pinned (2)')).toBeVisible()
  await page.getByText('View pinned (2)').click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await page
    .getByRole('article')
    .filter({ hasText: /Gemini 4 Neon/i })
    .getByRole('button', { name: 'Unpin model' })
    .click()
  expect(await page.evaluate(() => localStorage.getItem('pinned'))).toBe(JSON.stringify([opus]))
})

test('blocked browser storage allows in-page pin, theme and notice changes', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.name))
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('Blocked', 'SecurityError')
        },
      })
    }
  })
  await page.goto('/models')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Dismiss' }).click()
  await expect(page.locator('.oru-shell__notice')).toHaveCount(0)
  await expect(page.getByText(/couldn.t save .*announcement/i)).toBeVisible()
  await page.getByRole('button', { name: 'Pin model', exact: true }).first().click()
  await expect(page.getByText(/couldn.t save .*pinned models/i)).toBeVisible()
  await page.getByRole('button', { name: 'Pinned', exact: true }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByText(/couldn.t save .*theme/i)).toBeVisible()
  await page.locator('footer').getByText('Components').click()
  await expect(page.getByText('View pinned (1)')).toBeVisible()
  expect(errors).toEqual([])
})

test('write failure keeps the change in memory without a false success message', async ({ page }) => {
  await page.addInitScript((id) => {
    localStorage.setItem('pinned', JSON.stringify([id]))
    Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError')
    }
  }, neon)
  await page.goto('/models?pinned=1')
  await page.getByRole('button', { name: 'Unpin model' }).click()
  await expect(page.getByText('No pinned models found')).toBeVisible()
  await expect(page.getByText(/couldn.t save .*pinned models/i)).toBeVisible()
  await expect(page.getByText('Model unpinned', { exact: true })).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('pinned'))).toBe(JSON.stringify([neon]))
})
