import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Sides */

test('select: at the bottom of the window its list opens upward, 4px from the field', async ({ page }) => {
  await openDocs(page, 'select')
  const select = page.getByRole('tabpanel').locator('[data-slot=select]').first()
  const list = select.locator('[data-slot=select-popover]')
  await expect(async () => {
    if (!(await list.isVisible())) await select.locator('[aria-haspopup]').first().click()
    await expect(list).toBeVisible({ timeout: 500 })
  }).toPass()
  await select.evaluate((el) => {
    el.style.cssText = 'position:fixed;bottom:0;left:300px;width:320px;z-index:99'
    window.dispatchEvent(new Event('resize'))
  })
  await expect(list).toHaveAttribute('data-side', 'top')
  await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {}))))
  const gap = await list.evaluate((el) => {
    const box = el.getBoundingClientRect()
    // the field is what the point just under the list, past the gap, belongs to
    const root = el.closest('[data-slot=select]')!
    const edges = [...root.querySelectorAll('div, button')].filter((n) => !el.contains(n) && n !== el).map((n) => n.getBoundingClientRect().top)
    return Math.min(...edges.filter((top) => top >= box.bottom)) - box.bottom
  })
  expect(gap).toBeGreaterThan(3)
  expect(gap).toBeLessThan(5)
})

test('popover: with no room on either side, it takes the larger one', async ({ page }) => {
  await page.setViewportSize({ width: 520, height: 600 })
  await openDocs(page, 'popover')
  const root = example(page, 'sides').locator('[data-slot=popover-trigger]', { has: page.getByRole('button', { name: 'Left', exact: true }) })
  const panel = root.locator('[data-slot=popover]')
  await expect(async () => {
    if (!(await panel.isVisible())) await root.getByRole('button').first().click()
    await expect(panel).toBeVisible({ timeout: 500 })
  }).toPass()
  // under 256px on both sides, and more on the right
  await root.evaluate((el) => {
    el.style.cssText = 'position:fixed;top:200px;left:200px;z-index:99'
    window.dispatchEvent(new Event('resize'))
  })
  await expect(panel).toHaveAttribute('data-side', 'right')
})

for (const dir of ['ltr', 'rtl'] as const)
  test(`context menu: in ${dir} text a submenu opens after its item, and the arrow keys follow`, async ({ page }) => {
    await openDocs(page, 'context-menu')
    await page.evaluate((dir) => (document.documentElement.dir = dir), dir)
    const area = example(page, 'submenus').locator('[data-slot=context-menu-trigger]')
    const menus = area.locator('[role=menu]:popover-open')
    const [open, close] = dir === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
    await expect(async () => {
      await area.click({ button: 'right' })
      await expect(menus).toHaveCount(1, { timeout: 500 })
    }).toPass()
    const item = menus.first().locator('[aria-haspopup=menu]').first()
    await item.focus()
    await page.keyboard.press(close)
    await expect(menus).toHaveCount(1)
    await page.keyboard.press(open)
    await expect(menus).toHaveCount(2)
    const [root, sub] = [(await menus.first().boundingBox())!, (await menus.last().boundingBox())!]
    if (dir === 'rtl') expect(sub.x + sub.width).toBeLessThan(root.x)
    else expect(sub.x).toBeGreaterThan(root.x + root.width)
    await page.keyboard.press(close)
    await expect(menus).toHaveCount(1)
    await expect(item).toBeFocused()
  })

/** #endregion */
