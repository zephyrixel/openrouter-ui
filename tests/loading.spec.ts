import { expect, test, type Page } from '@playwright/test'

async function holdChunk(page: Page, name: string) {
  let release!: () => void
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/assets/' + name + '-*.js', async (route) => {
    await ready
    await route.continue()
  })
  return release
}

test('delayed route shows a loading status and respects reduced motion', async ({ page }) => {
  const release = await holdChunk(page, 'Pricing')
  try {
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' })
    const status = page.getByRole('status').filter({ hasText: 'Loading…' })
    await expect(status).toBeVisible()
    const lines = status.locator('[aria-hidden="true"]')
    await expect(lines).toHaveCSS('animation-name', 'none')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(lines).not.toHaveCSS('animation-name', 'none')
  } finally {
    release()
  }
  await expect(page.getByRole('heading', { name: 'Pricing', exact: true })).toBeVisible()
  await expect(page.getByText('Loading…', { exact: true })).toBeHidden()
})

test('delayed search moves focus to the input when ready and back to the trigger on Escape', async ({
  page,
}) => {
  const release = await holdChunk(page, 'SearchPalette')
  const trigger = page.getByRole('button', { name: 'Search', exact: true })
  try {
    await page.goto('/models')
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Search' })
    await expect(dialog.getByRole('status')).toHaveText('Loading search…')
  } finally {
    release()
  }
  const input = page.getByRole('combobox', { name: 'Global search' })
  await expect(input).toBeFocused()
  await input.press('Escape')
  await expect(trigger).toBeFocused()
})
