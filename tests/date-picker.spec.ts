import { expect, type Locator, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Helpers */

/**
 * Finds a day's button in an example's open picker.
 * The other pickers on the page are closed, so they have no days.
 *
 * @param preview The example's live preview.
 * @param iso The day, as an ISO date such as `2026-12-18`.
 * @returns The day's button.
 */
const dayIn = (preview: Locator, iso: string) => preview.locator(`[data-date="${iso}"]`)

/** #endregion */

/** #region Single date */

test('date picker: opens on its value, moves with the arrows and picks with Enter', async ({ page }) => {
  const errors = await openDocs(page, 'date-picker')
  const preview = example(page, 'with-a-value')
  await preview.getByRole('button', { name: /^Change date/ }).click()
  await expect(dayIn(preview, '2026-12-31')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(dayIn(preview, '2026-12-30')).toBeFocused()
  await page.keyboard.press('PageDown')
  await expect(dayIn(preview, '2027-01-30')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(preview.getByRole('textbox')).toHaveValue('01/30/2027')
  await expect(preview.getByRole('dialog')).toBeHidden()
  await expect(preview.getByRole('button', { name: /^Change date/ })).toBeFocused()
  expect(errors).toEqual([])
})

test('date picker: clicking the picked day keeps it and closes', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = example(page, 'with-a-value')
  await preview.getByRole('button', { name: /^Change date/ }).click()
  await dayIn(preview, '2026-12-31').click()
  await expect(preview.getByRole('dialog')).toBeHidden()
  await expect(preview.getByRole('textbox')).toHaveValue('12/31/2026')
})

test('date picker: an empty field opens on today', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 5, 17, 12))
  await openDocs(page, 'date-picker')
  const preview = example(page, 'basic')
  await preview.getByRole('textbox').press('Alt+ArrowDown')
  await expect(dayIn(preview, '2026-06-17')).toBeFocused()
  await expect(dayIn(preview, '2026-06-17')).toHaveAttribute('aria-current', 'date')
})

test('date picker: Escape leaves the months first, then closes', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = example(page, 'with-a-value')
  await preview.getByRole('button', { name: /^Change date/ }).click()
  await preview.getByRole('button', { name: /^Choose month and year/ }).click()
  await expect(preview.locator('[data-cell][tabindex="0"]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(preview.getByRole('dialog')).toBeVisible()
  await expect(dayIn(preview, '2026-12-31')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(preview.getByRole('dialog')).toBeHidden()
})

test('date picker: days outside the limits cannot be picked', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = example(page, 'limits')
  await preview.getByRole('button', { name: /^Change date/ }).click()
  await expect(dayIn(preview, '2026-12-13')).toHaveAttribute('aria-disabled', 'true')
  await expect(preview.getByRole('button', { name: 'Previous month' })).toBeDisabled()
  await dayIn(preview, '2026-12-13').click({ force: true })
  await expect(preview.getByRole('dialog')).toBeVisible()
  await expect(preview.getByRole('textbox')).toHaveValue('12/18/2026')
})

for (const key of ['Enter', 'Space'])
  test(`date picker: ${key} presses the arrows and titles, and picks only on a day`, async ({ page }) => {
    await openDocs(page, 'date-picker')
    const preview = example(page, 'with-a-value')
    const button = (name: string | RegExp) => preview.getByRole('button', { name })
    await button(/^Change date/).click()
    await button('Next month').press(key)
    await expect(button('Choose month and year, January 2027')).toBeVisible()
    await button('Previous month').press(key)
    await button('Choose month and year, December 2026').press(key)
    await expect(preview.locator('[data-cell][tabindex="0"]')).toBeFocused()
    await button('Next year').press(key)
    await button('Choose year, 2027').press(key)
    await expect(button('2027')).toBeFocused()
    await button('Next years').press(key)
    await expect(button('2028')).toBeVisible()
    // nothing was picked on the way
    await expect(preview.getByRole('dialog')).toBeVisible()
    await expect(preview.getByRole('textbox')).toHaveValue('12/31/2026')
    // on the cells and the days, the key still picks
    await button('2030').press(key)
    await button('March 2030').press(key)
    await dayIn(preview, '2030-03-15').press(key)
    await expect(preview.getByRole('dialog')).toBeHidden()
    await expect(preview.getByRole('textbox')).toHaveValue('03/15/2030')
  })

/** #endregion */

/** #region Range */

test('date picker: a range takes its start, previews its end, then closes', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = example(page, 'range')
  await preview.getByRole('button', { name: /^Change dates/ }).click()
  await expect(preview.getByText('Pick the start date')).toHaveCount(1)
  await dayIn(preview, '2026-12-10').click()
  await expect(preview.getByText('Pick the end date')).toHaveCount(1)
  await dayIn(preview, '2026-12-14').hover()
  await expect(dayIn(preview, '2026-12-12')).toHaveAttribute('data-in-range', 'true')
  await dayIn(preview, '2026-12-14').click()
  await expect(preview.getByRole('dialog')).toBeHidden()
  await expect(preview.getByRole('textbox').nth(0)).toHaveValue('12/10/2026')
  await expect(preview.getByRole('textbox').nth(1)).toHaveValue('12/14/2026')
})

