import { expect, test } from '@playwright/test'

test('table tools keep expansion and selection attached to the location across column changes', async ({
  page,
}) => {
  await page.goto('/components#table-tools')
  const section = page.locator('#table-tools')
  const table = section.getByRole('table', { name: 'Locations' })
  const row = table.getByRole('row').filter({ hasText: 'Amsterdam' })
  await row.getByRole('checkbox').check()
  await row.getByRole('button', { name: 'Expand Amsterdam' }).click()
  const detail = table.getByRole('group', { name: 'Amsterdam capacity' })
  await expect(detail.getByRole('progressbar', { name: 'Concurrent tasks' })).toHaveAttribute(
    'aria-valuenow',
    '13',
  )
  await section.getByRole('button', { name: 'Columns' }).click()
  const popup = page.getByRole('dialog', { name: 'Columns' })
  await expect(popup.getByRole('checkbox', { name: 'Location' })).toBeDisabled()
  await popup.getByRole('checkbox', { name: 'Latency' }).uncheck()
  await page.keyboard.press('Escape')
  await expect(section.getByRole('button', { name: 'Columns' })).toBeFocused()
  await expect(table.getByRole('columnheader', { name: 'Latency' })).toHaveCount(0)
  await expect(table.locator('[data-slot=row-detail] td')).toHaveAttribute('colspan', '5')
  await expect(row.getByRole('checkbox')).toBeChecked()
  await section.getByRole('button', { name: 'Disable', exact: true }).click()
  await expect(row).toContainText('Offline')
  await expect(detail.getByRole('progressbar', { name: 'Concurrent tasks' })).toHaveAttribute(
    'aria-valuenow',
    '0',
  )
  await row.getByRole('button', { name: 'Collapse Amsterdam' }).click()
  await expect(detail).toHaveCount(0)
  const before = await row.evaluate((n) => n.clientHeight)
  await section.getByRole('switch', { name: 'Compact rows' }).click()
  expect(await row.evaluate((n) => n.clientHeight)).toBeLessThan(before)
  await section.getByRole('textbox').fill('no match')
  await expect(section.getByRole('heading', { name: 'No matching locations' })).toBeVisible()
  await section.getByRole('button', { name: 'Clear filter' }).click()
  await expect(row).toBeVisible()
})

test('frozen edges and sticky header remain visible inside a bounded table', async ({ page }) => {
  await page.setViewportSize({ width: 652, height: 830 })
  await page.goto('/components#table-tools')
  const frame = page.locator('#table-tools [data-slot=table-scroll]')
  const result = await frame.evaluate((node) => {
    const first = node.querySelector('th')!
    const last = node.querySelector('th:last-child')!
    const start = first.getBoundingClientRect()
    const end = last.getBoundingClientRect()
    node.scrollTo(320, 180)
    return [
      node.scrollLeft,
      node.scrollTop,
      first.getBoundingClientRect().left - start.left,
      first.getBoundingClientRect().top - start.top,
      last.getBoundingClientRect().right - end.right,
    ]
  })
  expect(result[0]).toBeGreaterThan(0)
  expect(result[1]).toBeGreaterThan(0)
  expect(result.slice(2)).toEqual([0, 0, 0])
})

test('creatable search respects duplicate labels, composition and keyboard selection', async ({
  page,
}) => {
  await page.goto('/components#navigation')
  const picker = page.getByRole('button', { name: 'Resource pool' })
  await picker.click()
  const input = page.getByRole('combobox', { name: 'Resource pool' })
  await input.fill('  SHARED  ')
  await expect(page.locator('[data-slot=create-option]')).toHaveCount(0)
  await input.fill('  设计组  ')
  await expect(page.getByRole('option', { name: 'Create “设计组”' })).toBeVisible()
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(input).toBeVisible()
  await input.press('Enter')
  await expect(picker).toHaveText('设计组')
  await expect(picker).toBeFocused()
  await picker.click()
  await expect(page.getByRole('option', { name: '设计组' })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape')
  await expect(picker).toBeFocused()
})

test('narrow navigation, notification actions and expanded cards remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/components#navigation')
  const section = page.locator('#navigation')
  const toggle = section.getByRole('button', { name: 'Workspace navigation' })
  await toggle.click()
  const drawer = page.getByRole('dialog', { name: 'Workspace navigation' })
  await drawer.getByRole('button', { name: 'Preferences' }).click()
  await expect(drawer).toBeHidden()
  await expect(toggle).toBeFocused()
  await section.getByRole('switch', { name: 'Weekly summary' }).click()
  const bell = section.getByRole('button', { name: 'Notifications' })
  await expect(bell).toHaveAccessibleDescription('2 unread')
  await bell.click()
  const notifications = page.getByRole('dialog', { name: 'Notifications' })
  await notifications.getByRole('button', { name: /Capacity increased/ }).click()
  await expect(notifications).toBeHidden()
  await expect(bell).toHaveAccessibleDescription('1 unread')
  await bell.click()
  await notifications.getByRole('button', { name: 'Mark all as read' }).click()
  await expect(notifications.getByRole('button', { name: 'Mark all as read' })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(bell).toHaveAccessibleDescription('0 unread')
  const records = page.locator('#table-tools')
  const card = records.getByRole('row').filter({ hasText: 'Chicago' })
  const height = await card.evaluate((n) => n.clientHeight)
  await records.getByRole('switch', { name: 'Compact rows' }).click()
  expect(await card.evaluate((n) => n.clientHeight)).toBeLessThan(height)
  await records.getByRole('button', { name: 'Expand Chicago' }).click()
  await expect(records.getByRole('group', { name: 'Chicago capacity' })).toBeVisible()
  const pages = records.getByRole('navigation', { name: 'Location pages' })
  await pages.getByLabel('Next').click()
  await expect(records.getByRole('button', { name: 'Expand Sydney' })).toBeVisible()
  await pages.getByLabel('Previous').click()
  await expect(records.getByRole('group', { name: 'Chicago capacity' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await toggle.click()
  await page.setViewportSize({ width: 1280, height: 840 })
  await expect(drawer).toBeHidden()
  await expect(section.getByRole('navigation', { name: 'Workspace' })).toBeVisible()
})

test('refresh waits for completion, restarts on manual refresh, and can be switched off', async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 3, 20, 12) })
  await page.goto('/components#monitoring')
  await page.clock.pauseAt(new Date(2026, 3, 20, 12, 1))
  const section = page.locator('#monitoring')
  const refresh = section.getByRole('button', { name: 'Refresh now' })
  const interval = section.getByRole('combobox', { name: 'Auto refresh' })
  const requests = section.locator('[data-slot=stat-card]').first()
  await interval.click()
  // Base UI positions the list and updates its accessibility tree on animation frames.
  await page.clock.runFor(100)
  await page.getByRole('option', { name: '5s', exact: true }).click()
  await page.clock.runFor(2200)
  await expect(refresh).toContainText('3s')
  await refresh.click()
  await expect(refresh).toBeDisabled()
  const bar = section.getByRole('progressbar', { name: 'Refreshing metrics' })
  await expect(bar).toBeVisible()
  await expect(bar).not.toHaveAttribute('aria-valuenow')
  await page.clock.runFor(700)
  await expect(requests).toContainText('1,842')
  await page.clock.runFor(4200)
  await expect(refresh).toContainText('1s')
  await page.clock.runFor(1500)
  await expect(requests).toContainText('1,854')
  await interval.click()
  await page.clock.runFor(100)
  await page.getByRole('option', { name: 'Off', exact: true }).click()
  await page.clock.runFor(12000)
  await expect(requests).toContainText('1,854')
})

