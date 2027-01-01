import { expect, test, type Page } from '@playwright/test'

// Observe the browser's own events so a short transition cannot finish between assertions.
async function observeMotion(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      if (event.animationName === 'oru-controls__select-in' && event.target instanceof Element) {
        event.target.setAttribute('data-select-in', '')
      }
      if (event.animationName !== 'oru-layout__page-in') return
      const root = document.documentElement
      root.dataset.entries = String(Number(root.dataset.entries || 0) + 1)
    })
    document.addEventListener('transitionrun', (event) => {
      if (event.target instanceof Element) {
        event.target.setAttribute('data-transition-' + event.propertyName, '')
      }
    })
  })
}

test('route changes, disclosure and drawer animate without replaying on a filter', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await observeMotion(page)
  await page.goto('/models')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-entries', '1')
  await page.getByRole('button', { name: 'Discounted' }).click()
  const panel = page.locator('.oru-controls__section-panel').filter({ hasText: 'Free variants' })
  await expect(panel).toHaveAttribute('data-transition-height')
  const free = page.getByRole('checkbox', { name: 'Free variants' })
  await free.click()
  await expect(free.locator('svg')).toHaveAttribute('data-select-in')
  await expect(page).toHaveURL(/discount=/)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Menu' })
  await expect(drawer).toHaveAttribute('data-transition-translate')
  await expect(root).toHaveAttribute('data-entries', '1')
  await drawer.getByRole('link', { name: 'Collections' }).click()
  await expect(root).toHaveAttribute('data-entries', '2')
  await expect(drawer).toBeHidden()
  const card = page.locator('.oru-collections__collections .oru-layout__panel-link').first()
  await card.hover()
  await expect(card).toHaveCSS('translate', '0px -2px')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveCSS('translate', 'none')
})

test('search and select popups enter, release focus and respect a live motion change', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await observeMotion(page)
  await page.goto('/models')
  const trigger = page.getByRole('button', { name: 'Search', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Search' })
  await expect(dialog).toHaveAttribute('data-transition-scale')
  await expect(page.locator('.oru-controls__backdrop')).toHaveAttribute('data-transition-opacity')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  const sort = page.getByRole('combobox', { name: 'Sort models' })
  await sort.click()
  await expect(page.locator('.oru-controls__select-menu')).toHaveAttribute('data-transition-scale')
  await page.keyboard.press('Escape')
  await expect(sort).toBeFocused()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await trigger.click()
  await expect(dialog).toHaveCSS('transition-duration', '0s')
  await expect(dialog).not.toHaveAttribute('data-transition-scale')
  await expect(page.getByRole('combobox', { name: 'Global search' })).toBeFocused()
})

test('expanding a card reveals new categories without replaying existing ones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await observeMotion(page)
  await page.goto('/models')
  const tags = page.locator('.oru-catalog__category-tags').first()
  await tags.getByRole('button').click()
  await expect(tags.getByRole('link').last()).toHaveAttribute('data-transition-opacity')
  await expect(tags.getByRole('link').first()).not.toHaveAttribute('data-transition-opacity')
  await tags.getByRole('button', { name: 'Show less' }).click()
  await expect(tags.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
})

test('reduced motion keeps navigation, overlays and expansion immediate', async ({ page }) => {
  await observeMotion(page)
  await page.goto('/models')
  await page.getByRole('button', { name: 'Discounted' }).click()
  const panel = page.locator('.oru-controls__section-panel').filter({ hasText: 'Free variants' })
  await expect(panel).toBeVisible()
  await expect(panel).toHaveCSS('transition-duration', '0s')
  await expect(panel).not.toHaveAttribute('data-transition-height')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Menu' })
  await expect(drawer).toHaveCSS('transition-duration', '0s')
  await drawer.getByRole('link', { name: 'Collections' }).click()
  await expect(page.locator('.oru-collections__collections h1')).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-entries')
})
