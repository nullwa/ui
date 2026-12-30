import { expect, type Locator, type Page, test } from '@playwright/test'
import { example, openDocs } from './helpers'

//#region Keyboard

test('tree: the arrow keys walk, open and close, and pick nothing', async ({ page }) => {
  await openDocs(page, 'tree')
  const box = example(page, 'basic')
  const item = (name: string) => box.getByRole('treeitem', { name, exact: true })
  await expect(box.locator('[tabindex="0"]')).toHaveCount(1)
  await expect(async () => {
    await item('app').focus()
    await page.keyboard.press('ArrowRight')
    await expect(item('app')).toHaveAttribute('aria-expanded', 'true', { timeout: 500 })
  }).toPass()
  await item('app').focus()
  await page.keyboard.press('ArrowRight')
  await expect(item('layout.tsx')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(item('page.tsx')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(item('app')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(item('app')).toHaveAttribute('aria-expanded', 'false')
  // a closed folder's items are skipped
  await page.keyboard.press('ArrowDown')
  await expect(item('core')).toBeFocused()
  await page.keyboard.press('End')
  await expect(item('README.md')).toBeFocused()
  await page.keyboard.press('Home')
  await expect(item('app')).toBeFocused()
  await page.keyboard.type('tr')
  await expect(item('tree.tsx')).toBeFocused()
  await expect(box.locator('[aria-selected=true]')).toHaveCount(1)
  await expect(item('button.tsx')).toHaveAttribute('aria-selected', 'true')

  await page.keyboard.press('Enter')
  await expect(item('tree.tsx')).toHaveAttribute('aria-selected', 'true')
  await expect(box.locator('[aria-selected=true]')).toHaveCount(1)
  await expect(box.locator('[tabindex="0"]')).toHaveCount(1)
})

//#endregion

//#region Pointer

test('tree: a chevron only opens, a row picks as well', async ({ page }) => {
  await openDocs(page, 'tree')
  const box = example(page, 'basic')
  const app = box.getByRole('treeitem', { name: 'app', exact: true })
  await toggleOnce(page, app)
  await expect(app).toHaveAttribute('aria-selected', 'false')
  await app.locator('[data-slot=tree-row]').first().click()
  await expect(app).toHaveAttribute('aria-expanded', 'false')
  await expect(app).toHaveAttribute('aria-selected', 'true')
})

test('tree: a folder checks everything in it, and shows a part as mixed', async ({ page }) => {
  await openDocs(page, 'tree')
  const box = example(page, 'picking-several')
  const item = (name: string) => box.getByRole('treeitem', { name, exact: true })
  const check = (name: string) => item(name).locator('[data-slot=tree-check]').first()
  await expect(item('Bookings')).toHaveAttribute('aria-checked', 'mixed')
  await expect(async () => {
    if ((await item('Billing').getAttribute('aria-checked')) === 'false') await check('Billing').click()
    await expect(item('Billing')).toHaveAttribute('aria-checked', 'true', { timeout: 500 })
  }).toPass()
  await expect(item('Refunds')).toHaveAttribute('aria-checked', 'true')
  await item('Refunds').locator('[data-slot=tree-row]').click()
  await expect(item('Billing')).toHaveAttribute('aria-checked', 'mixed')
  await expect(item('Billing').locator('input').first()).toHaveJSProperty('indeterminate', true)
  await item('Bookings').focus()
  await page.keyboard.press('Space')
  await expect(item('Cancel')).toHaveAttribute('aria-checked', 'true')
  await expect(item('Bookings')).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Space')
  await expect(item('Bookings')).toHaveAttribute('aria-checked', 'false')
})

test('tree: what is disabled keeps its place when its folder is checked', async ({ page }) => {
  await openDocs(page, 'tree')
  const box = example(page, 'disabled')
  const item = (name: string) => box.getByRole('treeitem', { name, exact: true })
  await toggleOnce(page, item('Finance'))
  await item('Finance').locator('[data-slot=tree-check]').first().click()
  await expect(item('Finance')).toHaveAttribute('aria-checked', 'false')
  const team = item('Team').locator('[data-slot=tree-check]').first()
  await team.click()
  await expect(item('Team')).toHaveAttribute('aria-checked', 'true')
  await team.click()
  await expect(item('Contracts')).toHaveAttribute('aria-checked', 'true')
  await expect(item('Brand')).toHaveAttribute('aria-checked', 'false')
})

//#endregion

//#region Form

test('tree: sends one field per checked item, in order, and a reset brings the first ones back', async ({ page }) => {
  await openDocs(page, 'tree')
  const box = example(page, 'in-a-form')
  const sent = () => box.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).getAll('permission'))
  const billing = box.getByRole('treeitem', { name: 'Billing' })
  expect(await sent()).toEqual(['bookings.view'])
  await expect(async () => {
    if ((await billing.getAttribute('aria-checked')) === 'false') await billing.locator('[data-slot=tree-check]').click()
    await expect(billing).toHaveAttribute('aria-checked', 'true', { timeout: 500 })
  }).toPass()
  await box.getByRole('treeitem', { name: 'Edit' }).locator('[data-slot=tree-row]').click()
  expect(await sent()).toEqual(['bookings.view', 'bookings.edit', 'billing.invoices', 'billing.refunds'])
  await box.getByRole('button', { name: 'Reset' }).click()
  await expect(billing).toHaveAttribute('aria-checked', 'false')
  expect(await sent()).toEqual(['bookings.view'])
  // the drawn boxes agree with the values
  await expect(box.locator('input[type=checkbox]:checked')).toHaveCount(1)
})

//#endregion

//#region Helpers

/**
 * Clicks a folder's chevron until it has changed the folder once.
 * Retried: a click before React takes over the page does nothing.
 *
 * @param page The page.
 * @param folder The folder.
 */
async function toggleOnce(page: Page, folder: Locator) {
  const before = await folder.getAttribute('aria-expanded')
  await expect(async () => {
    if ((await folder.getAttribute('aria-expanded')) === before) await folder.locator('[data-slot=tree-chevron]').first().click()
    await page.waitForTimeout(100)
    expect(await folder.getAttribute('aria-expanded')).not.toBe(before)
  }).toPass()
}

//#endregion
