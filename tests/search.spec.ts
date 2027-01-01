import { expect, test } from '@playwright/test'

test('global search selects by keyboard and restores focus on dismissal', async ({ page }) => {
  await page.goto('/models')
  const trigger = page.getByRole('button', { name: 'Search', exact: true })
  const search = page.getByRole('combobox', { name: 'Global search' })
  await trigger.focus()
  await page.keyboard.press('Control+k')
  await expect(search).toBeFocused()
  await search.fill('OpenAI')
  const provider = page.getByRole('option', { name: 'OpenAI Provider', exact: true })
  await search.press('ArrowDown')
  await expect(provider).toHaveAttribute('data-highlighted')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/providers\/openai$/)
  await expect(search).toBeHidden()
  await trigger.click()
  await expect(search).toHaveValue('')
  await search.fill('gpt 4o')
  await expect(page.getByRole('option').first()).toHaveAccessibleName('OpenAI: GPT-4o Model')
  await search.press('Escape')
  await expect(trigger).toBeFocused()
})

test('Enter confirms an IME composition before it can select a result', async ({ page }) => {
  await page.goto('/models')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  const search = page.getByRole('combobox', { name: 'Global search' })
  await search.fill('Claude Code')
  await expect(page.getByRole('option').first()).toHaveAttribute('data-highlighted')
  await search.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true })
  await expect(search).toBeFocused()
  await expect(page).toHaveURL('/models')
  await search.press('Enter')
  await expect(page).toHaveURL('/apps/claude-code')
})

test('pages, categories, collection aliases and model paths open from the same search', async ({
  page,
}) => {
  await page.goto('/apps')
  const search = page.getByRole('combobox', { name: 'Global search' })
  for (const [query, path] of [
    ['Coding Agents', '/apps/category/coding'],
    ['/collections/free', '/collections/free-models'],
    ['/openai/gpt-4o', '/openai/gpt-4o'],
    ['Home', '/'],
  ]) {
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await search.fill(query)
    await search.press('Enter')
    await expect(page).toHaveURL(path)
    await expect(page.locator('main h1').first()).toBeVisible()
    await expect(search).toBeHidden()
  }
})

test('a comparison picker only offers unselected models and keeps the global shortcut local', async ({
  page,
}) => {
  await page.goto('/compare?models=openai/gpt-4o')
  await page.getByRole('button', { name: 'Select a model' }).first().click()
  const picker = page.getByRole('combobox', { name: 'Select a model' })
  await picker.press('Control+k')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await picker.fill('Coding Agents')
  await expect(page.getByRole('option', { name: /App category/ })).toHaveCount(0)
  await picker.fill('gpt-4o')
  await expect(page.getByRole('option').first()).toBeVisible()
  await expect(page.getByRole('option', { name: 'OpenAI: GPT-4o Model', exact: true })).toHaveCount(0)
  await picker.fill('google/gemini-4-neon')
  await picker.press('Enter')
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/compare' &&
      url.searchParams.get('models') === 'openai/gpt-4o,google/gemini-4-neon',
  )
  await expect(picker).toBeHidden()
  await expect(page.getByRole('button', { name: 'Replace OpenAI: GPT-4o', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Replace Google: Gemini 4 Neon' })).toBeVisible()
})
