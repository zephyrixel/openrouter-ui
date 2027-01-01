import { expect, test, type Locator } from '@playwright/test'

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

// The button boxes can be disjoint even when their icons, labels and counts overlap.
async function expectContentsInsideButtons(group: Locator) {
  await expect(group).toBeVisible()
  await group.page().evaluate(() => document.fonts.ready)
  const overflow = await group.getByRole('button').evaluateAll(buttons =>
    buttons.filter(button => {
      const box = button.getBoundingClientRect()
      const parts = Array.from(button.children, part => part.getBoundingClientRect())
      return button.scrollWidth > button.clientWidth + 1 || parts.some((part, i) =>
        part.left < box.left - 1 || part.right > box.right + 1 ||
        (i > 0 && part.left < parts[i - 1].right)
      )
    }).map(button => button.getAttribute('aria-label')),
  )
  expect(overflow).toEqual([])
}

for (const [path, name] of [
  ['/rankings', 'Output modality'],
  ['/models', 'Output modality'],
  ['/', 'Featured modality'],
  ['/blog', 'Article type'],
]) {
  test(`${path} keeps touch labels, icons and counts within their controls`, async ({ page }) => {
    await page.goto(path)
    const group = page.getByRole('group', { name })
    await expectContentsInsideButtons(group)
    await page.setViewportSize({ width: 320, height: 640 })
    await expectContentsInsideButtons(group)
    const last = group.getByRole('button').last()
    if (path === '/blog') {
      expect(await group.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    } else {
      await expect(last).toHaveAccessibleName('Retrieval')
      expect(await group.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)
    }
    await last.tap()
    await expect(last).toHaveAttribute('aria-pressed', 'true')
    await expect(last).toBeInViewport({ ratio: 0.98 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
}

test('popular app cards reserve space for badges above the description', async ({ page }) => {
  await page.goto('/apps')
  const cards = page.locator('.oru-apps__app-card')
  await expect(cards).toHaveCount(4)
  await page.evaluate(() => document.fonts.ready)
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const results = await cards.evaluateAll(cards => cards.map(card => {
      const badge = card.querySelector('img')!.parentElement!.getBoundingClientRect()
      const title = card.querySelector('strong')!.getBoundingClientRect()
      const description = card.querySelector('[data-slot="card-description"]')!.getBoundingClientRect()
      return {
        row: card.getBoundingClientRect().top,
        separated: title.right <= badge.left && badge.bottom <= description.top,
      }
    }))
    expect(results.every(card => card.separated)).toBe(true)
    expect(new Set(results.map(card => card.row)).size).toBe(2)
  }
  await cards.first().tap()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('the phone chapter picker preserves the modality and clears both sticky rows', async ({ page }) => {
  await page.goto('/rankings?mode=Retrieval')
  const picker = page.getByRole('combobox', { name: 'On this page' })
  const selected = page.getByRole('button', { name: 'Retrieval', exact: true })
  await expect(selected).toBeInViewport({ ratio: 0.98 })
  await picker.tap()
  await page.getByRole('option', { name: 'Fastest models' }).tap()
  await expect(page).toHaveURL(/\/rankings\?mode=Retrieval#fastest-models$/)
  await expect(picker).toHaveAccessibleDescription('Fastest models')
  await expect(page.locator('#fastest-models')).toBeInViewport()
  const bottom = await picker.evaluate(el => el.getBoundingClientRect().bottom)
  expect(await selected.evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThan(bottom - 44)
  expect(await page.locator('#fastest-models').evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(bottom)
  await page.setViewportSize({ width: 960, height: 700 })
  await expect(picker).toBeHidden()
  const nav = page.getByRole('navigation', { name: 'On this page' })
  await expect(nav.getByRole('link', { name: 'Fastest models' })).toHaveAttribute('aria-current', 'location')
})

for (const path of ['/models', '/providers']) {
  test(`${path} pairs mobile search with the display switch above filters`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    const search = page.getByRole('textbox', { name: 'Search ' + path.slice(1) })
    const display = page.getByRole('group', { name: 'Display format' })
    const filters = page.getByRole('button', { name: 'Filters', exact: true })
    await expect(search).toBeVisible()
    const field = (await search.boundingBox())!
    const views = (await display.boundingBox())!
    const button = (await filters.boundingBox())!
    expect(field.x + field.width).toBeLessThan(views.x)
    expect(field.y).toBeGreaterThanOrEqual(views.y)
    expect(field.y + field.height).toBeLessThanOrEqual(views.y + views.height)
    expect(button.y).toBeGreaterThan(views.y + views.height)
  })
}

test('catalog actions stay in reach while filtering and return to the title on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/models')
  const main = page.getByRole('main')
  const compare = main.getByRole('link', { name: 'Compare', exact: true })
  const discover = main.getByRole('link', { name: 'Discover Models' })
  const filters = main.getByRole('button', { name: 'Filters', exact: true })
  await expect(compare).toBeVisible()
  const initial = (await compare.boundingBox())!
  expect(initial.y).toBeGreaterThan(570)
  expect((await discover.boundingBox())!.y).toBe(initial.y)
  const filterBox = (await filters.boundingBox())!
  expect(filterBox.y + filterBox.height).toBeLessThan(initial.y)
  await page.evaluate(() => window.scrollTo(0, 860))
  await expect(compare).toBeInViewport({ ratio: 1 })
  expect(await compare.boundingBox()).toEqual(initial)
  await filters.tap()
  const panel = page.getByRole('dialog', { name: 'Filters' })
  const results = panel.getByRole('button', { name: 'Show results' })
  const all = await results.innerText()
  await panel.getByRole('checkbox', { name: 'Video' }).tap()
  await expect(results).not.toHaveText(all)
  await expect(results).toHaveText(/Show results\s*\(\d+\)/)
  await results.tap()
  await expect(filters).toHaveAccessibleDescription('1 active')
  await expect(filters).toContainText('1')
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(filters).toBeHidden()
  expect((await compare.boundingBox())!.y).toBeLessThan(180)
})

test('model details keep the current title, chapter selector and bottom actions separate', async ({ page }) => {
  await page.goto('/openai/gpt-4o')
  const back = page.getByRole('link', { name: 'Back to OpenAI: GPT-4o' })
  const chapter = page.getByRole('combobox', { name: 'On this page' })
  const tryModel = page.getByRole('link', { name: 'Try this model' })
  await expect(tryModel).toBeInViewport({ ratio: 1 })
  await expect(back).toBeHidden()
  await page.evaluate(() => window.scrollTo(0, 920))
  await expect(back).toBeVisible()
  const title = (await back.boundingBox())!
  expect(title.y).toBe(93)
  expect((await chapter.boundingBox())!.y).toBeGreaterThanOrEqual(title.y + title.height)
  await page.getByRole('button', { name: 'Dismiss' }).tap()
  expect((await back.boundingBox())!.y).toBe(48)
  await expect(tryModel).toBeInViewport({ ratio: 1 })
  await back.tap()
  await expect(back).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByRole('button', { name: 'API', exact: true }).tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await tryModel.tap()
  await expect(page).toHaveURL(url => url.pathname === '/chat' && url.searchParams.get('models') === 'openai/gpt-4o')
})

test('pricing shows one selected plan on a phone and all plans on desktop', async ({ page }) => {
  await page.goto('/pricing')
  const plans = page.getByRole('group', { name: 'Pricing plan' })
  const table = page.getByRole('table').first()
  const actions = page.locator('main header a')
  await expect(plans).toBeVisible()
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const start = (await actions.first().boundingBox())!
    const sales = (await actions.last().boundingBox())!
    expect(start.width).toBe(width - 32)
    expect(sales.width).toBe(start.width)
    expect(sales.y).toBeGreaterThan(start.y + start.height)
    await expectContentsInsideButtons(plans)
    for (const name of ['Enterprise', 'Free']) {
      const plan = plans.getByRole('button', { name })
      expect((await plan.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await plan.tap()
      await expect(plan).toHaveAttribute('aria-pressed', 'true')
      await expect(table.getByRole('columnheader')).toHaveText(['Feature', name])
    }
  }
  await page.setViewportSize({ width: 1440, height: 960 })
  await expect(plans).toBeHidden()
  await expect(table.getByRole('columnheader')).toHaveCount(5)
})
