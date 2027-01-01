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
  await expect(drawer).toHaveAttribute('data-transition-transform')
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

test('mobile customer logos pause for reduced motion and remain horizontally scrollable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const logos = page.getByRole('region', { name: 'Teams that build on OpenRouter' })
  const track = logos.locator(':scope > div')
  await expect(track).toHaveCSS('animation-iteration-count', 'infinite')
  const originalCount = await logos.getByRole('img').count()
  expect(originalCount).toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(track).toHaveCSS('animation-name', 'none')
  await expect(logos.getByRole('img')).toHaveCount(originalCount)
  await logos.evaluate(el => el.scrollTo(el.scrollWidth, 0))
  await expect.poll(() => logos.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(track).toHaveCSS('animation-name', 'none')
})

test.describe('touch drawers', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== 'chromium', 'Continuous touch input uses the Chromium DevTools Protocol')
  })

  async function touchInput(page: Page) {
    const touch = await page.context().newCDPSession(page)
    async function drag(x: number, y: number, dx: number, dy: number) {
      // Space the samples over 300 ms so a short drag is not mistaken for a fast flick.
      const startTime = Date.now() / 1000 - 0.3
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }], timestamp: startTime })
      for (let step = 1; step <= 10; step++) {
        await touch.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          timestamp: startTime + step * 0.03,
          touchPoints: [{ x: x + dx * step / 10, y: y + dy * step / 10 }],
        })
      }
    }
    const release = () => touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    return { drag, release, touch }
  }

  test('each side drawer follows a swipe towards its own edge and allows vertical scrolling', async ({ page }) => {
    await page.goto('/models')
    const { drag, release, touch } = await touchInput(page)
    const panel = page.getByRole('dialog')
    for (const [name, direction] of [['Menu', 1], ['Filters', -1]] as const) {
      await page.getByRole('button', { name, exact: true }).tap()
      await expect(panel).toBeVisible()
      if (name === 'Filters') {
        const scroller = panel.locator('.oru-catalog__drawer-filters')
        // During momentum scrolling the next touch stops the fling instead of swiping the drawer.
        const settled = scroller.evaluate(el => new Promise<void>(resolve => {
          el.addEventListener('scrollend', () => resolve(), { once: true })
        }))
        await drag(190, 570, 0, -240)
        await release()
        await settled
        expect(await scroller.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
        await expect(panel).toBeVisible()
      }
      const start = (await panel.boundingBox())!.x
      const x = direction > 0 ? 110 : 330
      const displacement = async () => ((await panel.boundingBox())!.x - start) * direction
      await drag(x, 150, 56 * direction, 0)
      await expect.poll(displacement).toBeGreaterThan(10)
      expect(await displacement()).toBeLessThanOrEqual(57)
      await release()
      await expect.poll(displacement).toBeCloseTo(0, 0)

      await drag(x, 150, 255 * direction, 0)
      await expect.poll(displacement).toBeGreaterThan(100)
      expect(await displacement()).toBeLessThanOrEqual(256)
      await release()
      await expect(panel).toBeHidden()
    }
    await touch.detach()
  })

  test('chapter list scrolls separately from short and long pulls on the handle', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 })
    await page.goto('/rankings')
    const { drag, release, touch } = await touchInput(page)
    await page.getByRole('combobox', { name: 'On this page' }).tap()
    const panel = page.getByRole('dialog')
    const list = panel.getByRole('listbox')
    await expect(list).toBeVisible()
    const { y, height } = (await panel.boundingBox())!
    const offset = async () => (await panel.boundingBox())!.y - y
    await drag(195, y + height - 65, 0, -140)
    await release()
    await expect.poll(() => list.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
    await expect.poll(offset).toBeCloseTo(0, 0)
    await drag(195, y + 12, 0, 55)
    await expect.poll(offset).toBeGreaterThan(10)
    await release()
    await expect.poll(offset).toBeCloseTo(0, 0)
    await drag(195, y + 12, 0, height * 0.78)
    await release()
    await expect(panel).toBeHidden()
    await touch.detach()
  })
})