test('distribution layout and export progress support dismissal, completion and cancellation', async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 3, 20, 12) })
  await page.goto('/components#monitoring')
  await page.clock.pauseAt(new Date(2026, 3, 20, 12, 1))
  const section = page.locator('#monitoring')
  const chart = section.getByRole('group', { name: 'Requests by region' })
  const chartSize = await chart.locator('svg').boundingBox()
  expect(chartSize?.height).toBe(chartSize?.width)
  expect(chartSize!.width).toBeGreaterThan(100)
  await section.getByRole('button', { name: 'Bar', exact: true }).click()
  await expect(chart.locator('svg')).toHaveCount(0)
  await expect(chart).toContainText('Americas')
  const start = section.getByRole('button', { name: 'Preview export' })
  await start.click()
  const dialog = page.getByRole('dialog', { name: 'Export progress' })
  await page.clock.runFor(1100)
  await expect(dialog.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '200')
  await page.keyboard.press('Escape')
  await page.clock.runFor(100)
  await expect(dialog).toBeHidden()
  await section.getByRole('button', { name: 'View progress' }).click()
  await page.clock.runFor(5100)
  await expect(dialog).toContainText('Sample report complete')
  await dialog.getByRole('button', { name: 'Close' }).click()
  await page.clock.runFor(100)
  await start.click()
  await page.clock.runFor(100)
  await dialog.getByRole('button', { name: 'Cancel export' }).click()
  await page.clock.runFor(100)
  await expect(dialog).toBeHidden()
  await expect(start).toBeVisible()
})

test('pasting an image replaces a rejected file, and removal returns focus to choose', async ({
  page,
}) => {
  await page.goto('/components#forms')
  const upload = page.locator('[data-slot=image-upload]')
  const choose = upload.getByRole('button', { name: /Choose image/ })
  await upload
    .locator('input')
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('example') })
  await expect(choose).toHaveAttribute('aria-invalid', 'true')
  await expect(choose).toHaveAccessibleDescription('Unsupported image type.')
  await choose.focus()
  await choose.evaluate(async (trigger) => {
    const canvas = document.createElement('canvas')
    const image = await new Promise<Blob>((resolve) => canvas.toBlob((blob) => resolve(blob!)))
    const data = new DataTransfer()
    data.items.add(new File([image], 'clipboard.png', { type: image.type }))
    trigger.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    )
  })
  await expect(choose).not.toHaveAttribute('aria-invalid', 'true')
  await expect(choose).toContainText('clipboard.png')
  await upload.locator('img').evaluate((image: HTMLImageElement) => image.decode())
  await upload.getByRole('button', { name: 'Remove image' }).click()
  await expect(choose).toBeFocused()
  await expect(upload.locator('img')).toHaveCount(0)
})

test('month-to-date preset stays a draft until applied', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 3, 20, 12))
  await page.goto('/components#usage-limits')
  const picker = page
    .locator('#usage-limits [data-slot=toolbar]')
    .getByRole('button', { name: 'Last used', exact: true })
  await picker.click()
  const month = page.getByRole('button', { name: 'This month', exact: true })
  await month.click()
  await expect(month).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(picker).toHaveText('All dates')
  await picker.click()
  await month.click()
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await expect(picker).toHaveText(/Apr 1.*20, 2026/)
})
