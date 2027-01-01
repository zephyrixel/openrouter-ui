import { expect, test } from '@playwright/test'
import models from '../src/data/models.json' with { type: 'json' }

test('model author links show the full inventory, answer questions and open the filtered catalog', async ({
  page,
}) => {
  const openai = models.filter((m) => /^~?openai\//.test(m.id))
  await page.goto('/openai/gpt-4o')
  await page.locator('.oru-pages__model-id').getByRole('link', { name: 'openai' }).click()
  await expect(page).toHaveURL(/\/openai$/)
  const cards = page.getByRole('article')
  await expect(cards).toHaveCount(30)
  const toggle = page.getByRole('button', { name: 'Show all ' + openai.length + ' models' })
  await toggle.click()
  await expect(cards).toHaveCount(openai.length)
  await page.getByRole('button', { name: 'Show fewer models' }).click()
  await expect(cards).toHaveCount(30)
  await page.getByRole('button', { name: /largest context window/ }).click()
  const max = openai.reduce((a, b) => (a.context >= b.context ? a : b))
  await expect(page.locator('.oru-catalog__model-questions .oru-controls__section-panel a').first()).toHaveAttribute(
    'href',
    '/' + max.id,
  )
  await page.getByRole('link', { name: 'Filter in Models' }).click()
  await expect(page).toHaveURL(/\/models\?series=openai$/)
  await expect(page.getByRole('status')).toHaveText(openai.length + ' of ' + models.length + ' models')
  await page.getByRole('article').first().getByRole('link', { name: 'openai', exact: true }).click()
  await expect(page).toHaveURL(/\/openai$/)
})

test('collection aliases retain pins, order and display format across a reload', async ({ page }) => {
  await page.goto('/collections/image-generation')
  await expect(page.getByRole('heading', { name: 'Image Generation Models', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Pin model', exact: true }).first().click()
  await page.getByRole('button', { name: 'Table', exact: true }).click()
  await page.getByRole('button', { name: 'Context', exact: true }).click()
  await page.reload()
  await expect(page.getByLabel('Sort models')).toContainText('Context: High to Low')
  const rows = page.locator('.oru-catalog__model-table tbody tr')
  await expect(rows).toHaveCount(12)
  const ids = await rows
    .locator('td:first-child a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')?.slice(1)))
  const lengths = ids.map((id) => models.find((m) => m.id === id)!.context)
  expect(lengths).toEqual(lengths.toSorted((a, b) => b - a))
  await expect(page.getByRole('button', { name: 'Unpin model' })).toHaveCount(1)
  await page.getByRole('link', { name: 'Vision Models', exact: true }).click()
  await expect(page).toHaveURL(/\/collections\/vision-models$/)
  await expect(page.getByRole('article')).toHaveCount(16)
  await page.getByRole('button', { name: /compare models from different collections/ }).click()
  await page.getByRole('link', { name: 'Pinned models', exact: true }).click()
  await expect(page.getByText('View pinned (1)')).toBeVisible()
})

test('unknown collection, author, app and category paths show a recoverable empty state', async ({
  page,
}) => {
  for (const route of ['/collections/unknown', '/unknown', '/apps/unknown', '/apps/category/unknown']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Browse models' })).toHaveAttribute('href', '/models')
  }
})
