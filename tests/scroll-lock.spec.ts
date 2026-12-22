import { expect, type Page, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Helpers */

/**
 * Turns the wheel over the page's corner, outside any dialog's panel.
 *
 * @param page The browser page.
 * @returns How far the page scrolled, in px.
 */
async function wheelPage(page: Page) {
  const before = await page.evaluate(() => scrollY)
  await page.mouse.move(5, 5)
  await page.mouse.wheel(0, 300)
  // long enough for a scroll to show
  await page.waitForTimeout(300)
  return (await page.evaluate(() => scrollY)) - before
}

/** #endregion */

/** #region Scroll lock */

for (const { name, open } of [
  { name: 'modal', open: 'Invite people' },
  { name: 'drawer', open: 'Edit profile' },
  { name: 'command-palette', open: /search|command/i },
])
  test(`${name}: the page stays put while it is open, and scrolls again once closed`, async ({ page }) => {
    await openDocs(page, name)
    await example(page, 'basic').getByRole('button', { name: open }).first().click()
    const dialog = page.locator('dialog[open]')
    await expect(dialog).toHaveCount(1)
    expect(await wheelPage(page)).toBe(0)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    expect(await wheelPage(page)).toBeGreaterThan(0)
  })

test('nested modals: closing the inner one keeps the page locked', async ({ page }) => {
  await openDocs(page, 'modal')
  await example(page, 'nested').getByRole('button', { name: 'Team settings' }).click()
  await page.getByRole('dialog', { name: 'Team settings' }).getByRole('button', { name: 'Leave team' }).click()
  const inner = page.getByRole('alertdialog', { name: 'Leave Northwind?' })
  await expect(inner).toBeVisible()
  await inner.locator('[data-modal-close]').first().click()
  await expect(inner).toBeHidden()
  expect(await wheelPage(page)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  expect(await wheelPage(page)).toBeGreaterThan(0)
})

test('modal: its own long content still scrolls', async ({ page }) => {
  await openDocs(page, 'modal')
  await example(page, 'long-content').getByRole('button', { name: 'Read the terms' }).click()
  const body = page.locator('dialog[open] [data-slot=modal-body]')
  const before = await page.evaluate(() => scrollY)
  await body.hover()
  await page.mouse.wheel(0, 200)
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  expect(await page.evaluate(() => scrollY)).toBe(before)
})

/** #endregion */