test('date picker: a range opened from its end field changes only the end', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = example(page, 'range')
  await preview.getByRole('textbox').nth(1).press('Alt+ArrowDown')
  await expect(dayIn(preview, '2026-12-22')).toBeFocused()
  await expect(dayIn(preview, '2026-12-20')).toHaveAttribute('data-in-range', 'true')
  await expect(preview.getByText('Pick the end date')).toHaveCount(1)
  await dayIn(preview, '2026-12-26').click()
  await expect(preview.getByRole('textbox').nth(0)).toHaveValue('12/18/2026')
  await expect(preview.getByRole('textbox').nth(1)).toHaveValue('12/26/2026')
})

test('date picker: Clear empties a range and starts again', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = example(page, 'range')
  await preview.getByRole('button', { name: /^Change dates/ }).click()
  await preview.getByRole('button', { name: 'Clear' }).click()
  await expect(preview.getByRole('textbox').nth(0)).toHaveValue('')
  await expect(preview.getByText('Pick the start date')).toHaveCount(1)
  await expect(preview.locator('[data-date][data-selected]')).toHaveCount(0)
})

/** #endregion */

/** #region Date and time */

test('date picker: a datetime goes from the day to the times, then closes', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const preview = page.locator('[data-slot=date-picker]').filter({ has: page.getByText('Pickup', { exact: true }) })
  await preview.getByRole('button', { name: 'Choose date and time' }).click()
  await dayIn(preview, '2026-12-24').click()
  const focused = preview.locator('[data-time]:focus')
  await expect(focused).toHaveCount(1)
  await expect(preview.locator('[data-time="16:30"]')).toHaveAttribute('aria-disabled', 'true')
  await preview.locator('[data-time="15:00"]').click()
  await expect(preview.getByRole('dialog', { name: 'Choose date and time' })).toBeHidden()
  await expect(preview.getByRole('textbox').nth(0)).toHaveValue('12/24/2026')
  await expect(preview.getByRole('textbox').nth(1)).toHaveValue('3:00 PM')
})

test('date picker: a time picked first moves focus to the calendar', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 15, 12))
  await openDocs(page, 'date-picker')
  const preview = page.locator('[data-slot=date-picker]').filter({ has: page.getByText('Pickup', { exact: true }) })
  await preview.getByRole('textbox').nth(1).press('Alt+ArrowDown')
  await preview.locator('[data-time="15:00"]').click()
  await expect(dayIn(preview, '2026-12-15')).toBeFocused()
})

/** #endregion */
