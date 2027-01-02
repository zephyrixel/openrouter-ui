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

test('keyboard selection reveals the chosen modality and updates the scroll hints', async ({ page }) => {
  await page.goto('/models')
  const strip = page.getByRole('group', { name: 'Output modality' })
  const first = strip.getByRole('button').first()
  const last = strip.getByRole('button').last()
  await expect(strip).toHaveAttribute('data-overflow-right')
  await first.press('End')
  await expect(last).toBeFocused()
  await expect(last).toHaveAttribute('aria-pressed', 'true')
  await expect(last).toBeInViewport({ ratio: 0.99 })
  await expect(strip).toHaveAttribute('data-overflow-left')
  await expect(strip).not.toHaveAttribute('data-overflow-right')
  await last.press('ArrowRight')
  await expect(first).toBeFocused()
  await expect(first).toHaveAttribute('aria-pressed', 'true')
  await expect(strip).not.toHaveAttribute('data-overflow-left')
})

test('model cards keep input and output prices together on phones', async ({ page }) => {
  await page.goto('/models')
  const prices = page.locator('[data-slot="model-card"] .oru-catalog__prices')
  await expect(prices.first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 700 })
    expect(await prices.evaluateAll(rows => rows.every(row => {
      const [input, output] = Array.from(row.children, item => item.getBoundingClientRect())
      return input.top === output.top && input.right < output.left && row.scrollWidth <= row.clientWidth + 1
    }))).toBe(true)
  }
})

for (const path of ['/models?view=Table', '/providers']) {
  test(`${path} keeps row names visible and sort buttons tappable while scrolling`, async ({ page }) => {
    await page.goto(path)
    const table = page.getByRole('table').first()
    await expect(table).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 768]) {
      await page.setViewportSize({ width, height: 720 })
      const buttons = table.locator('th button')
      await expect(buttons.first()).toBeVisible()
      const result = await table.evaluate(table => {
        const scroller = table.parentElement!
        scroller.scrollLeft = scroller.scrollWidth
        const left = scroller.getBoundingClientRect().left + scroller.clientLeft
        return {
          scrolled: scroller.scrollLeft > 0,
          fixed: Array.from(table.querySelectorAll('tr > :first-child')).every(cell =>
            Math.abs(cell.getBoundingClientRect().left - left) < 1 && cell.scrollWidth <= cell.clientWidth + 1
          ),
          height: Math.min(...Array.from(table.querySelectorAll('th button'), b => b.getBoundingClientRect().height)),
        }
      })
      expect(result.scrolled).toBe(true)
      expect(result.fixed).toBe(true)
      expect(result.height).toBeGreaterThanOrEqual(44)
    }
  })
}

test('a narrow comparison has room for the last model and its pin beside the row labels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/compare?models=openai/gpt-4o,google/gemini-4-neon')
  const table = page.getByRole('table').first()
  const headers = table.getByRole('columnheader')
  await expect(headers).toHaveCount(3)
  await page.evaluate(() => document.fonts.ready)
  await table.evaluate(el => { el.parentElement!.scrollLeft = el.scrollWidth })
  const [label, , last] = await headers.evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect()))
  expect(last.left).toBeGreaterThanOrEqual(label.right - 1)
  await headers.last().getByRole('button', { name: 'Pin model' }).tap()
  await expect(headers.last().getByRole('button', { name: 'Unpin model' })).toBeVisible()
})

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

test('chapter picker supports keyboard selection and releases the dialog on rotation', async ({ page }) => {
  await page.goto('/rankings')
  const picker = page.getByRole('combobox', { name: 'On this page' })
  const panel = page.getByRole('dialog', { name: 'On this page' })
  await picker.press('ArrowDown')
  await expect(panel.getByRole('option', { selected: true })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(picker).toHaveAccessibleDescription('Leaderboard')
  await expect(picker).toBeFocused()
  await picker.press('Enter')
  await expect(panel.getByRole('option', { name: 'Leaderboard' })).toBeFocused()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(panel).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible()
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
  test(`${path} keeps search and view controls reachable on narrow phones`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    const search = page.getByRole('textbox', { name: 'Search ' + path.slice(1) })
    const display = page.getByRole('group', { name: 'Display format' })
    const filters = page.getByRole('button', { name: 'Filters', exact: true })
    await expect(search).toBeVisible()
    const field = (await search.boundingBox())!
    const views = (await display.boundingBox())!
    const button = (await filters.boundingBox())!
    if (path === '/providers') {
      const count = (await page.getByText(/of \d+ providers/).boundingBox())!
      expect(field.width).toBeGreaterThan(210)
      expect(field.y + field.height).toBeLessThan(views.y)
      expect(count.x + count.width).toBeLessThan(views.x)
      expect(count.y).toBeGreaterThanOrEqual(views.y)
      expect(count.y + count.height).toBeLessThanOrEqual(views.y + views.height)
    } else {
      expect(field.x + field.width).toBeLessThan(views.x)
      expect(field.y).toBeGreaterThanOrEqual(views.y)
      expect(field.y + field.height).toBeLessThanOrEqual(views.y + views.height)
    }
    expect(button.y).toBeGreaterThan(views.y + views.height)
  })
}

for (const [path, section, option] of [
  ['/models?q=gpt&view=Table&sort=Oldest', 'Input modalities', 'Video'],
  ['/providers?q=ai&view=List&sort=Models', 'Training', 'Does not train'],
]) {
  test(`${section} selections stay put and clearing preserves search, sort and view`, async ({ page }) => {
    await page.goto(path)
    await page.getByRole('button', { name: 'Filters', exact: true }).tap()
    const panel = page.getByRole('dialog', { name: 'Filters' })
    const clear = panel.getByRole('button', { name: 'Clear all' })
    const item = panel.getByRole('checkbox', { name: option })
    const group = panel.getByRole('button', { name: section, exact: true })
    await expect(clear).toBeDisabled()
    await expect(item).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const before = await item.boundingBox()
    await item.tap()
    await expect(item).toBeChecked()
    expect(await item.boundingBox()).toEqual(before)
    await group.tap()
    await expect(group).toHaveAttribute('aria-expanded', 'false')
    await expect(group).toHaveAccessibleDescription('1')
    await clear.tap()
    await expect(clear).toBeDisabled()
    await expect(group).not.toHaveAttribute('aria-description')
    await panel.getByRole('button', { name: 'Show results' }).tap()
    await expect(page).toHaveURL(path)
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
