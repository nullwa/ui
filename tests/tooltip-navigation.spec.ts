import { expect, type Locator, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Helpers */

/**
 * Reads where an element is in the window.
 * Waits for its opening slide to end first, so the box is the final one.
 *
 * @param el The element.
 * @returns Its edges and size, in px.
 */
const boxOf = async (el: Locator) => {
  await el.evaluate((node) => Promise.all(node.getAnimations().map((a) => a.finished.catch(() => {}))))
  return el.evaluate((node) => {
    const { left, right, top, bottom, width, height } = node.getBoundingClientRect()
    return { left, right, top, bottom, width, height }
  })
}

/** #endregion */

/** #region Tooltip */

test('tooltip: keyboard focus opens it, Escape and leaving close it', async ({ page }) => {
  await openDocs(page, 'tooltip')
  const box = example(page, 'basic')
  const button = box.getByRole('button', { name: 'Copy' })
  const tip = box.getByRole('tooltip')
  // retried: focus before React takes over the page opens nothing
  await expect(async () => {
    await button.blur()
    await button.focus()
    await expect(tip).toBeVisible({ timeout: 500 })
  }).toPass()
  await expect(button).toHaveAccessibleDescription('Copy to clipboard')
  await page.keyboard.press('Escape')
  await expect(tip).toBeHidden()
  await expect(button).toBeFocused()

  await button.blur()
  await button.focus()
  await expect(tip).toBeVisible()
  await button.blur()
  await expect(tip).toBeHidden()
})

test('tooltip: hovering opens it after a wait, and it stays while the pointer is on it', async ({ page }) => {
  await openDocs(page, 'tooltip')
  const box = example(page, 'basic')
  const tip = box.getByRole('tooltip')
  await expect(async () => {
    await page.mouse.move(0, 0)
    await box.getByRole('button', { name: 'Copy' }).hover()
    await expect(tip).toBeVisible({ timeout: 1000 })
  }).toPass()
  await tip.hover()
  await page.waitForTimeout(300)
  await expect(tip).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(tip).toBeHidden()
})

test('tooltip: each side opens beside its button, and flips when there is no room', async ({ page }) => {
  await openDocs(page, 'tooltip')
  const box = example(page, 'sides')
  await box.scrollIntoViewIfNeeded()
  const open = async (name: string) => {
    const wrapper = box.locator('[data-slot=tooltip-trigger]', { has: page.getByRole('button', { name, exact: true }) })
    const tip = wrapper.getByRole('tooltip')
    await expect(async () => {
      await wrapper.getByRole('button').blur()
      await wrapper.getByRole('button').focus()
      await expect(tip).toBeVisible({ timeout: 500 })
    }).toPass()
    return { tip, wrapper, t: await boxOf(wrapper), b: await boxOf(tip) }
  }
  const top = await open('Top')
  expect(top.t.top - top.b.bottom).toBeCloseTo(8, -0.5)
  const right = await open('Right')
  expect(right.b.left - right.t.right).toBeCloseTo(8, -0.5)
  const bottom = await open('Bottom')
  expect(bottom.b.top - bottom.t.bottom).toBeCloseTo(8, -0.5)
  const left = await open('Left')
  expect(left.t.left - left.b.right).toBeCloseTo(8, -0.5)

  // its button against the top of the window: the bubble goes under it, and follows it there while open
  const again = await open('Top')
  await again.wrapper.evaluate((el) => {
    el.style.cssText = 'position:fixed;top:0;left:300px;z-index:99'
    window.dispatchEvent(new Event('resize'))
  })
  await expect(again.tip).toHaveAttribute('data-side', 'bottom')
  expect((await boxOf(again.tip)).top - (await boxOf(again.wrapper)).bottom).toBeCloseTo(8, -0.5)
})

/** #endregion */

/** #region Navigation menu */

test('navigation menu: a click opens a panel under its button, Escape closes it and gives focus back', async ({ page }) => {
  await openDocs(page, 'navigation-menu')
  const nav = example(page, 'opening-on-a-click-only').getByRole('navigation')
  const button = nav.getByRole('button', { name: 'Product' })
  const panel = nav.locator('[data-slot=navigation-menu-panel]')
  await expect(async () => {
    if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click()
    await expect(panel).toBeVisible({ timeout: 500 })
  }).toPass()
  const [b, p] = [await boxOf(button), await boxOf(panel)]
  expect(p.left).toBeCloseTo(b.left, -0.5)
  expect(p.top - b.bottom).toBeCloseTo(6, -0.5)
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(button).toBeFocused()
})

test('navigation menu: the keyboard enters a panel, moves through it and back', async ({ page }) => {
  await openDocs(page, 'navigation-menu')
  const nav = example(page, 'basic').getByRole('navigation')
  const product = nav.getByRole('button', { name: 'Product' })
  const first = nav.getByRole('link', { name: /^Analytics/ })
  await expect(async () => {
    await product.focus()
    await page.keyboard.press('ArrowDown')
    await expect(first).toBeFocused({ timeout: 500 })
  }).toPass()
  await page.keyboard.press('ArrowDown')
  await expect(nav.getByRole('link', { name: /^Automations/ })).toBeFocused()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowUp')
  await expect(product).toBeFocused()

  // the open panel follows focus along the row, and lands under the next button
  await page.keyboard.press('ArrowRight')
  const resources = nav.getByRole('button', { name: 'Resources' })
  await expect(resources).toBeFocused()
  await expect(resources).toHaveAttribute('aria-expanded', 'true')
  await expect(product).toHaveAttribute('aria-expanded', 'false')
  await expect(async () => expect((await boxOf(nav.locator('[data-slot=navigation-menu-panel]'))).left).toBeCloseTo((await boxOf(resources)).left, -0.5)).toPass()
  // the next item is a plain link, with no panel
  await page.keyboard.press('ArrowRight')
  await expect(resources).toHaveAttribute('aria-expanded', 'false')
})

test('navigation menu: a column opens its panel beside the button, its first link level with it', async ({ page }) => {
  await openDocs(page, 'navigation-menu')
  const nav = example(page, 'vertical').getByRole('navigation', { name: 'Workspace' })
  const button = nav.getByRole('button', { name: 'Projects' })
  const panel = nav.locator('[data-slot=navigation-menu-panel]')
  await expect(async () => {
    if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click()
    await expect(panel).toBeVisible({ timeout: 500 })
  }).toPass()
  const [b, p, link] = [await boxOf(button), await boxOf(panel), await boxOf(panel.getByRole('link', { name: /^Website relaunch/ }))]
  expect(p.left - b.right).toBeCloseTo(6, -0.5)
  expect(link.top).toBeCloseTo(b.top, -0.5)
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
})

/** #endregion */
