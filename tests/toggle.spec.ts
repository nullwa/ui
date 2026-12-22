import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Toggle */

test('toggle: a press turns it on and off, from the pointer and the keyboard', async ({ page }) => {
  await openDocs(page, 'toggle')
  const mute = example(page, 'basic').getByRole('button', { name: 'Mute' })
  await expect(mute).toHaveAttribute('aria-pressed', 'false')
  // retried: a click before React takes over the page does nothing
  await expect(async () => {
    if ((await mute.getAttribute('aria-pressed')) === 'false') await mute.click()
    await expect(mute).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
  }).toPass()
  await page.keyboard.press('Space')
  await expect(mute).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Enter')
  await expect(mute).toHaveAttribute('aria-pressed', 'true')
  await expect(example(page, 'basic').getByRole('button', { name: 'Notify me' })).toHaveAttribute('aria-pressed', 'true')
})

/** #endregion */

/** #region Group */

test('toggle group: one is on at a time, and the chosen one stays on', async ({ page }) => {
  await openDocs(page, 'toggle')
  const group = example(page, 'pick-one').getByRole('group', { name: 'Layout' })
  const on = group.locator('[aria-pressed=true]')
  await expect(on).toHaveText('List')
  await expect(async () => {
    await group.getByRole('button', { name: 'Grid' }).click()
    await expect(on).toHaveText('Grid', { timeout: 500 })
  }).toPass()
  await group.getByRole('button', { name: 'Grid' }).click()
  await expect(on).toHaveText('Grid')
})

test('toggle group: `multiple` turns each on and off, `clearable` empties a single one', async ({ page }) => {
  await openDocs(page, 'toggle')
  const several = example(page, 'pick-several').getByRole('group', { name: 'Text style' })
  await expect(several.locator('[aria-pressed=true]')).toHaveCount(2)
  await expect(async () => {
    const underline = several.getByRole('button', { name: 'Underline' })
    if ((await underline.getAttribute('aria-pressed')) === 'false') await underline.click()
    await expect(several.locator('[aria-pressed=true]')).toHaveCount(3, { timeout: 500 })
  }).toPass()
  await several.getByRole('button', { name: 'Bold' }).click()
  await expect(several.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false')
  await expect(several.locator('[aria-pressed=true]')).toHaveCount(2)

  const one = example(page, 'clearable').getByRole('group', { name: 'Text alignment' })
  await one.getByRole('button', { name: 'Align left' }).click()
  await expect(one.locator('[aria-pressed=true]')).toHaveCount(0)
})

test('toggle group: arrow keys, Home and End move focus without changing the choice', async ({ page }) => {
  await openDocs(page, 'toggle')
  const group = example(page, 'pick-one').getByRole('group', { name: 'Layout' })
  const [list, grid, board] = ['List', 'Grid', 'Board'].map((name) => group.getByRole('button', { name }))
  await expect(async () => {
    await list.focus()
    await page.keyboard.press('ArrowRight')
    await expect(grid).toBeFocused({ timeout: 500 })
  }).toPass()
  await page.keyboard.press('End')
  await expect(board).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(list).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(board).toBeFocused()
  await page.keyboard.press('Home')
  await expect(list).toBeFocused()
  await expect(list).toHaveAttribute('aria-pressed', 'true')

  // in right-to-left text the next one is on the left
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  await page.keyboard.press('ArrowLeft')
  await expect(grid).toBeFocused()

  // a disabled toggle is skipped
  await page.evaluate(() => (document.documentElement.dir = 'ltr'))
  const partly = example(page, 'disabled').getByRole('group', { name: 'Layout', exact: true })
  await partly.getByRole('button', { name: 'Grid' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(partly.getByRole('button', { name: 'List' })).toBeFocused()
})

/** #endregion */
